// GET /api/dpdp-scan?domain=example.in&ack=1 — the free DPDP website check.
//
// Reads a site's home page and its privacy notice (two to four ordinary page
// requests, nothing else) and reports the signals the DPDP Act and Rules call
// for. It does not log in, submit forms or scan anything.
import { normalizeDomain } from "./_lib/domain.js";
import { runDpdpScan } from "./_lib/dpdp-site.js";
import { allowMethods, clientIp, createRateLimiter, getQuery, sendJson } from "./_lib/http.js";

const limiter = createRateLimiter({ windowMs: 10 * 60 * 1000, max: 8 });

const REASONS = {
  certificate: "This site’s HTTPS certificate is not valid, so we could not read it safely. Fix that first: run the website security check.",
  unreachable: "We could not reach this website. Check the address, or try again in a moment.",
  blocked: "That address does not point to a public website.",
  "no-page": "The website did not return a normal page to us. It may block automated visitors.",
};

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET"])) return;
  const query = getQuery(req);

  if (query.ack !== "1") {
    return sendJson(res, 400, { ok: false, error: "ack_required", message: "Please confirm you are allowed to check this website." });
  }
  const domain = normalizeDomain(String(query.domain || ""));
  if (!domain) {
    return sendJson(res, 400, { ok: false, error: "invalid_domain", message: "Enter a public website address such as example.in." });
  }

  const limit = limiter(clientIp(req));
  if (!limit.ok) {
    return sendJson(res, 429, { ok: false, error: "rate_limited", message: "Too many checks from your network. Please try again in a few minutes." }, { "retry-after": String(limit.retryAfter) });
  }

  try {
    const report = await runDpdpScan(domain);
    if (!report.found) {
      return sendJson(res, 422, { ok: false, error: `site_${report.reason}`, message: REASONS[report.reason] || REASONS.unreachable });
    }
    return sendJson(res, 200, { ok: true, ...report }, { "cache-control": "public, max-age=120, s-maxage=600" });
  } catch (err) {
    console.error("[api/dpdp-scan]", err);
    return sendJson(res, 502, { ok: false, error: "scan_failed", message: "The check could not be completed. Please try again." });
  }
}
