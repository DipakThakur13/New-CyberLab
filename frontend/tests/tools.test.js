import { describe, expect, it } from "vitest";
import { analyzeLink } from "../src/lib/linkcheck.js";
import { assessPassword } from "../src/lib/password.js";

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
    for (const link of ["https://www.onlinesbi.sbi/", "https://www.amazon.in/gp/css/order-history", "https://accounts.google.com/signin", "https://login.microsoftonline.com/", "https://www.irctc.co.in/nget/train-search", "https://wa.me/919876543210", "https://www.flipkart.com/", "https://frisbiclub.example.org/"]) {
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

import { EMPTY_NOTICE, buildNotice, noticeToText } from "../src/lib/notice.js";
import { deadlines, drafts } from "../src/lib/breach.js";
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
