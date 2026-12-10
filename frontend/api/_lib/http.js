// Small helpers shared by the API functions. They use only Node's own
// request/response API so they behave the same on Vercel and in local dev.

export function sendJson(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.setHeader("x-content-type-options", "nosniff");
  if (!("cache-control" in headers)) res.setHeader("cache-control", "no-store");
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(JSON.stringify(body));
}

export function allowMethods(req, res, methods) {
  if (methods.includes(req.method)) return true;
  sendJson(res, 405, { ok: false, error: "method_not_allowed" }, { allow: methods.join(", ") });
  return false;
}

export function getQuery(req) {
  if (req.query && typeof req.query === "object") return req.query;
  return Object.fromEntries(new URL(req.url, "http://localhost").searchParams);
}

/** The caller's IP as reported by the platform's proxy. */
export function clientIp(req) {
  const real = req.headers["x-real-ip"];
  if (typeof real === "string" && real) return real.trim();
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded) return forwarded.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

/**
 * Fixed-window rate limiter held in memory. Serverless instances do not share
 * memory, so this only slows down casual abuse; add a platform firewall rule
 * for hard limits.
 */
export function createRateLimiter({ windowMs, max, maxKeys = 5000 }) {
  const hits = new Map();
  return function check(key, now = Date.now()) {
    let entry = hits.get(key);
    if (!entry || now - entry.start >= windowMs) {
      if (hits.size >= maxKeys) {
        for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
        if (hits.size >= maxKeys) hits.clear();
      }
      entry = { start: now, count: 0 };
      hits.set(key, entry);
    }
    entry.count += 1;
    const retryAfter = Math.max(1, Math.ceil((entry.start + windowMs - now) / 1000));
    return { ok: entry.count <= max, remaining: Math.max(0, max - entry.count), retryAfter };
  };
}

function hostOf(value) {
  try {
    return new URL(value).host.toLowerCase();
  } catch {
    return "";
  }
}

/**
 * True when a state-changing request was sent by a page on this site.
 * Browsers always attach Origin to cross-site POSTs, so this blocks other
 * websites from submitting our forms on a visitor's behalf.
 */
export function isSameOrigin(req, extraOrigins = []) {
  const site = String(req.headers["sec-fetch-site"] || "");
  if (site && site !== "same-origin" && site !== "none") {
    // Cross-site according to the browser itself — only allow listed origins.
    return extraOrigins.map(hostOf).includes(hostOf(String(req.headers.origin || "")));
  }
  const source = String(req.headers.origin || req.headers.referer || "");
  const sourceHost = hostOf(source);
  if (!sourceHost) return false;
  const ownHost = String(req.headers["x-forwarded-host"] || req.headers.host || "").toLowerCase();
  return sourceHost === ownHost || extraOrigins.map(hostOf).includes(sourceHost);
}

/** Reads a JSON body whether or not the platform already parsed it. */
export async function readJson(req, maxBytes = 16 * 1024) {
  if (req.invalidJson) throw Object.assign(new Error("Invalid JSON"), { statusCode: 400 });
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
      if (JSON.stringify(req.body).length > maxBytes) throw Object.assign(new Error("Body too large"), { statusCode: 413 });
      return req.body;
    }
    const text = String(req.body);
    if (text.length > maxBytes) throw Object.assign(new Error("Body too large"), { statusCode: 413 });
    try {
      return JSON.parse(text);
    } catch {
      throw Object.assign(new Error("Invalid JSON"), { statusCode: 400 });
    }
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBytes) throw Object.assign(new Error("Body too large"), { statusCode: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw Object.assign(new Error("Invalid JSON"), { statusCode: 400 });
  }
}
