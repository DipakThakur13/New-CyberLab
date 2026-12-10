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
  it("treats every story from an Indian publisher as India news", () => {
    expect(classify({ title: "Bank customers lose savings to phishing" }, { region: "india" }).india).toBe(true);
    expect(classify({ title: "Bank customers lose savings to phishing" }, { region: "global" }).india).toBe(false);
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

  it("reports failure when every feed is down", async () => {
    const news = await collectNews(feeds, { fetchImpl: async () => new Response("nope", { status: 500 }), now: NOW });
    expect(news.ok).toBe(false);
    expect(news.items).toEqual([]);
    expect(news.sources.every((s) => !s.ok)).toBe(true);
  });
});
