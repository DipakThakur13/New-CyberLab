// Polite requests to a website's own pages. Every connection goes through the
// address guard, every redirect is re-checked, and nothing is ever sent except
// an ordinary GET.
import http from "node:http";
import https from "node:https";
import zlib from "node:zlib";
import { normalizeDomain } from "./domain.js";
import { safeLookup } from "./netguard.js";

const USER_AGENT = "CyberLabCheck/3.0 (+https://cyberlab.boswas.co.in/tools)";
const CERT_ERRORS = new Set([
  "CERT_HAS_EXPIRED", "CERT_NOT_YET_VALID", "DEPTH_ZERO_SELF_SIGNED_CERT", "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "ERR_TLS_CERT_ALTNAME_INVALID",
  "CERT_REVOKED", "CERT_UNTRUSTED",
]);
const TEXT_TYPES = /^(text\/html|application\/xhtml\+xml|text\/plain)\b/i;

function decoder(encoding) {
  const value = String(encoding || "").toLowerCase();
  if (value.includes("br")) return zlib.createBrotliDecompress();
  if (value.includes("gzip")) return zlib.createGunzip();
  if (value.includes("deflate")) return zlib.createInflate();
  return null;
}

/**
 * One request. With `maxBytes` the text body is read too, up to that many
 * bytes after decompression (so a "zip bomb" cannot exhaust memory).
 */
function requestOnce(urlString, { timeoutMs, lookup, maxBytes = 0, tls = {}, unsafeTestPort }) {
  return new Promise((resolve) => {
    const url = new URL(urlString);
    const client = url.protocol === "https:" ? https : http;
    let settled = false;
    let timer = null;
    const done = (value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(value);
    };
    const req = client.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        // Always the standard port. The override exists only so the test suite can use a throwaway local server.
        port: unsafeTestPort || (url.protocol === "https:" ? 443 : 80),
        path: (url.pathname || "/") + url.search,
        method: "GET",
        agent: false,
        lookup,
        timeout: timeoutMs,
        headers: {
          "user-agent": USER_AGENT,
          accept: "text/html,application/xhtml+xml,text/plain;q=0.8,*/*;q=0.5",
          "accept-language": "en-IN,en;q=0.9",
          "accept-encoding": maxBytes ? "gzip, br" : "identity",
        },
        ...tls,
      },
      (res) => {
        let cert = null;
        if (url.protocol === "https:") {
          const peer = res.socket.getPeerCertificate?.();
          if (peer && peer.valid_to) {
            cert = {
              validTo: new Date(peer.valid_to).toISOString(),
              issuer: peer.issuer?.O || peer.issuer?.CN || "",
              protocol: res.socket.getProtocol?.() || "",
            };
          }
        }
        const base = { ok: true, status: res.statusCode, headers: res.headers, cert };
        const type = String(res.headers["content-type"] || "");
        if (!maxBytes || res.statusCode !== 200 || !TEXT_TYPES.test(type)) {
          done({ ...base, body: "" });
          res.destroy();
          return;
        }

        const chunks = [];
        let size = 0;
        let truncated = false;
        const unzip = decoder(res.headers["content-encoding"]);
        const stream = unzip ? res.pipe(unzip) : res;
        const finish = () => done({ ...base, body: Buffer.concat(chunks).toString("utf8"), truncated });
        stream.on("data", (chunk) => {
          if (size + chunk.length > maxBytes) {
            chunks.push(chunk.subarray(0, maxBytes - size));
            size = maxBytes;
            truncated = true;
            finish();
            res.destroy();
            return;
          }
          chunks.push(chunk);
          size += chunk.length;
        });
        stream.on("end", finish);
        stream.on("error", finish); // a broken or cut-off stream: keep what arrived
        res.on("error", finish);
      },
    );
    // One clock for the whole exchange, so a slow drip of bytes cannot hold the function open.
    timer = setTimeout(() => req.destroy(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })), timeoutMs + 1500);
    req.on("timeout", () => req.destroy(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })));
    req.on("error", (err) => {
      const code = err.code || "ERROR";
      done({ ok: false, error: code, certProblem: CERT_ERRORS.has(code), blocked: code === "EBLOCKED" });
    });
    req.end();
  });
}

/** Follows HTTPS redirects, re-validating each hop: public hostname, default port, public IP. */
async function follow(startUrl, { scheme, maxRedirects, ...options }) {
  let url = startUrl;
  const hops = [];
  for (let i = 0; i <= maxRedirects; i += 1) {
    const result = await requestOnce(url, options);
    hops.push({ url, status: result.status ?? null });
    if (!result.ok) return { ...result, url, hops };

    const location = result.headers.location;
    const isRedirect = result.status >= 300 && result.status < 400 && typeof location === "string";
    if (!isRedirect || scheme === "http" || i === maxRedirects) {
      return { ...result, url, hops, location: isRedirect ? location : null };
    }
    let next;
    try {
      next = new URL(location, url);
    } catch {
      return { ...result, url, hops };
    }
    if (next.protocol !== "https:" || next.port || next.username || !normalizeDomain(next.hostname)) {
      return { ...result, url, hops, location };
    }
    next.hash = "";
    url = next.toString();
  }
  return { ok: false, error: "ERROR", url: startUrl, hops };
}

/** Status line, response headers and certificate of a site's front page. The body is not downloaded. */
export function probeSite(domain, { scheme = "https", timeoutMs = 5000, maxRedirects = 2, lookup = safeLookup, tls } = {}) {
  return follow(`${scheme}://${domain}/`, { scheme, timeoutMs, maxRedirects, lookup, tls });
}

/**
 * Downloads one page as text (HTML or plain text only, size-capped).
 * `url` must be an https:// address on a public hostname; anything else is refused.
 */
export function fetchPage(url, { maxBytes = 700_000, timeoutMs = 7000, maxRedirects = 3, lookup = safeLookup, tls, allowHttp = false, unsafeTestPort } = {}) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return Promise.resolve({ ok: false, error: "EINVAL", url });
  }
  const schemeOk = parsed.protocol === "https:" || (allowHttp && parsed.protocol === "http:");
  if (!schemeOk || parsed.port || parsed.username || !normalizeDomain(parsed.hostname)) {
    return Promise.resolve({ ok: false, error: "EINVAL", url });
  }
  parsed.hash = "";
  return follow(parsed.toString(), { scheme: parsed.protocol === "http:" ? "http-follow" : "https", timeoutMs, maxRedirects, lookup, maxBytes, tls, unsafeTestPort });
}
