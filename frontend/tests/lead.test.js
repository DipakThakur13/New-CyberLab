import { describe, expect, it } from "vitest";
import { validateLead } from "../api/_lib/leads.js";
import { createRateLimiter, isSameOrigin } from "../api/_lib/http.js";
import handler from "../api/lead.js";

const NOW = 1_800_000_000_000;
const base = {
  kind: "audit", name: "  Asha   Rao ", email: "Asha@Clinic.example.IN", phone: "+91 98765 43210", company: "Rao Clinic",
  website: "https://www.raoclinic.co.in/about", teamSize: "11-50", message: "We need an audit before May.", consent: true,
  startedAt: NOW - 30_000, cl_hp: "", offer: "FOUNDING10", page: "/pricing",
};

describe("validateLead", () => {
  it("accepts and normalises a good enquiry", () => {
    const result = validateLead({ ...base, sourceTool: "security-check", toolScore: "Grade F · 28/100", topIssues: "HTTPS\nSPF record" }, { now: NOW });
    expect(result.ok).toBe(true);
    expect(result.lead).toMatchObject({
      kind: "audit", name: "Asha Rao", email: "asha@clinic.example.in", company: "Rao Clinic", website: "www.raoclinic.co.in",
      teamSize: "11-50", offer: "FOUNDING10", page: "/pricing",
      sourceTool: "security-check", toolScore: "Grade F · 28/100", topIssues: "HTTPS\nSPF record",
    });
    expect(Object.keys(result.lead)).not.toContain("cl_hp");
  });

  it("accepts combined-check and vendor-clauses as valid sourceTools", () => {
    const result = validateLead({ ...base, sourceTool: "combined-check", toolScore: "Security Grade D (48/100) · DPDP 6/12 (partial)" }, { now: NOW });
    expect(result.ok).toBe(true);
    expect(result.lead.sourceTool).toBe("combined-check");
    expect(validateLead({ ...base, sourceTool: "vendor-clauses" }, { now: NOW }).lead.sourceTool).toBe("vendor-clauses");
  });

  it("requires consent, a name and a valid email", () => {
    const result = validateLead({ ...base, consent: "yes", name: "A", email: "not-an-email" }, { now: NOW });
    expect(result.ok).toBe(false);
    expect(Object.keys(result.errors).sort()).toEqual(["consent", "email", "name"]);
  });

  it("applies per-form rules", () => {
    expect(validateLead({ ...base, kind: "free-check", website: "" }, { now: NOW }).errors.website).toBeTruthy();
    expect(validateLead({ ...base, kind: "contact", message: "hi" }, { now: NOW }).errors.message).toBeTruthy();
    expect(validateLead({ ...base, kind: "partner", company: "" }, { now: NOW }).errors.company).toBeTruthy();
    expect(validateLead({ ...base, kind: "hack" }, { now: NOW }).errors.kind).toBeTruthy();
    expect(validateLead({ ...base, website: "http://10.0.0.1/admin" }, { now: NOW }).errors.website).toBeTruthy();
    expect(validateLead({ ...base, phone: "call me" }, { now: NOW }).errors.phone).toBeTruthy();
    expect(validateLead({ ...base, message: "x".repeat(2001) }, { now: NOW }).errors.message).toBeTruthy();
  });

  it("drops unexpected values instead of storing them", () => {
    const { lead } = validateLead({ ...base, teamSize: "<script>", offer: "drop table", page: "https://evil.example", sourceTool: "evil-tool", toolScore: "x".repeat(200), topIssues: "y".repeat(700), extra: "x" }, { now: NOW });
    expect(lead).toMatchObject({ teamSize: "", offer: "", page: "", sourceTool: "" });
    expect(lead.toolScore.length).toBe(80);
    expect(lead.topIssues.length).toBe(500);
    expect(lead.extra).toBeUndefined();
  });

  it("spots bots by honeypot and by speed", () => {
    expect(validateLead({ ...base, cl_hp: "123" }, { now: NOW })).toEqual({ ok: false, bot: true });
    expect(validateLead({ ...base, startedAt: NOW - 500 }, { now: NOW })).toEqual({ ok: false, tooFast: true });
    expect(validateLead({ ...base, startedAt: undefined }, { now: NOW }).ok).toBe(true);
  });

  it.each([null, "string", [], 5])("rejects non-object input %s", (bad) => expect(validateLead(bad).ok).toBe(false));
});

describe("request guards", () => {
  const req = (headers) => ({ headers });
  it("accepts same-origin posts and rejects cross-site ones", () => {
    expect(isSameOrigin(req({ host: "cyberlab.boswas.co.in", origin: "https://cyberlab.boswas.co.in" }))).toBe(true);
    expect(isSameOrigin(req({ host: "cyberlab.boswas.co.in", referer: "https://cyberlab.boswas.co.in/contact" }))).toBe(true);
    expect(isSameOrigin(req({ host: "cyberlab.boswas.co.in", origin: "https://evil.example" }))).toBe(false);
    expect(isSameOrigin(req({ host: "cyberlab.boswas.co.in", origin: "https://cyberlab.boswas.co.in", "sec-fetch-site": "cross-site" }))).toBe(false);
    expect(isSameOrigin(req({ host: "cyberlab.boswas.co.in" }))).toBe(false);
    expect(isSameOrigin(req({ host: "a.example", origin: "https://b.example" }), ["https://b.example"])).toBe(true);
  });

  it("rate limits per key within a window", () => {
    const limit = createRateLimiter({ windowMs: 1000, max: 2 });
    expect(limit("ip", 0).ok).toBe(true);
    expect(limit("ip", 10).ok).toBe(true);
    expect(limit("ip", 20).ok).toBe(false);
    expect(limit("other", 20).ok).toBe(true);
    expect(limit("ip", 1500).ok).toBe(true); // new window
  });
});

describe("POST /api/lead", () => {
  function call({ method = "POST", headers = {}, body } = {}) {
    return new Promise((resolve) => {
      const res = {
        statusCode: 200,
        headers: {},
        setHeader(k, v) { this.headers[k.toLowerCase()] = v; },
        end(payload) { resolve({ status: this.statusCode, headers: this.headers, json: JSON.parse(payload) }); },
      };
      handler({ method, headers: { host: "cyberlab.test", origin: "https://cyberlab.test", "content-type": "application/json", ...headers }, body, socket: {} }, res);
    });
  }
  const valid = { ...base, startedAt: Date.now() - 20_000 };

  it("rejects wrong methods, origins and content types", async () => {
    expect((await call({ method: "GET" })).status).toBe(405);
    expect((await call({ headers: { origin: "https://evil.example" }, body: valid })).status).toBe(403);
    expect((await call({ headers: { "content-type": "text/plain" }, body: "x" })).status).toBe(415);
  });

  it("returns field errors for invalid input", async () => {
    const res = await call({ body: { ...valid, email: "nope" } });
    expect(res.status).toBe(422);
    expect(res.json.fields.email).toBeTruthy();
    expect(res.headers["cache-control"]).toBe("no-store");
  });

  it("pretends success to bots without storing anything", async () => {
    expect(await call({ body: { ...valid, cl_hp: "spam" } })).toMatchObject({ status: 200, json: { ok: true } });
  });

  it("asks an impossibly fast sender to try again instead of dropping the enquiry", async () => {
    expect(await call({ body: { ...valid, startedAt: Date.now() - 300 } })).toMatchObject({ status: 429, json: { error: "too_fast" } });
  });

  it("says so honestly when no delivery channel is configured", async () => {
    delete process.env.SANITY_WRITE_TOKEN;
    delete process.env.LEAD_WEBHOOK_URL;
    expect(await call({ body: valid })).toMatchObject({ status: 503, json: { ok: false, error: "delivery_unavailable" } });
  });
});
