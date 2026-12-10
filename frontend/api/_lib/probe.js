// One polite request to a website's front page: status line, response headers
// and TLS certificate only. The body is never downloaded.
import http from "node:http";
import https from "node:https";
import { normalizeDomain } from "./domain.js";
import { safeLookup } from "./netguard.js";

const USER_AGENT = "CyberLabCheck/2.0 (+https://cyberlab.boswas.co.in/free-check)";
const CERT_ERRORS = new Set([
  "CERT_HAS_EXPIRED", "CERT_NOT_YET_VALID", "DEPTH_ZERO_SELF_SIGNED_CERT", "SELF_SIGNED_CERT_IN_CHAIN",
  "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "ERR_TLS_CERT_ALTNAME_INVALID",
  "CERT_REVOKED", "CERT_UNTRUSTED",
]);

function requestOnce(urlString, { timeoutMs, lookup }) {
  return new Promise((resolve) => {
    const url = new URL(urlString);
    const client = url.protocol === "https:" ? https : http;
    let settled = false;
    const done = (value) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const req = client.request(
      {
        protocol: url.protocol,
        hostname: url.hostname,
        port: url.protocol === "https:" ? 443 : 80,
        path: (url.pathname || "/") + url.search,
        method: "GET",
        agent: false,
        lookup,
        timeout: timeoutMs,
        headers: { "user-agent": USER_AGENT, accept: "text/html,*/*;q=0.5", "accept-encoding": "identity" },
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
        done({ ok: true, status: res.statusCode, headers: res.headers, cert });
        res.destroy();
      },
    );
    req.on("timeout", () => req.destroy(Object.assign(new Error("timeout"), { code: "ETIMEDOUT" })));
    req.on("error", (err) => {
      const code = err.code || "ERROR";
      done({ ok: false, error: code, certProblem: CERT_ERRORS.has(code), blocked: code === "EBLOCKED" });
    });
    req.end();
  });
}

/**
 * Probes http(s)://domain/, following up to `maxRedirects` HTTPS redirects.
 * Every hop is re-validated: public hostname, default port, public IP.
 */
export async function probeSite(domain, { scheme = "https", timeoutMs = 5000, maxRedirects = 2, lookup = safeLookup } = {}) {
  let url = `${scheme}://${domain}/`;
  const hops = [];
  for (let i = 0; i <= maxRedirects; i += 1) {
    const result = await requestOnce(url, { timeoutMs, lookup });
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
    if (next.protocol !== "https:" || next.port || !normalizeDomain(next.hostname)) {
      return { ...result, url, hops, location };
    }
    url = next.toString();
  }
  return { ok: false, error: "ERROR", url, hops };
}
