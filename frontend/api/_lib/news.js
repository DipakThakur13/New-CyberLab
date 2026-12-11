// Collects every feed, tolerating slow or broken ones, and returns one
// de-duplicated, newest-first list.
import { createHash } from "node:crypto";
import { parseFeed } from "./rss.js";
import { classify, TOPICS } from "./classify.js";

const FETCH_TIMEOUT_MS = 6500;
const MAX_FEED_BYTES = 3 * 1024 * 1024;
const MAX_AGE_DAYS = 21;
const MAX_PER_SOURCE = 25;
const MAX_ITEMS = 200;
const USER_AGENT = "CyberLabNews/2.0 (+https://cyberlab.boswas.co.in/news)";

async function fetchFeed(url, fetchImpl) {
  const res = await fetchImpl(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    headers: {
      "user-agent": USER_AGENT,
      accept: "application/rss+xml, application/atom+xml, application/xml;q=0.9, text/xml;q=0.8, */*;q=0.5",
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const declared = Number(res.headers.get("content-length") || 0);
  if (declared > MAX_FEED_BYTES) throw new Error("Feed too large");
  const xml = await res.text();
  if (xml.length > MAX_FEED_BYTES) throw new Error("Feed too large");
  return xml;
}

const fingerprint = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const timeOf = (entry) => (entry.publishedAt ? Date.parse(entry.publishedAt) : 0);

/** A publisher can offer several feeds. It counts as available when at least one of them answers. */
async function readPublisher(feed, fetchImpl, now) {
  const addresses = (feed.urls || [feed.url]).map((entry) => (typeof entry === "string" ? { url: entry } : entry));
  const parts = await Promise.allSettled(
    addresses.map(async ({ url, topic }) => parseFeed(await fetchFeed(url, fetchImpl), { now }).map((entry) => ({ ...entry, hint: topic }))),
  );
  const good = parts.filter((part) => part.status === "fulfilled");
  if (!good.length) throw parts[0].reason;
  // Newest first, so the per-publisher cap keeps the latest stories whichever feed they came from.
  return good.flatMap((part) => part.value).sort((a, b) => timeOf(b) - timeOf(a));
}

export async function collectNews(feeds, { fetchImpl = fetch, now = Date.now() } = {}) {
  const settled = await Promise.allSettled(feeds.map((feed) => readPublisher(feed, fetchImpl, now)));

  const oldest = now - MAX_AGE_DAYS * 86_400_000;
  const seenUrls = new Set();
  const seenTitles = new Set();
  const items = [];
  const sources = [];

  settled.forEach((result, index) => {
    const feed = feeds[index];
    const source = { id: feed.id, name: feed.name, site: feed.site, region: feed.region, ok: result.status === "fulfilled", count: 0 };
    sources.push(source);
    if (!source.ok) {
      source.error = result.reason?.name === "TimeoutError" ? "timeout" : "unavailable";
      return;
    }
    const cap = feed.max || MAX_PER_SOURCE;
    for (const entry of result.value) {
      if (source.count >= cap) break;
      const tags = classify(entry, entry.hint);
      if (!feed.focused && !tags.relevant) continue;
      const time = entry.publishedAt ? Date.parse(entry.publishedAt) : null;
      if (time !== null && time < oldest) continue;
      const titleKey = fingerprint(entry.title);
      if (seenUrls.has(entry.url) || seenTitles.has(titleKey)) continue;
      seenUrls.add(entry.url);
      seenTitles.add(titleKey);
      source.count += 1;
      items.push({
        id: createHash("sha256").update(entry.url).digest("hex").slice(0, 16),
        title: entry.title,
        url: entry.url,
        summary: entry.summary,
        publishedAt: entry.publishedAt,
        source: feed.name,
        sourceId: feed.id,
        topics: tags.topics,
        india: tags.india,
      });
    }
  });

  items.sort((a, b) => (Date.parse(b.publishedAt || 0) || 0) - (Date.parse(a.publishedAt || 0) || 0));

  return {
    ok: items.length > 0,
    updatedAt: new Date(now).toISOString(),
    count: Math.min(items.length, MAX_ITEMS),
    topics: TOPICS.map(({ id, label }) => ({ id, label })),
    sources,
    items: items.slice(0, MAX_ITEMS),
  };
}
