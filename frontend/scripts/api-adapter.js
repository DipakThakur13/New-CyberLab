// Runs the Vercel-style functions in /api locally, so `npm run dev` and
// `npm run preview` behave like production without needing the Vercel CLI.
import { readdirSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const API_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../api");
const MAX_BODY_BYTES = 64 * 1024;

function listFunctions() {
  return new Set(
    readdirSync(API_DIR, { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith(".js") && !e.name.startsWith("_"))
      .map((e) => e.name.slice(0, -3)),
  );
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error("Body too large"), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

/**
 * Returns a Node middleware `(req, res, next)` that serves /api/<name>.
 * `fresh` re-imports the handler on every request (used by the dev server).
 */
export function createApiMiddleware({ fresh = false } = {}) {
  const names = listFunctions();
  return async function apiMiddleware(req, res, next) {
    const url = new URL(req.url, "http://localhost");
    const match = url.pathname.match(/^\/api\/([a-z0-9-]+)\/?$/);
    if (!match) return next();
    if (!names.has(match[1])) {
      res.statusCode = 404;
      res.setHeader("content-type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ ok: false, error: "not_found" }));
      return;
    }
    try {
      const file = pathToFileURL(path.join(API_DIR, `${match[1]}.js`)).href;
      const mod = await import(fresh ? `${file}?t=${Date.now()}` : file);
      // Vercel parses JSON bodies and the query string before calling the handler.
      req.query = Object.fromEntries(url.searchParams);
      if (req.method !== "GET" && req.method !== "HEAD") {
        const raw = await readBody(req);
        const type = String(req.headers["content-type"] || "");
        if (type.includes("application/json") && raw) {
          try {
            req.body = JSON.parse(raw);
          } catch {
            req.body = undefined;
            req.invalidJson = true;
          }
        } else {
          req.body = raw;
        }
      }
      await mod.default(req, res);
    } catch (err) {
      console.error(`[api/${match[1]}]`, err);
      if (!res.headersSent) {
        res.statusCode = err.statusCode || 500;
        res.setHeader("content-type", "application/json; charset=utf-8");
        res.end(JSON.stringify({ ok: false, error: "server_error" }));
      }
    }
  };
}

/** Vite plugin: mounts the API in `vite dev` and `vite preview`. */
export function apiPlugin() {
  return {
    name: "cyberlab-api",
    configureServer(server) {
      server.middlewares.use(createApiMiddleware({ fresh: true }));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createApiMiddleware());
    },
  };
}
