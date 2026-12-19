// POST /api/lead — receives every enquiry form on the site.
//
// Storage: a private Sanity document. The ID starts with "lead." because
// Sanity never serves documents whose ID contains a dot to the public, even in
// a public dataset — only logged-in studio users and tokens can read them.
// We store what the person typed and nothing else: no IP address, no browser
// fingerprint.
import { randomUUID } from "node:crypto";
import { createClient } from "@sanity/client";
import { validateLead } from "./_lib/leads.js";
import { allowMethods, clientIp, createRateLimiter, isSameOrigin, readJson, sendJson } from "./_lib/http.js";

const limiter = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 8 });

const KIND_LABELS = {
  "free-check": "Website fix & review",
  audit: "Security audit",
  dpdp: "DPDP readiness",
  "guard-waitlist": "Boswas Guard waitlist",
  partner: "Partner programme",
  contact: "General enquiry",
};

function sanity() {
  const projectId = process.env.VITE_SANITY_PROJECT_ID || process.env.SANITY_STUDIO_PROJECT_ID || "k6ix4pv9";
  const token = process.env.SANITY_WRITE_TOKEN;
  if (!projectId || !token) return null;
  return createClient({
    projectId,
    dataset: process.env.VITE_SANITY_DATASET || process.env.SANITY_STUDIO_DATASET || "production",
    apiVersion: "2024-06-01",
    token,
    useCdn: false,
  });
}

async function store(lead, id, receivedAt) {
  const client = sanity();
  if (!client) return false;
  await client.create({ _id: `lead.${id}`, _type: "lead", status: "new", receivedAt, consentAt: receivedAt, ...lead }, { visibility: "async" });
  return true;
}

async function notify(lead, ref) {
  const url = process.env.LEAD_WEBHOOK_URL;
  if (!url || !/^https:\/\//i.test(url)) return false;
  const text = [
    `New CyberLab enquiry (${KIND_LABELS[lead.kind]}) — ref ${ref}`,
    `${lead.name}${lead.company ? `, ${lead.company}` : ""}`,
    `${lead.email}${lead.phone ? ` · ${lead.phone}` : ""}`,
    lead.website && `Website: ${lead.website}`,
    lead.sourceTool && `Tool: ${lead.sourceTool}${lead.toolScore ? ` (${lead.toolScore})` : ""}`,
    lead.topIssues && `Top issues: ${lead.topIssues}`,
    lead.offer && `Offer: ${lead.offer}`,
  ]
    .filter(Boolean)
    .join("\n")
    // Chat apps turn <…> into links and mentions; keep visitor text inert.
    .replace(/[<>]/g, " ");
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text, content: text }),
    signal: AbortSignal.timeout(4000),
  });
  return res.ok;
}

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["POST"])) return;

  const allowed = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!isSameOrigin(req, allowed)) return sendJson(res, 403, { ok: false, error: "forbidden" });
  if (!String(req.headers["content-type"] || "").toLowerCase().startsWith("application/json")) {
    return sendJson(res, 415, { ok: false, error: "unsupported_media_type" });
  }

  let body;
  try {
    body = await readJson(req);
  } catch (err) {
    return sendJson(res, err.statusCode || 400, { ok: false, error: "invalid_body" });
  }

  const result = validateLead(body);
  // Bots get a cheerful success so they do not learn what tripped them.
  if (result.bot) return sendJson(res, 200, { ok: true, ref: "RECEIVED" });
  if (result.tooFast) return sendJson(res, 429, { ok: false, error: "too_fast" }, { "retry-after": "2" });
  if (!result.ok) return sendJson(res, 422, { ok: false, error: "validation_failed", fields: result.errors });

  const limit = limiter(clientIp(req));
  if (!limit.ok) return sendJson(res, 429, { ok: false, error: "rate_limited" }, { "retry-after": String(limit.retryAfter) });

  const id = randomUUID();
  const ref = `CL-${id.slice(0, 8).toUpperCase()}`;
  const receivedAt = new Date().toISOString();

  const [stored, notified] = await Promise.allSettled([store({ ...result.lead, ref }, id, receivedAt), notify(result.lead, ref)]);
  if (stored.status === "rejected") console.error("[api/lead] storing failed:", stored.reason?.message);
  if (notified.status === "rejected") console.error("[api/lead] webhook failed:", notified.reason?.message);

  const delivered = (stored.status === "fulfilled" && stored.value) || (notified.status === "fulfilled" && notified.value);
  if (!delivered) {
    // Not configured, or every channel failed: tell the browser so it can
    // offer the visitor a ready-written email instead of silently losing it.
    return sendJson(res, 503, { ok: false, error: "delivery_unavailable" });
  }
  return sendJson(res, 201, { ok: true, ref });
}
