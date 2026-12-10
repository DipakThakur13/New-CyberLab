// GET /api/news — live cyber security and cybercrime headlines.
//
// Reads the public RSS/Atom feeds listed in _lib/feeds.js, merges them and
// returns JSON. The response is cached by the CDN for 10 minutes, so the
// publishers are contacted at most a few times an hour however busy we get.
import { FEEDS } from "./_lib/feeds.js";
import { collectNews } from "./_lib/news.js";
import { allowMethods, sendJson } from "./_lib/http.js";

const TTL_MS = 10 * 60 * 1000;
const CACHE_HEADERS = { "cache-control": "public, max-age=120, s-maxage=600, stale-while-revalidate=3600" };

let cache = { at: 0, payload: null };
let inflight = null;

export default async function handler(req, res) {
  if (!allowMethods(req, res, ["GET", "HEAD"])) return;

  const now = Date.now();
  if (cache.payload && now - cache.at < TTL_MS) {
    return sendJson(res, 200, cache.payload, CACHE_HEADERS);
  }

  try {
    inflight ??= collectNews(FEEDS).finally(() => {
      inflight = null;
    });
    const payload = await inflight;
    if (payload.ok) {
      cache = { at: now, payload };
      return sendJson(res, 200, payload, CACHE_HEADERS);
    }
    if (cache.payload) {
      // Every publisher failed this time: keep showing the last good list.
      return sendJson(res, 200, { ...cache.payload, stale: true }, { "cache-control": "public, max-age=60, s-maxage=120" });
    }
    return sendJson(res, 503, { ok: false, error: "feeds_unavailable", sources: payload.sources });
  } catch (err) {
    console.error("[api/news]", err);
    if (cache.payload) return sendJson(res, 200, { ...cache.payload, stale: true });
    return sendJson(res, 503, { ok: false, error: "feeds_unavailable" });
  }
}
