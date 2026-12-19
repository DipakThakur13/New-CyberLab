import { describe, expect, it } from "vitest";
import { SCAM_EXAMPLES, analyzeLink, whatsappExplanation } from "../src/lib/linkcheck.js";
import { assessPassword, generatePassphrase, generatePassword } from "../src/lib/password.js";

const titles = (result) => result.findings.map((f) => f.title).join(" | ");

describe("analyzeLink", () => {
  it("shows the site a link really goes to", () => {
    expect(analyzeLink("https://www.raoclinic.co.in/book?id=4")).toMatchObject({ site: "raoclinic.co.in", verdict: "clear", https: true });
    expect(analyzeLink("portal.school.ac.in/login")).toMatchObject({ site: "school.ac.in" });
    expect(analyzeLink("https://netbanking.hdfc.bank.in/")).toMatchObject({ site: "hdfc.bank.in", verdict: "clear" });
    expect(analyzeLink("https://www.incometax.gov.in/iec/foportal/").findings.some((f) => f.level === "ok")).toBe(true);
  });

  it.each([
    ["https://sbi.co.in.secure-kyc-update.xyz/login", "secure-kyc-update.xyz", /not their website|tucked in front/],
    ["http://hdfcbank-kyc-verify.com/update", "hdfcbank-kyc-verify.com", /HDFC Bank/],
    ["https://paytm.com@203.0.113.9/claim", "203.0.113.9", /hides its real destination/],
    ["https://rnicros0ft-login.com/", "rnicros0ft-login.com", /Microsoft/],
    ["https://www.xn--pple-43d.com/", "xn--pple-43d.com", /look-alike/],
    ["https://аpple.com/login", "xn--pple-43d.com", /look-alike/],
    ["http://192.0.2.44/irctc", "192.0.2.44", /bare number/],
    ["https://courier-track.in/app/BlueDart.apk", "courier-track.in", /downloads a program/],
    ["https://amazon.in.gift-card-winner.top/", "gift-card-winner.top", /Amazon/],
  ])("flags %s as dangerous", (link, site, reason) => {
    const result = analyzeLink(link);
    expect(result.site).toBe(site);
    expect(result.verdict).toBe("danger");
    expect(titles(result)).toMatch(reason);
  });

  it("does not mistake genuine sites for imitations", () => {
    for (const link of ["https://www.onlinesbi.sbi/", "https://www.amazon.in/gp/css/order-history", "https://accounts.google.com/signin", "https://login.microsoftonline.com/", "https://www.irctc.co.in/nget/train-search", "https://wa.me/919876543210", "https://www.flipkart.com/", "https://frisbiclub.example.org/", "https://example.in/search?q=हिन्दी"]) {
      const result = analyzeLink(link);
      expect(result.findings.filter((f) => f.level === "danger"), link).toEqual([]);
    }
  });

  it("warns about shorteners, plain http, odd endings and forwarding", () => {
    expect(analyzeLink("https://bit.ly/3xYzAbC")).toMatchObject({ verdict: "caution" });
    expect(titles(analyzeLink("https://bit.ly/3xYzAbC"))).toMatch(/shortened/);
    expect(titles(analyzeLink("http://example-shop.in/pay"))).toMatch(/not encrypted/);
    expect(titles(analyzeLink("https://free-recharge-offer.click/"))).toMatch(/ends in “.click”/);
    expect(titles(analyzeLink("https://example.org/out?url=https://other-site.net/x"))).toMatch(/forwards you/);
    expect(titles(analyzeLink("https://example.org:8443/"))).toMatch(/unusual port/);
  });

  it("refuses non-web links and nonsense", () => {
    expect(analyzeLink("javascript:alert(1)")).toMatchObject({ verdict: "danger" });
    expect(analyzeLink("data:text/html,<script>1</script>")).toMatchObject({ verdict: "danger" });
    expect(analyzeLink("hello there")).toBeNull();
    expect(analyzeLink("")).toBeNull();
    expect(analyzeLink("justoneword")).toBeNull();
  });
});

describe("assessPassword", () => {
  it.each(["password", "P@ssw0rd123", "qwerty123", "india@123", "Welcome1!", "9876543210", "aaaaaaaa", "Rahul1998"])("rates %s as weak", (pw) => {
    expect(assessPassword(pw).score).toBeLessThanOrEqual(1);
    expect(assessPassword(pw).problems.length).toBeGreaterThan(0);
  });
  it("rates long random passwords and passphrases as strong", () => {
    expect(assessPassword("mango-rickshaw-violet-thunder").score).toBeGreaterThanOrEqual(3);
    expect(assessPassword("xK9#mQ2$vL7@pR4&nT8!").score).toBe(4);
    expect(assessPassword("xK9#mQ2$vL7@pR4&nT8!").crackTime).toMatch(/years/);
  });
  it("orders passwords sensibly and handles empty input", () => {
    const bits = (pw) => assessPassword(pw).bits;
    expect(bits("password")).toBeLessThan(bits("correcthorsebattery"));
    expect(bits("correcthorsebattery")).toBeLessThan(bits("correct-horse-battery-staple-7"));
    expect(assessPassword("")).toMatchObject({ score: 0, label: "", problems: [] });
    expect(assessPassword("a").crackTime).toBe("less than a second");
  });
});

import { EMPTY_NOTICE, buildConsentSnippets, buildNotice, noticeToHtml, noticeToMarkdown, noticeToText } from "../src/lib/notice.js";
import { deadlines, drafts } from "../src/lib/breach.js";
import { combinedMeta, combinedTopFixes, dpdpMeta, securityMeta } from "../src/lib/reports.js";
import { fixSnippetFor } from "../src/lib/fixes.js";
import { buildSnapshot, diffSnapshots } from "../src/lib/baseline.js";
import { VENDOR_CLAUSES, buildVendorAddendum } from "../src/lib/vendorClauses.js";
import { analyzeNotice } from "../api/_lib/dpdp-site.js";

describe("privacy notice builder", () => {
  const form = { ...EMPTY_NOTICE, business: "Rao Clinic", website: "raoclinic.co.in", email: "privacy@raoclinic.co.in", officer: "Dr Asha Rao", data: ["contact", "health"], purposes: ["service", "legal"], sharing: ["hosting", "analytics"], retention: "3y", children: "yes", date: "12 December 2026" };

  it("produces a notice that passes our own DPDP website check", () => {
    const notice = buildNotice(form);
    expect(notice.missing).toEqual([]);
    const text = noticeToText(notice);
    const analysis = analyzeNotice(text);
    expect(analysis.signals.filter((s) => !s.found).map((s) => s.id)).toEqual([]);
    expect(analysis).toMatchObject({ mentionsDpdp: true, mentionsChildren: true });
    expect(text).toContain("Rao Clinic");
    expect(text).toContain("Dr Asha Rao, at privacy@raoclinic.co.in");
    expect(text).toContain("health information");
    expect(text).toContain("three years");
    expect(text).toContain("verifiable consent from a parent");
    expect(text).toContain("12 December 2026");
    expect(text).not.toMatch(/undefined|\[object/);
  });

  it("marks what is still missing instead of inventing it", () => {
    const notice = buildNotice({ ...EMPTY_NOTICE, data: [], purposes: [] });
    expect(notice.missing).toEqual(["your business name", "a contact email", "at least one kind of personal data", "at least one purpose"]);
    expect(noticeToText(notice)).toContain("[Your business name]");
  });

  it("changes wording with the answers", () => {
    expect(noticeToText(buildNotice({ ...form, sharing: [] }))).toContain("We do not sell or share your personal data with anyone else");
    expect(noticeToText(buildNotice({ ...form, children: "no" }))).toContain("not meant for anyone under 18");
  });
});

describe("breach response planner", () => {
  const aware = Date.parse("2027-06-01T04:30:00Z"); // 10:00 IST

  it("counts 72 hours from the moment of awareness", () => {
    expect(deadlines(aware, aware + 10 * 3_600_000)).toMatchObject({ boardDeadline: aware + 72 * 3_600_000, overdue: false });
    expect(deadlines(aware, aware + 10 * 3_600_000).hoursLeft).toBeCloseTo(62);
    expect(deadlines(aware, aware + 80 * 3_600_000).overdue).toBe(true);
    expect(deadlines(aware, null)).toMatchObject({ hoursLeft: null, overdue: false });
  });

  it("drafts all three notices with what was entered and placeholders for the rest", () => {
    const out = drafts({ business: "Rao Clinic", contact: "Dr Asha Rao, 98765 43210", incident: "ransomware", data: ["contact", "health", "passwords"], people: "1,200", awareAt: aware });
    expect(out.toPeople).toContain("Rao Clinic");
    expect(out.toPeople).toContain("1 June 2027");
    expect(out.toPeople).toContain("10:00");
    expect(out.toPeople).toContain("names and contact details, passwords or login details and health records");
    expect(out.toPeople).toContain("Change your password");
    expect(out.toBoardFirst).toContain("approximately 1,200 Data Principals");
    expect(out.toBoardFirst).toContain("a ransomware or malware attack");
    expect(out.toBoardDetailed).toMatch(/Remedial measures to prevent recurrence/);
    const blank = drafts({});
    expect(blank.toBoardFirst).toContain("[Business name]");
    expect(blank.toPeople).toContain("[the kinds of personal data involved]");
    for (const text of Object.values(out)) expect(text).not.toMatch(/undefined|NaN/);
  });
});

describe("report helpers", () => {
  const security = {
    grade: "D",
    score: 48,
    checks: [
      { id: "spf", group: "email", status: "fail", title: "SPF record", fix: "Add SPF" },
      { id: "hsts", group: "website", status: "warn", title: "HSTS header", fix: "Enable HSTS" },
      { id: "https", group: "website", status: "pass", title: "HTTPS" },
    ],
  };
  const dpdp = {
    summary: { inPlace: 6, total: 12, level: "partial" },
    groups: [
      { id: "notice", title: "Privacy notice", checks: [{ id: "notice", status: "fail", title: "Privacy notice", fix: "Publish notice" }] },
      { id: "safeguards", title: "Security safeguards", checks: [{ id: "hsts", status: "warn", title: "HSTS header", fix: "Enable HSTS" }] },
    ],
  };

  it("summarises individual and combined reports with deduplicated top fixes", () => {
    expect(securityMeta(security)).toEqual({ sourceTool: "security-check", toolScore: "Grade D · 48/100", topIssues: "SPF record, HSTS header" });
    expect(dpdpMeta(dpdp)).toEqual({ sourceTool: "dpdp-website-check", toolScore: "6/12 signals (partial)", topIssues: "Privacy notice, HSTS header" });
    expect(combinedTopFixes(security, dpdp).map((c) => c.id)).toEqual(["spf", "notice", "hsts"]);
    expect(combinedMeta(security, dpdp)).toEqual({
      sourceTool: "combined-check",
      toolScore: "Security Grade D (48/100) · DPDP 6/12 (partial)",
      topIssues: "SPF record, Privacy notice, HSTS header",
    });
    expect(combinedMeta(security, null)).toMatchObject({ sourceTool: "combined-check", toolScore: "Security Grade D (48/100)" });
    expect(combinedMeta(null, null)).toBeNull();
  });
});

describe("fixSnippetFor", () => {
  it("returns provider-specific DNS and multi-host header snippets, and null for passes", () => {
    expect(fixSnippetFor({ id: "spf", status: "pass" }, { domain: "a.in" })).toBeNull();
    expect(fixSnippetFor({ id: "spf", status: "fail" }, { domain: "a.in", technical: { mxProvider: "google" } }).tabs[0].code).toContain("_spf.google.com");
    expect(fixSnippetFor({ id: "dmarc", status: "fail" }, { domain: "a.in" }).tabs[0].code).toContain("rua=mailto:dmarc@a.in");
    expect(fixSnippetFor({ id: "dmarc", status: "warn" }, { domain: "a.in", technical: { dmarc: "v=DMARC1; p=none; rua=mailto:d@a.in" } }).tabs[0].code).toContain("p=quarantine");
    expect(fixSnippetFor({ id: "nosniff", status: "warn" }, { domain: "a.in" }).tabs.map((t) => t.label)).toEqual(["Vercel", "Nginx", "Apache", "Cloudflare"]);
    expect(fixSnippetFor({ id: "security-txt", status: "info" }, { domain: "a.in" }).tabs[0].code).toContain("https://a.in/.well-known/security.txt");
  });
});

describe("Tier 2 tool helpers", () => {
  it("exports Markdown, escaped HTML, Hindi drafts and consent snippets", () => {
    const notice = buildNotice({ ...EMPTY_NOTICE, business: "<Rao> Clinic", website: "raoclinic.in", email: "p@raoclinic.in" });
    expect(noticeToMarkdown(notice)).toContain("# Privacy notice of <Rao> Clinic");
    expect(noticeToHtml(notice)).toContain("&lt;Rao&gt; Clinic");
    expect(noticeToHtml(notice)).not.toContain("<Rao>");
    const hi = buildNotice({ ...EMPTY_NOTICE, business: "राव क्लिनिक", email: "p@raoclinic.in" }, { lang: "hi" });
    expect(noticeToText(hi)).toContain("DPDP Act, 2023");
    expect(noticeToText(hi)).toContain("राव क्लिनिक");
    const snippets = buildConsentSnippets({ business: "<Rao> Clinic", website: "https://raoclinic.in/about" });
    expect(snippets.formHtml).toContain("https://raoclinic.in/privacy");
    expect(snippets.formHtml).toContain("&lt;Rao&gt; Clinic");
    expect(snippets.whatsapp).toContain("Reply STOP");
  });

  it("adds CERT-In 6-hour clock, link anatomy/WhatsApp reply, and CSPRNG password generators", () => {
    const aware = Date.parse("2027-06-01T04:30:00Z");
    expect(deadlines(aware, aware + 7 * 3_600_000)).toMatchObject({ certInOverdue: true, overdue: false });
    expect(deadlines(aware, aware + 2 * 3_600_000).certInHoursLeft).toBeCloseTo(4);
    expect(SCAM_EXAMPLES).toHaveLength(3);
    const res = analyzeLink(SCAM_EXAMPLES[0].url);
    expect(res.anatomy).toMatchObject({ scheme: "https://", subdomain: "sbi.co.in", site: "secure-kyc-update.xyz" });
    expect(whatsappExplanation(res)).toContain("secure-kyc-update.xyz");
    const phrase = generatePassphrase({ words: 4 });
    expect(phrase.split("-")).toHaveLength(4);
    const pw = generatePassword({ length: 20 });
    expect(pw).toHaveLength(20);
    expect(assessPassword(pw).score).toBeGreaterThanOrEqual(3);
  });
});

describe("Tier 3 tool helpers", () => {
  it("diffs local baseline snapshots accurately and guards mismatched totals", () => {
    const prev = buildSnapshot({
      score: 48,
      total: 100,
      label: "Grade D",
      checks: [
        { id: "spf", title: "SPF record", status: "fail" },
        { id: "hsts", title: "HSTS header", status: "warn" },
        { id: "https", title: "HTTPS", status: "pass" },
      ],
    });
    const curr = buildSnapshot({
      score: 88,
      total: 100,
      label: "Grade B",
      checks: [
        { id: "spf", title: "SPF record", status: "pass" },
        { id: "hsts", title: "HSTS header", status: "warn" },
        { id: "https", title: "HTTPS", status: "pass" },
        { id: "csp", title: "Content Security Policy", status: "warn" },
      ],
    });
    expect(diffSnapshots(prev, curr)).toEqual({
      scoreDelta: 40,
      fixed: ["SPF record"],
      stillOpen: ["HSTS header"],
      newIssues: ["Content Security Policy"],
    });
    expect(diffSnapshots(prev, { ...curr, total: 200 }).scoreDelta).toBeNull();
  });

  it("generates vendor addendum clauses and confirmation email for missing items", () => {
    const partial = buildVendorAddendum({ business: "Rao Clinic", vendor: "Acme Cloud", vendorType: "cloud", coveredIds: ["purpose", "safeguards"] });
    expect(partial.missing).toHaveLength(VENDOR_CLAUSES.length - 2);
    expect(partial.email).toContain("Acme Cloud");
    expect(partial.email).toContain("Rao Clinic");
    expect(partial.addendum).toContain("Notifies you of any breach quickly");
    expect(partial.addendum).not.toContain("Acts only on your documented instructions");
    const full = buildVendorAddendum({ business: "Rao Clinic", vendor: "Acme Cloud", coveredIds: VENDOR_CLAUSES.map((c) => c.id) });
    expect(full.missing).toHaveLength(0);
    expect(full.addendum).toContain("Acts only on your documented instructions");
  });
});
