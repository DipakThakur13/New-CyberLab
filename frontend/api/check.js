// GET /api/check?domain=example.in&ack=1 — the free instant security check.
//
// Passive only: public DNS lookups plus one ordinary request to the site's
// front page. No port scanning, no login attempts, no payloads.
import { normalizeDomain } from "./_lib/domain.js";
import { runChecks } from "./_lib/checks.js";
import { allowMethods, clientIp, createRateLimiter, getQuery, sendJson } from "./_lib/http.js";

const limiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 12 });

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;
  const query = getQuery(req);

  if (query.ack !== "1") {
    return sendJson(res, 400, { ok: false, error: "ack_required", message: "Please confirm you are allowed to check this domain." });
  }
  const domain = normalizeDomain(String(query.domain || ""));
  if (!domain) {
    return sendJson(res, 400, { ok: false, error: "invalid_domain", message: "Enter a public domain name such as example.in." });
  }

  const limit = limiter(clientIp(req));
  if (!limit.ok) {
    return sendJson(res, 429, { ok: false, error: "rate_limited", message: "Too many checks from your network. Please try again in a few minutes." }, { "retry-after": String(limit.retryAfter) });
  }

  try {
    const report = await runChecks(domain);
    if (!report.found) {
      if (report.reason === "dns_unavailable") {
        return sendJson(res, 502, { ok: false, error: "dns_unavailable", message: `We could not look up DNS records for ${domain} just now. Please try again in a moment.` });
      }
      return sendJson(res, 404, { ok: false, error: "domain_not_found", message: `We could not find ${domain}. Check the spelling.` });
    }
    return sendJson(res, 200, { ok: true, ...report }, { "cache-control": "public, max-age=120, s-maxage=600" });
  } catch (err) {
    console.error("[api/check]", err);
    return sendJson(res, 502, { ok: false, error: "check_failed", message: "The check could not be completed. Please try again." });
  }
}
