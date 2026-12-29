import { describe, expect, it } from "vitest";
import { normalizeDomain } from "../api/_lib/domain.js";
import { isPublicAddress, safeLookup } from "../api/_lib/netguard.js";
import { countSpfLookups, evaluateDkim, evaluateDmarc, evaluateSpf, runChecks, score } from "../api/_lib/checks.js";

describe("normalizeDomain", () => {
  it.each([
    ["Example.IN", "example.in"],
    ["https://www.example.co.in/contact?x=1", "www.example.co.in"],
    ["  shop.example.com.  ", "shop.example.com"],
    ["owner@example.org", "example.org"],
    ["bücher.example", null], // .example is reserved
    ["münchen.de", "xn--mnchen-3ya.de"],
  ])("%s → %s", (input, expected) => expect(normalizeDomain(input)).toBe(expected));

  it.each([
    "", "localhost", "intranet", "127.0.0.1", "10.0.0.5", "http://169.254.169.254/latest/meta-data", "0x7f.0.0.1", "2130706433",
    "[::1]", "http://[fd00::1]/", "example.com:8080", "user:pass@example.com", "printer.local", "db.internal", "a.test",
    "exa mple.com", "-bad.example.com", "ftp://example.com", "file:///etc/passwd", "example", "a".repeat(64) + ".com", null, 42,
  ])("rejects %s", (bad) => expect(normalizeDomain(bad)).toBeNull());
});

describe("isPublicAddress", () => {
  it.each(["8.8.8.8", "1.1.1.1", "203.0.114.10", "2606:4700:4700::1111", "2a00:1450:4001:81b::200e"])("allows %s", (ip) =>
    expect(isPublicAddress(ip)).toBe(true),
  );
  it.each([
    "127.0.0.1", "10.1.2.3", "172.16.0.1", "172.31.255.255", "192.168.1.1", "169.254.169.254", "100.64.0.1", "0.0.0.0",
    "224.0.0.1", "255.255.255.255", "198.18.0.1", "192.0.2.1", "::1", "::", "fe80::1", "fc00::1", "fd12:3456::1", "ff02::1",
    "::ffff:127.0.0.1", "::ffff:10.0.0.1", "::ffff:7f00:1", "::ffff:a9fe:a9fe", "64:ff9b::7f00:1", "2001:db8::1", "2002:7f00:1::",
    "not-an-ip", "",
  ])("blocks %s", (ip) => expect(isPublicAddress(ip)).toBe(false));
});

describe("safeLookup", () => {
  it("refuses names that resolve to a private address", async () => {
    const err = await new Promise((resolve) => safeLookup("localhost", { all: true }, (e) => resolve(e)));
    expect(err?.code).toBe("EBLOCKED");
  });
});

describe("email checks", () => {
  it("grades SPF records", () => {
    expect(evaluateSpf([]).status).toBe("fail");
    expect(evaluateSpf(["google-site-verification=abc"]).status).toBe("fail");
    expect(evaluateSpf(["v=spf1 include:_spf.google.com -all"]).status).toBe("pass");
    expect(evaluateSpf(["v=spf1 include:_spf.google.com ~all"]).status).toBe("pass");
    expect(evaluateSpf(["v=spf1 +all"]).status).toBe("fail");
    expect(evaluateSpf(["v=spf1 include:a.example"]).status).toBe("warn");
    expect(evaluateSpf(["v=spf1 -all", "v=spf1 include:b.example -all"]).status).toBe("fail");
    expect(evaluateSpf(["v=spf1 ptr -all"]).status).toBe("warn");
    expect(evaluateSpf(["v=spf1 " + Array.from({ length: 11 }, (_, i) => `include:s${i}.example`).join(" ") + " -all"]).status).toBe("fail");
    expect(evaluateSpf(["v=spf1 " + Array.from({ length: 9 }, (_, i) => `include:s${i}.example`).join(" ") + " -all"]).status).toBe("warn");
    expect(countSpfLookups("v=spf1 a mx ip4:1.2.3.4 include:_spf.google.com -all")).toBe(3);
    expect(evaluateSpf(null).status).toBe("info");
  });
  it("grades DMARC policies", () => {
    expect(evaluateDmarc([]).status).toBe("fail");
    expect(evaluateDmarc(["v=DMARC1; p=none; rua=mailto:d@example.in"]).summary).toMatch(/reports to mailto:d@example\.in/);
    expect(evaluateDmarc(["v=DMARC1; p=none"]).summary).toMatch(/no reporting address/);
    expect(evaluateDmarc(["v=DMARC1; p=quarantine; pct=25"]).status).toBe("warn");
    expect(evaluateDmarc(["v=DMARC1; p=reject"]).status).toBe("pass");
    expect(evaluateDmarc(["v=DMARC1;p=quarantine;sp=none"]).status).toBe("pass");
    // a subdomain with no record of its own follows the main domain's sp= tag, or p= when there is none
    expect(evaluateDmarc(["v=DMARC1; p=reject"], { host: "a.in", inheritedBy: "mail.a.in" }).status).toBe("pass");
    expect(evaluateDmarc(["v=DMARC1; p=reject; sp=none"], { host: "a.in", inheritedBy: "mail.a.in" }).status).toBe("warn");
    expect(evaluateDmarc(["v=DMARC1; p=none; sp=quarantine"], { host: "a.in", inheritedBy: "mail.a.in" }).status).toBe("pass");
    expect(evaluateDmarc([], { host: "a.in" }).fix).toMatch(/_dmarc\.a\.in/);
  });
});

describe("runChecks", () => {
  const NOW = Date.parse("2026-12-10T00:00:00Z");
  const dns = (records) => ({
    a: async (n) => records.a?.[n] ?? [],
    aaaa: async () => [],
    mx: async () => records.mx ?? [],
    txt: async (n) => records.txt?.[n] ?? [],
    caa: async () => records.caa ?? [],
  });
  const noFetch = async () => ({ ok: false, error: "ENOTFOUND" });
  const goodHeaders = {
    "strict-transport-security": "max-age=63072000; includeSubDomains",
    "content-security-policy": "default-src 'self'; frame-ancestors 'none'",
    "x-content-type-options": "nosniff",
    server: "cloudflare",
  };

  it("gives a hardened domain an A", async () => {
    const report = await runChecks("good.example.in", {
      now: NOW,
      dns: dns({
        a: { "good.example.in": ["8.8.8.8"] },
        mx: [{ exchange: "aspmx.l.google.com", priority: 1 }],
        txt: {
          "good.example.in": ["v=spf1 include:_spf.google.com -all"],
          "_dmarc.good.example.in": ["v=DMARC1; p=reject"],
          "google._domainkey.good.example.in": ["v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA"],
          "_mta-sts.good.example.in": ["v=STSv1; id=20261201"],
        },
        caa: [{ critical: 0, issue: "letsencrypt.org" }],
      }),
      probe: async (_host, { scheme }) =>
        scheme === "https"
          ? { ok: true, status: 200, headers: goodHeaders, cert: { validTo: "2027-03-01T00:00:00.000Z", protocol: "TLSv1.3" } }
          : { ok: true, status: 301, headers: {}, location: "https://good.example.in/" },
      fetch: async (url) => ({ ok: true, status: 200, url, body: "Contact: mailto:security@good.example.in\nExpires: 2027-12-01T00:00:00Z" }),
    });
    expect(report.found).toBe(true);
    expect(report.grade).toBe("A");
    expect(report.counts.fail).toBe(0);
    expect(report.checks.find((c) => c.id === "mx").summary).toMatch(/Google Workspace/);
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c.status]));
    expect(byId).toMatchObject({ dkim: "pass", "mta-sts": "pass", caa: "pass", "security-txt": "pass", "tls-version": "pass", "referrer-policy": "info", "permissions-policy": "info", coop: "info" });
    expect(report.technical).toMatchObject({ mxProvider: "google", dkimSelector: "google", spfLookups: 1, tls: "TLSv1.3" });
    expect(report.checks.find((c) => c.id === "dkim").summary).toMatch(/google/);
  });

  it("flags a neglected domain", async () => {
    const report = await runChecks("weak.example.in", {
      now: NOW,
      dns: dns({ a: { "weak.example.in": ["8.8.4.4"] }, mx: [{ exchange: "mail.weak.example.in", priority: 10 }] }),
      probe: async (_host, { scheme }) =>
        scheme === "https"
          ? { ok: true, status: 200, headers: { server: "Apache/2.4.41 (Ubuntu)", "set-cookie": ["sid=1; Path=/"] }, cert: { validTo: "2026-12-15T00:00:00.000Z", protocol: "TLSv1" } }
          : { ok: true, status: 200, headers: {} },
      fetch: async (url) => ({ ok: true, status: 404, url, body: "" }),
    });
    const byId = Object.fromEntries(report.checks.map((c) => [c.id, c.status]));
    expect(byId).toMatchObject({
      spf: "fail", dmarc: "fail", "http-redirect": "fail", hsts: "warn", csp: "warn", clickjacking: "warn",
      nosniff: "warn", "version-disclosure": "warn", cookies: "warn", "cert-expiry": "warn", https: "pass",
      "tls-version": "warn", dkim: "info", "mta-sts": "info", caa: "info", "security-txt": "info",
    });
    expect(["D", "F"]).toContain(report.grade);
    // problems are listed before passes within each group
    const website = report.checks.filter((c) => c.group === "website").map((c) => c.status);
    expect(website.indexOf("pass")).toBeGreaterThan(website.lastIndexOf("fail"));
  });

  it("reports certificate problems and unknown domains", async () => {
    const broken = await runChecks("cert.example.in", {
      now: NOW,
      dns: dns({ a: { "cert.example.in": ["8.8.8.8"] } }),
      probe: async (_h, { scheme }) => (scheme === "https" ? { ok: false, error: "CERT_HAS_EXPIRED", certProblem: true } : { ok: false, error: "ECONNREFUSED" }),
      fetch: noFetch,
    });
    expect(broken.checks.find((c) => c.id === "https")).toMatchObject({ status: "fail" });
    expect(broken.checks.find((c) => c.id === "https").summary).toMatch(/certificate/);
    expect(["D", "F"]).toContain(broken.grade); // broken HTTPS can never look healthy

    const missing = await runChecks("nope.example.in", { now: NOW, dns: dns({}), probe: async () => ({ ok: false }), fetch: noFetch });
    expect(missing).toEqual({ found: false });

    const dnsDown = await runChecks("down.example.in", {
      now: NOW,
      dns: {
        a: async () => null,
        aaaa: async () => null,
        mx: async () => null,
        txt: async () => null,
        caa: async () => null,
      },
      probe: async () => ({ ok: false }),
      fetch: noFetch,
    });
    expect(dnsDown).toEqual({ found: false, reason: "dns_unavailable" });
  });

  it("explains DKIM honestly when no common selector answers or key is revoked", async () => {
    expect(evaluateDkim("selector1")).toMatchObject({ status: "pass" });
    expect(evaluateDkim("")).toMatchObject({ status: "info" });
    expect(evaluateDkim(null)).toMatchObject({ status: "info" });

    const revoked = await runChecks("revoked.example.in", {
      now: NOW,
      dns: dns({
        a: { "revoked.example.in": ["8.8.8.8"] },
        txt: { "google._domainkey.revoked.example.in": ["v=DKIM1; k=rsa; p="] },
      }),
      probe: async () => ({ ok: true, status: 200, headers: goodHeaders, cert: { validTo: "2027-03-01T00:00:00.000Z", protocol: "TLSv1.3" } }),
      fetch: noFetch,
    });
    expect(revoked.checks.find((c) => c.id === "dkim").status).toBe("info");
  });

  describe("names under the main domain (www, shop, mail…)", () => {
    // DNS that answers by name, like the real thing.
    const zone = (records) => ({
      a: async (n) => records.a?.[n] ?? [],
      aaaa: async () => [],
      mx: async (n) => records.mx?.[n] ?? [],
      txt: async (n) => records.txt?.[n] ?? [],
      caa: async (n) => records.caa?.[n] ?? [],
    });
    const site = {
      probe: async (host, { scheme }) =>
        scheme === "https"
          ? { ok: true, status: 200, headers: goodHeaders, cert: { validTo: "2027-03-01T00:00:00.000Z", protocol: "TLSv1.3" } }
          : { ok: true, status: 301, headers: {}, location: `https://${host}/` },
      fetch: async (url) => ({ ok: true, status: 200, url, body: "Contact: mailto:security@shop.in\nExpires: 2027-12-01T00:00:00Z" }),
    };
    const shop = {
      a: { "shop.in": ["8.8.8.8"], "www.shop.in": ["8.8.8.8"] },
      mx: { "shop.in": [{ exchange: "aspmx.l.google.com", priority: 1 }] },
      txt: {
        "shop.in": ["v=spf1 include:_spf.google.com ~all"],
        "_dmarc.shop.in": ["v=DMARC1; p=quarantine; rua=mailto:d@shop.in"],
        "google._domainkey.shop.in": ["v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA"],
      },
      caa: { "shop.in": [{ critical: 0, issue: "letsencrypt.org" }] },
    };
    const statuses = (report) => Object.fromEntries(report.checks.map((c) => [c.id, c.status]));

    it("gives www the same email result as the main domain", async () => {
      const apex = await runChecks("shop.in", { now: NOW, dns: zone(shop), ...site });
      const www = await runChecks("www.shop.in", { now: NOW, dns: zone(shop), ...site });
      expect(www.emailDomain).toBe("shop.in");
      expect(statuses(www)).toMatchObject({ mx: "pass", spf: "pass", dmarc: "pass", dkim: "pass", caa: "pass" });
      expect(www.grade).toBe(apex.grade);
      expect(www.score).toBe(apex.score);
      expect(www.technical).toMatchObject({ emailDomain: "shop.in", mxProvider: "google", dkimSelector: "google", spfRecords: ["v=spf1 include:_spf.google.com ~all"] });
      expect(www.checks.find((c) => c.id === "caa").summary).toMatch(/on shop\.in/);
    });

    it("warns when the main domain switches DMARC off for subdomains", async () => {
      const records = { ...shop, txt: { ...shop.txt, "_dmarc.shop.in": ["v=DMARC1; p=reject; sp=none"] } };
      const www = await runChecks("www.shop.in", { now: NOW, dns: zone(records), ...site });
      const dmarc = www.checks.find((c) => c.id === "dmarc");
      expect(dmarc.status).toBe("warn");
      expect(dmarc.summary).toMatch(/sp=none.*www\.shop\.in/);
      expect((await runChecks("shop.in", { now: NOW, dns: zone(records), ...site })).checks.find((c) => c.id === "dmarc").status).toBe("pass");
    });

    it("checks a subdomain that sends mail in its own right, with the main domain's DMARC policy", async () => {
      const records = { ...shop, a: { ...shop.a, "mail.shop.in": ["8.8.4.4"] }, txt: { ...shop.txt, "mail.shop.in": ["v=spf1 ip4:8.8.4.4 -all"] } };
      const report = await runChecks("mail.shop.in", { now: NOW, dns: zone(records), ...site });
      expect(report.emailDomain).toBe("mail.shop.in");
      expect(statuses(report)).toMatchObject({ spf: "pass", dmarc: "pass" });
      expect(report.checks.find((c) => c.id === "dmarc").summary).toMatch(/mail\.shop\.in has no DMARC record of its own, so the one for shop\.in applies/);
      expect(report.technical).toMatchObject({ emailDomain: "mail.shop.in", dmarcHost: "shop.in" });
    });

    it("still fails a business that has neither record, and says where to publish them", async () => {
      const bare = { a: { "bare.in": ["8.8.8.8"], "www.bare.in": ["8.8.8.8"] } };
      const report = await runChecks("www.bare.in", { now: NOW, dns: zone(bare), ...site });
      expect(report.emailDomain).toBe("bare.in");
      expect(statuses(report)).toMatchObject({ spf: "fail", dmarc: "fail" });
      expect(report.checks.find((c) => c.id === "dmarc").fix).toMatch(/_dmarc\.bare\.in/);
    });

    it("does not borrow records from a parent that does not exist", async () => {
      const orphan = { a: { "app.nowhere.in": ["8.8.8.8"] } };
      const report = await runChecks("app.nowhere.in", { now: NOW, dns: zone(orphan), ...site });
      expect(report.emailDomain).toBe("app.nowhere.in");
      expect(statuses(report)).toMatchObject({ spf: "fail", dmarc: "fail" });
    });
  });

  it("keeps scores between 0 and 100", () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: `x${i}`, status: "fail" }));
    expect(score(many)).toEqual({ score: 0, grade: "F" });
    expect(score([{ id: "a", status: "pass" }])).toEqual({ score: 100, grade: "A" });
  });
});
