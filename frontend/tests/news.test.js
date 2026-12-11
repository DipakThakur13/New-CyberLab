import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cleanUrl, parseFeed } from "../api/_lib/rss.js";
import { classify } from "../api/_lib/classify.js";
import { collectNews } from "../api/_lib/news.js";
import { decodeEntities, toPlainText, truncate } from "../api/_lib/text.js";

const fixture = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), "utf8");
const NOW = Date.parse("2026-12-10T12:00:00Z");

describe("text helpers", () => {
  it("decodes named, decimal and hex entities", () => {
    expect(decodeEntities("A &amp; B &#8377;500 &#x2014; &quot;ok&quot; &bogus;")).toBe('A & B ₹500 — "ok" &bogus;');
  });
  it("strips markup, scripts and control characters", () => {
    expect(toPlainText("<p>Hi <b>there</b><script>steal()</script>\u0000​ friend</p>")).toBe("Hi there friend");
  });
  it("does not let double-encoded tags survive", () => {
    expect(toPlainText("&amp;lt;img src=x onerror=alert(1)&amp;gt; hello")).toBe("hello");
  });
  it("truncates on a word boundary", () => {
    const out = truncate("The quick brown fox jumps over the lazy dog", 20);
    expect(out.length).toBeLessThanOrEqual(20);
    expect(out.endsWith("…")).toBe(true);
    expect(out).not.toMatch(/\s…$/);
  });
});

describe("cleanUrl", () => {
  it("keeps web links and removes tracking parameters", () => {
    expect(cleanUrl("https://a.example/x?utm_source=rss&id=7#frag")).toBe("https://a.example/x?id=7");
  });
  it.each(["javascript:alert(1)", "data:text/html,hi", "ftp://a.example/x", "https://user:pw@a.example/", "not a url", ""])(
    "rejects %s",
    (bad) => expect(cleanUrl(bad)).toBe(""),
  );
});

describe("parseFeed", () => {
  it("reads RSS 2.0 and sanitises every field", () => {
    const items = parseFeed(fixture("rss.xml"), { now: NOW });
    expect(items.map((i) => i.title)).toEqual([
      "Ransomware gang hits hospital chain & leaks patient records",
      "Delhi Police arrest three in ₹4 crore digital arrest scam",
      "CVE-2026-12345: critical flaw in popular VPN appliance actively exploited",
      "Story dated in the future",
    ]);
    const [first, second, third, future] = items;
    expect(first.url).toBe("https://news.example.com/2026/12/ransomware-hospital?id=7");
    expect(first.summary).toBe("A ransomware group claims it stole 2 million records. Read more…");
    expect(first.summary).not.toMatch(/<|alert|appeared first/);
    expect(first.publishedAt).toBe("2026-12-08T05:00:00.000Z");
    expect(first.categories).toEqual(["Ransomware", "Healthcare"]);
    expect(second.summary).toBe('Victims were told they were under "digital arrest" by fake CBI officers.');
    expect(third.url).toBe("https://news.example.com/2026/12/vpn-zero-day"); // feedburner original link wins
    expect(Date.parse(future.publishedAt)).toBeLessThanOrEqual(NOW); // clamped
  });

  it("reads Atom and prefers the alternate link", () => {
    const items = parseFeed(fixture("atom.xml"), { now: NOW });
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({
      title: "MeitY clarifies DPDP breach-reporting timeline",
      url: "https://adv.example.org/dpdp-breach-timeline",
      summary: "The ministry said Data Fiduciaries must report within 72 hours.",
      publishedAt: "2026-12-09T05:00:00.000Z",
      categories: ["Policy"],
    });
  });

  it("throws on things that are not feeds", () => {
    expect(() => parseFeed("<html><body>Blocked</body></html>")).toThrow();
    expect(() => parseFeed("")).toThrow();
  });
});

describe("classify", () => {
  it("tags topics and India relevance", () => {
    expect(classify({ title: "Delhi Police arrest three in ₹4 crore digital arrest scam" })).toMatchObject({ india: true, relevant: true });
    expect(classify({ title: "Delhi Police arrest three in ₹4 crore digital arrest scam" }).topics).toContain("cybercrime");
    expect(classify({ title: "LockBit ransomware hits manufacturer" }).topics).toEqual(expect.arrayContaining(["ransomware"]));
    expect(classify({ title: "CVE-2026-1111 zero-day patched" }).topics).toContain("vulnerability");
    expect(classify({ title: "Retailer confirms data breach affecting 2 million customers" }).topics).toContain("breach");
    expect(classify({ title: "DPDP rules: what the Data Protection Board expects" }).topics).toContain("policy");
  });
  it("does not match keywords inside other words", () => {
    expect(classify({ title: "Scrap dealers celebrate patchwork quilts" }).topics).toEqual([]);
    expect(classify({ title: "New smartphone launched with bigger battery" }).relevant).toBe(false);
  });
  it("needs a security-specific word before calling a story relevant", () => {
    // Real headlines from a mixed-subject outlet: generic crime, court and business words are not enough.
    for (const title of [
      "Trump Signs Executive Order Urging States to Try Violent Juvenile Offenders as Adults",
      "Lawyers Dispute Rs 858 Crore Fee Split After Copyright Settlement in Court",
      "Police Arrest Three After Jewellery Shop Robbery; Suspects Charged",
      "Regulator Fines Airline Over Compliance Lapses",
    ]) expect(classify({ title }).relevant, title).toBe(false);
    for (const title of [
      "I4C Arrests 49 Suspects in Eight-State Crackdown on Fake APK Cyber Fraud Networks",
      "Over 2,700 Organizations Hit by Attacks Exploiting Critical Microsoft IIS Flaw",
      "RBI Panel Sets 2029 Deadline for Banks to Adopt Quantum-Safe Security Systems",
      "DPDP compliance is a continuous journey, not a one-time milestone",
    ]) expect(classify({ title }).relevant, title).toBe(true);
  });
  it("decides India relevance from the story itself, not from where the publisher is based", () => {
    expect(classify({ title: "Bank customers lose savings to phishing" }).india).toBe(false);
    expect(classify({ title: "Australia Post cyberattack exposes personal data of 5 million customers" }).india).toBe(false);
    expect(classify({ title: "Pune police bust UPI fraud ring, recover ₹2 crore" }).india).toBe(true);
    expect(classify({ title: "CERT-In warns of new Android malware" }).india).toBe(true);
  });
  it("adds the topic of a single-topic feed and ignores unknown hints", () => {
    expect(classify({ title: "LG Energy Solution halts production at its facilities" }, "cybercrime").topics).toEqual(["cybercrime"]);
    expect(classify({ title: "Retailer confirms data breach" }, "breach").topics).toEqual(["breach"]);
    expect(classify({ title: "Quarterly results announced" }, "not-a-topic").topics).toEqual([]);
    expect(classify({ title: "Hackers claim cyberattack on port operator" }).topics).toContain("cybercrime");
  });
  it("ignores a publisher's section names when choosing topics, but uses them for India", () => {
    const patch = { title: "Vendor ships fix for server bug", summary: "", categories: ["Cyber Crime", "India"] };
    expect(classify(patch).topics).toEqual([]);
    expect(classify(patch).india).toBe(true);
    expect(classify({ title: "Fake Call Centre Exposed in Varanasi, 10 Youths Rescued" })).toMatchObject({ india: true });
    expect(classify({ title: "Fake Call Centre Exposed in Varanasi, 10 Youths Rescued" }).topics).toContain("cybercrime");
  });
});

describe("collectNews", () => {
  const feeds = [
    { id: "a", name: "Feed A", site: "https://news.example.com", url: "https://news.example.com/rss", region: "global", focused: true },
    { id: "b", name: "Feed B", site: "https://adv.example.org", url: "https://adv.example.org/atom", region: "india", focused: false },
    { id: "c", name: "Feed C", site: "https://down.example.net", url: "https://down.example.net/rss", region: "global", focused: true },
    { id: "d", name: "Feed D", site: "https://dup.example.net", url: "https://dup.example.net/rss", region: "global", focused: true },
  ];
  const fetchImpl = async (url) => {
    const ok = (body) => new Response(body, { status: 200, headers: { "content-type": "application/xml" } });
    if (url.includes("news.example.com") || url.includes("dup.example.net")) return ok(fixture("rss.xml"));
    if (url.includes("adv.example.org")) return ok(fixture("atom.xml"));
    return new Response("Service unavailable", { status: 503 });
  };

  it("merges feeds, survives a dead one, drops duplicates and off-topic stories", async () => {
    const news = await collectNews(feeds, { fetchImpl, now: NOW });
    expect(news.ok).toBe(true);
    expect(news.sources.map((s) => [s.id, s.ok, s.count])).toEqual([["a", true, 4], ["b", true, 1], ["c", false, 0], ["d", true, 0]]);
    expect(news.items).toHaveLength(5);
    // newest first
    const times = news.items.map((i) => Date.parse(i.publishedAt));
    expect([...times].sort((x, y) => y - x)).toEqual(times);
    // the general-interest feed only contributes its security story
    expect(news.items.filter((i) => i.sourceId === "b").map((i) => i.title)).toEqual(["MeitY clarifies DPDP breach-reporting timeline"]);
    expect(news.items.every((i) => /^[a-f0-9]{16}$/.test(i.id) && /^https:\/\//.test(i.url))).toBe(true);
    expect(news.topics.map((t) => t.id)).toEqual(["cybercrime", "breach", "ransomware", "vulnerability", "policy"]);
  });

  it("merges several feeds from one publisher, newest first, and survives one of them failing", async () => {
    const publisher = [{
      id: "multi", name: "Multi", site: "https://adv.example.org", region: "india", focused: true,
      urls: ["https://adv.example.org/atom", { url: "https://news.example.com/rss", topic: "breach" }, "https://down.example.net/rss"],
    }];
    const news = await collectNews(publisher, { fetchImpl, now: NOW });
    expect(news.sources[0]).toMatchObject({ id: "multi", ok: true, count: 6 });
    // The feeds are interleaved by date: the RSS story clamped to "now", then the two Atom stories (9 and 8 Dec, 06:00), then RSS (8 Dec, 05:00).
    expect(news.items.slice(0, 4).map((i) => i.title.slice(0, 15))).toEqual(["Story dated in ", "MeitY clarifies", "New smartphone ", "Ransomware gang"]);
    const fromRss = news.items.find((i) => i.title.startsWith("Delhi Police"));
    expect(fromRss.topics).toEqual(expect.arrayContaining(["breach", "cybercrime"]));
    expect(fromRss.india).toBe(true);
    expect(news.items.find((i) => i.title.startsWith("Ransomware gang")).india).toBe(false);
  });

  it("honours a per-publisher cap", async () => {
    const capped = [{ ...feeds[0], max: 2 }];
    const news = await collectNews(capped, { fetchImpl, now: NOW });
    expect(news.sources[0].count).toBe(2);
    expect(news.items).toHaveLength(2);
  });

  it("reports failure when every feed is down", async () => {
    const news = await collectNews(feeds, { fetchImpl: async () => new Response("nope", { status: 500 }), now: NOW });
    expect(news.ok).toBe(false);
    expect(news.items).toEqual([]);
    expect(news.sources.every((s) => !s.ok)).toBe(true);
  });
});
