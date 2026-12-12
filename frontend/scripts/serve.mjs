// Local stand-in for the production host. Serves dist/ with the same rules
// Vercel applies (files first, then vercel.json redirects/rewrites/headers,
// then 404.html) and mounts the /api functions.
//
//   npm run build && npm run preview
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { createApiMiddleware } from "./api-adapter.js";

const DIST = path.resolve("dist");
const PORT = Number(process.env.PORT || 4173);
const config = JSON.parse(await readFile("vercel.json", "utf8"));

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".webp": "image/webp", ".ico": "image/x-icon", ".woff2": "font/woff2", ".woff": "font/woff",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

// vercel.json uses path-to-regexp style sources (":slug", "(.*)").
function sourceToRegExp(source) {
  const pattern = source
    .replace(/[.+?^${}|[\]\\]/g, (c) => (c === "." ? "\\." : c))
    .replace(/:([a-zA-Z_]+)\*/g, "(?<$1>.*)")
    .replace(/:([a-zA-Z_]+)/g, "(?<$1>[^/]+)");
  return new RegExp(`^${pattern}$`);
}
const compile = (rules = []) => rules.map((r) => ({ ...r, re: sourceToRegExp(r.source) }));
const redirects = compile(config.redirects);
const rewrites = compile(config.rewrites);
const headers = compile(config.headers);

async function findFile(urlPath) {
  const clean = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, "");
  const candidates = [clean, path.join(clean, "index.html")];
  for (const candidate of candidates) {
    const file = path.join(DIST, candidate);
    if (!file.startsWith(DIST)) continue;
    try {
      if ((await stat(file)).isFile()) return file;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}

const api = createApiMiddleware();

createServer((req, res) => {
  api(req, res, async () => {
    const url = new URL(req.url, "http://localhost");
    let pathname = url.pathname;

    for (const rule of headers) {
      if (rule.re.test(pathname)) for (const h of rule.headers) res.setHeader(h.key, h.value);
    }
    if (pathname.length > 1 && pathname.endsWith("/")) {
      res.writeHead(308, { location: pathname.slice(0, -1) + url.search });
      return res.end();
    }
    for (const rule of redirects) {
      if (rule.re.test(pathname)) {
        // Like Vercel, carry the visitor's query string over to the new address.
        res.writeHead(rule.permanent ? 308 : 307, { location: rule.destination + (rule.destination.includes("?") ? "" : url.search) });
        return res.end();
      }
    }

    let status = 200;
    let file = await findFile(pathname);
    if (!file) {
      const rewrite = rewrites.find((r) => r.re.test(pathname));
      if (rewrite) file = await findFile(rewrite.destination);
    }
    if (!file) {
      status = 404;
      file = await findFile("/404.html");
    }
    if (!file) {
      res.writeHead(404, { "content-type": "text/plain" });
      return res.end("Not found. Run `npm run build` first.");
    }
    res.writeHead(status, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    res.end(req.method === "HEAD" ? undefined : await readFile(file));
  });
}).listen(PORT, () => console.log(`CyberLab preview → http://localhost:${PORT}`));
