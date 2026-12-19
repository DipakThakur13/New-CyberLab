import http from "node:http";
import zlib from "node:zlib";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { analyzeForms, analyzeNotice, buildReport, detectThirdParties, extractContactEmail, extractCookieNames, findPolicyLink, hasConsentModeDefault, hasConsentPrompt, links, mainText, runDpdpScan, visibleText } from "../api/_lib/dpdp-site.js";
import { fetchPage } from "../api/_lib/probe.js";
import { registrableDomain, sameSite } from "../api/_lib/registrable.js";
import handler from "../api/dpdp-scan.js";

const NOW = Date.parse("2026-12-12T00:00:00Z");

const HOME = `<!doctype html><html><head><title>Rao Clinic &amp; Diagnostics</title>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-ABC123"></script>
<script>fbq('init','123');</script>
<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet">
<style>.x{color:red}</style></head><body>
<h1>Book an appointment</h1>
<form action="/book" method="post">
  <input type="hidden" name="csrf" value="1"><input name="full_name" placeholder="Your name">
  <input type="tel" name="mobile"><input type="email" name="email"><button>Book</button>
</form>
<form action="http://old.raoclinic.example.in/subscribe"><input type="email" name="e"><label><input type="checkbox"> I agree to the <a href="/privacy-policy">privacy policy</a></label></form>
<form action="/search"><input type="search" name="q"></form>
<footer><a href="/about">About</a> <a href="https://blog.raoclinic.example.in/privacy-tips-for-patients-2026">Privacy tips</a>
<a href="/privacy-policy#top">Privacy Policy</a> <a href="https://evil.example.org/privacy">Privacy</a> <a href="mailto:x@raoclinic.example.in">Mail</a></footer>
</body></html>`;

const GOOD_NOTICE = `<html><body><h1>Privacy notice</h1><p>This notice is issued under the Digital Personal Data Protection Act, 2023.</p>
<p>We collect your name, phone number and medical history. The purpose is to book appointments and share reports. ${"We take care of your information. ".repeat(30)}</p>
<p>You may withdraw your consent at any time. You have the right to access, correct or erase your personal data.</p>
<p>To raise a grievance write to our Grievance Officer at privacy@raoclinic.example.in. You may also complain to the Data Protection Board of India.</p>
<p>We retain records for as long as necessary and share data with service providers such as Google Analytics. We use cookies.</p>
<p>For patients under 18 we take verifiable consent from a parent or guardian.</p></body></html>`;

const WEAK_NOTICE = `<html><body><h1>Privacy Policy</h1><p>${"Your privacy matters to us and we follow the Information Technology Act. ".repeat(25)}</p></body></html>`;

describe("registrable domain", () => {
  it.each([
    ["shop.example.co.in", "example.co.in"], ["www.example.in", "example.in"], ["a.b.example.com", "example.com"],
    ["example.com", "example.com"], ["portal.school.ac.in", "school.ac.in"], ["x.y.example.co.uk", "example.co.uk"], ["localhost", "localhost"],
  ])("%s → %s", (host, expected) => expect(registrableDomain(host)).toBe(expected));
  it("compares sites, not hostnames", () => {
    expect(sameSite("blog.example.co.in", "www.example.co.in")).toBe(true);
    expect(sameSite("example.co.in", "other.co.in")).toBe(false);
    expect(sameSite("example.com.evil.net", "example.com")).toBe(false);
  });
});

describe("reading a page", () => {
  it("extracts visible text without scripts or styles", () => {
    const text = visibleText(HOME);
    expect(text).toContain("Book an appointment");
    expect(text).not.toMatch(/fbq|color:red|googletagmanager/);
    expect(visibleText("<p>A &amp; B<!-- hidden --></p>")).toBe("A & B");
  });
  it("lists links with their text", () => {
    expect(links(HOME).map((l) => l.text)).toEqual(["privacy policy", "About", "Privacy tips", "Privacy Policy", "Privacy", "Mail"]);
  });
  it("picks the site's own privacy notice, not a blog post or another site", () => {
    expect(findPolicyLink(HOME, "https://www.raoclinic.example.in/")).toBe("https://www.raoclinic.example.in/privacy-policy");
    expect(findPolicyLink("<a href='/about'>About</a>", "https://a.example.in/")).toBeNull();
    expect(findPolicyLink("<a href='javascript:alert(1)'>Privacy</a><a href='http://a.example.in/privacy'>Privacy</a>", "https://a.example.in/")).toBeNull();
  });
});

describe("third parties and consent", () => {
  it("recognises trackers and other third parties", () => {
    const found = detectThirdParties(HOME);
    expect(found.map((t) => t.name)).toEqual(["Google Analytics", "Meta Pixel", "Google Fonts"]);
    expect(found.filter((t) => t.tracking).map((t) => t.name)).toEqual(["Google Analytics", "Meta Pixel"]);
    expect(detectThirdParties("<p>We love analytics and Facebook</p>")).toEqual([]);
  });
  it("recognises consent prompts by tool or by wording", () => {
    expect(hasConsentPrompt('<script src="https://cdn.cookieyes.com/client_data/x/script.js"></script>', "")).toBe(true);
    expect(hasConsentPrompt("", "We use cookies to improve your experience. Accept all cookies")).toBe(true);
    expect(hasConsentPrompt(HOME, visibleText(HOME))).toBe(false);
  });
});

describe("forms", () => {
  it("finds forms that collect personal data and whether they point to the notice", () => {
    const forms = analyzeForms(HOME);
    expect(forms).toHaveLength(2); // the search form has no countable fields
    expect(forms[0]).toMatchObject({ personal: true, hasNotice: false, insecure: false, password: false });
    expect(forms[1]).toMatchObject({ personal: true, hasNotice: true, insecure: true });
  });
});

describe("reading real-world pages", () => {
  const cfEncode = (email, key = 0x5a) => key.toString(16).padStart(2, "0") + [...email].map((ch) => (ch.charCodeAt(0) ^ key).toString(16).padStart(2, "0")).join("");

  it("reads email addresses that Cloudflare hides from scrapers", () => {
    const html = `<p>Contact us at <a href="/cdn-cgi/l/email-protection" class="__cf_email__" data-cfemail="${cfEncode("privacy@raoclinic.example.in")}">[email&#160;protected]</a>.</p>`;
    expect(visibleText(html)).toBe("Contact us at privacy@raoclinic.example.in .");
    expect(analyzeNotice(visibleText(html)).signals.find((s) => s.id === "contact").found).toBe(true);
    expect(visibleText('<span class="__cf_email__" data-cfemail="zz">[email&#160;protected]</span>')).toBe("[email protected]");
  });

  it("judges the notice by its own text, not by the site's menus and footer", () => {
    const filler = "We collect your name and phone number to book appointments. ".repeat(20);
    const page = `<html><body><nav><a href="/dpdp">DPDP Act readiness</a></nav><header>Grievance cell</header>
      <main><h1>Privacy Policy</h1><p>${filler}</p></main>
      <footer>Ready for the Digital Personal Data Protection Act? Unsubscribe any time.</footer></body></html>`;
    const notice = analyzeNotice(mainText(page));
    expect(notice.mentionsDpdp).toBe(false);
    expect(notice.signals.find((s) => s.id === "grievance").found).toBe(false);
    expect(notice.signals.find((s) => s.id === "withdraw").found).toBe(false);
    expect(notice.signals.find((s) => s.id === "what").found).toBe(true);
    // A page with nothing outside its header and footer is still read in full.
    expect(mainText("<header>Privacy policy. We collect your name.</header>")).toMatch(/We collect your name/);
  });

  it("lists cookieless analytics without calling it tracking", () => {
    const found = detectThirdParties('<script defer src="https://static.cloudflareinsights.com/beacon.min.js"></script><script data-domain="x.in" src="https://plausible.io/js/script.js"></script>');
    expect(found.map((t) => t.name)).toEqual(["Cloudflare Web Analytics", "Plausible"]);
    expect(found.every((t) => t.tracking === false)).toBe(true);
  });
});

describe("notice analysis", () => {
  it("finds every element in a complete notice", () => {
    const notice = analyzeNotice(visibleText(GOOD_NOTICE));
    expect(notice.signals.filter((s) => !s.found).map((s) => s.id)).toEqual([]);
    expect(notice).toMatchObject({ mentionsDpdp: true, mentionsChildren: true });
  });
  it("reports what a thin notice lacks", () => {
    const notice = analyzeNotice(visibleText(WEAK_NOTICE));
    expect(notice.signals.filter((s) => !s.found).map((s) => s.id)).toEqual(["what", "why", "withdraw", "rights", "grievance", "contact", "retention", "sharing"]);
    expect(notice).toMatchObject({ mentionsDpdp: false, olderLaw: true, mentionsChildren: false });
  });
  it("recognises the common ways of stating how long data is kept", () => {
    const kept = (text) => analyzeNotice(text).signals.find((s) => s.id === "retention").found;
    expect(kept("We keep appointment records for three years after your last visit.")).toBe(true);
    expect(kept("Your details are stored on our servers for 90 days.")).toBe(true);
    expect(kept("Records are deleted once the purpose is served.")).toBe(true);
    expect(kept("We keep your trust. Thank you for visiting.")).toBe(false);
    expect(kept("We store cookies on your device.")).toBe(false);
  });
});

describe("buildReport", () => {
  const home = { ok: true, status: 200, url: "https://www.raoclinic.example.in/", body: HOME, headers: { "strict-transport-security": "max-age=63072000" }, cert: { validTo: "2027-06-01T00:00:00Z", protocol: "TLSv1.3" } };
  const byId = (report) => Object.fromEntries(report.groups.flatMap((g) => g.checks).map((c) => [c.id, c.status]));

  it("reports a site with trackers, no prompt and a good notice", () => {
    const report = buildReport({ domain: "raoclinic.example.in", home, policy: { ok: true, status: 200, body: GOOD_NOTICE }, policyUrl: "https://www.raoclinic.example.in/privacy-policy", policyLinked: true, now: NOW });
    expect(byId(report)).toMatchObject({
      notice: "pass", what: "pass", withdraw: "pass", grievance: "pass", dpdp: "pass", children: "pass",
      trackers: "fail", named: "pass", forms: "warn", "form-https": "fail", https: "pass", hsts: "pass",
    });
    expect(report.title).toBe("Rao Clinic & Diagnostics");
    expect(report.notice).toMatchObject({ found: true, linkedFromHome: true });
    expect(report.thirdParties).toHaveLength(3);
    expect(report.summary.total).toBeGreaterThan(10);
    expect(report.summary.inPlace).toBeLessThan(report.summary.total);
    // problems come first inside each group
    const statuses = report.groups[1].checks.map((c) => c.status);
    expect(statuses.indexOf("fail")).toBeLessThan(statuses.indexOf("pass"));
  });

  it("flags pre-consent tracking cookies by name only and checks Consent Mode and contact email", () => {
    expect(extractCookieNames({ "set-cookie": ["_ga=GA1.2.secret; Path=/", "sid=abc123; HttpOnly"] })).toEqual([
      { name: "_ga", tracking: true },
      { name: "sid", tracking: false },
    ]);
    expect(hasConsentModeDefault("<script>gtag('consent','default',{ad_storage:'denied'})</script>")).toBe(true);
    expect(hasConsentModeDefault("<script>gtag('config','G-123')</script>")).toBe(false);
    expect(extractContactEmail("General: hello@a.in. Privacy desk: privacy@a.in.")).toBe("privacy@a.in");
    const withCookie = buildReport({
      domain: "x.example.in",
      home: { ...home, headers: { ...home.headers, "set-cookie": ["_fbp=secretval; Path=/"] } },
      policy: { ok: true, status: 200, body: GOOD_NOTICE },
      policyUrl: "https://x.example.in/privacy",
      policyLinked: true,
      now: NOW,
    });
    expect(byId(withCookie)["preconsent-cookies"]).toBe("fail");
    expect(withCookie.cookies).toEqual([{ name: "_fbp", tracking: true }]);
    expect(withCookie.notice.contactEmail).toBe("privacy@raoclinic.example.in");
  });

  it("says so plainly when there is no notice", () => {
    const report = buildReport({ domain: "x.example.in", home: { ...home, body: "<h1>Hello</h1>" }, policy: null, policyUrl: null, policyLinked: false, now: NOW });
    expect(byId(report)).toMatchObject({ notice: "fail", trackers: "pass", forms: "info" });
    expect(report.summary.level).toBe("gaps");
    expect(report.notice.found).toBe(false);
    expect(report.partial).toBe(true); // almost no text in the HTML: probably drawn by JavaScript
    expect(byId(report).what).toBeUndefined();
  });

  it("flags a notice written for an older law, and stays neutral on trackers behind a consent prompt", () => {
    const withBanner = { ...home, body: HOME.replace("<h1>", '<div id="cookieconsent">We use cookies</div><h1>') };
    const report = buildReport({ domain: "x.example.in", home: withBanner, policy: { ok: true, status: 200, body: WEAK_NOTICE }, policyUrl: "https://x.example.in/privacy", policyLinked: false, now: NOW });
    expect(byId(report)).toMatchObject({ notice: "warn", dpdp: "warn", trackers: "info", children: "info", named: "warn" });
  });
});

describe("runDpdpScan", () => {
  it("follows the notice link, and falls back to the usual address when the link is missing", async () => {
    const calls = [];
    const fetch = async (url) => {
      calls.push(url);
      if (url === "https://spa.example.in/") return { ok: true, status: 200, url, body: "<div id=root></div>", headers: {} };
      if (url === "https://spa.example.in/privacy-policy") return { ok: true, status: 404, url, body: "" };
      if (url === "https://spa.example.in/privacy") return { ok: true, status: 200, url, body: GOOD_NOTICE, headers: {} };
      return { ok: false, error: "ENOTFOUND" };
    };
    const report = await runDpdpScan("spa.example.in", { fetch, now: NOW });
    expect(calls).toEqual(["https://spa.example.in/", "https://spa.example.in/privacy-policy", "https://spa.example.in/privacy"]);
    expect(report.notice).toMatchObject({ found: true, linkedFromHome: false, url: "https://spa.example.in/privacy" });
  });
  it("tries www, and reports unreachable sites without guessing", async () => {
    const seen = [];
    const report = await runDpdpScan("gone.example.in", { fetch: async (url) => (seen.push(url), { ok: false, error: "ENOTFOUND" }), now: NOW });
    expect(seen).toEqual(["https://gone.example.in/", "https://www.gone.example.in/"]);
    expect(report).toEqual({ found: false, reason: "unreachable" });
    expect(await runDpdpScan("bad.example.in", { fetch: async () => ({ ok: false, certProblem: true }), now: NOW })).toMatchObject({ reason: "certificate" });
  });
  it("gives up on a site that never answers instead of waiting for it", async () => {
    const started = Date.now();
    const never = () => new Promise(() => {});
    const report = await runDpdpScan("slow.example.in", { fetch: never, budgetMs: 1700 });
    expect(report).toEqual({ found: false, reason: "unreachable" });
    expect(Date.now() - started).toBeLessThan(2500);
  });
});

describe("fetchPage", () => {
  let server;
  const lookup = (host, options, cb) => (options.all ? cb(null, [{ address: "127.0.0.1", family: 4 }]) : cb(null, "127.0.0.1", 4));
  beforeAll(
    () =>
      new Promise((resolve) => {
        server = http.createServer((req, res) => {
          if (req.url === "/gzip") {
            res.writeHead(200, { "content-type": "text/html; charset=utf-8", "content-encoding": "gzip" });
            return res.end(zlib.gzipSync("<h1>नमस्ते compressed</h1>"));
          }
          if (req.url === "/bomb") {
            res.writeHead(200, { "content-type": "text/html", "content-encoding": "gzip" });
            return res.end(zlib.gzipSync(Buffer.alloc(5_000_000, "a")));
          }
          if (req.url === "/binary") {
            res.writeHead(200, { "content-type": "application/pdf" });
            return res.end("%PDF-1.7 secret");
          }
          if (req.url === "/slow") {
            res.writeHead(200, { "content-type": "text/html" });
            res.write("<p>start</p>");
            return; // never finishes
          }
          res.writeHead(200, { "content-type": "text/html" });
          res.end("<p>plain</p>");
        });
        server.listen(0, "127.0.0.1", resolve);
      }),
  );
  afterAll(() => new Promise((resolve) => (server.closeAllConnections(), server.close(resolve))));
  const get = (path, options = {}) => fetchPage(`http://local.example.in${path}`, { lookup, allowHttp: true, unsafeTestPort: server.address().port, ...options });

  it("reads plain and compressed text", async () => {
    expect(await get("/")).toMatchObject({ ok: true, status: 200, body: "<p>plain</p>" });
    expect((await get("/gzip")).body).toBe("<h1>नमस्ते compressed</h1>");
  });
  it("stops at the size cap, even when a small download expands enormously", async () => {
    const result = await get("/bomb", { maxBytes: 50_000 });
    expect(result.truncated).toBe(true);
    expect(result.body.length).toBe(50_000);
  });
  it("does not download things that are not text", async () => {
    expect((await get("/binary")).body).toBe("");
  });
  it("gives up on a server that never finishes, keeping nothing half-trusted open", async () => {
    const started = Date.now();
    const result = await get("/slow", { timeoutMs: 400 });
    expect(Date.now() - started).toBeLessThan(4000);
    expect(result.ok === false || result.body === "<p>start</p>").toBe(true);
  });
  it("refuses anything that is not a public https address", async () => {
    for (const bad of ["http://local.example.in/", "https://127.0.0.1/", "https://local.example.in:8443/", "ftp://local.example.in/", "https://user:pw@local.example.in/", "nonsense"]) {
      expect(await fetchPage(bad, { lookup }), bad).toMatchObject({ ok: false, error: "EINVAL" });
    }
  });
});

describe("GET /api/dpdp-scan", () => {
  const call = (query, method = "GET") =>
    new Promise((resolve) => {
      const res = { statusCode: 200, headers: {}, setHeader(k, v) { this.headers[k.toLowerCase()] = v; }, end(body) { resolve({ status: this.statusCode, json: JSON.parse(body) }); } };
      handler({ method, query, headers: {}, socket: {} }, res);
    });
  it("validates its input before doing any work", async () => {
    expect((await call({}, "POST")).status).toBe(405);
    expect(await call({ domain: "example.in" })).toMatchObject({ status: 400, json: { error: "ack_required" } });
    expect(await call({ domain: "http://10.0.0.1/", ack: "1" })).toMatchObject({ status: 400, json: { error: "invalid_domain" } });
    expect(await call({ domain: "localhost", ack: "1" })).toMatchObject({ status: 400, json: { error: "invalid_domain" } });
  });
});
