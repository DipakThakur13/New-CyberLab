// Turns the single-page app into real HTML files, one per route, so search
// engines, link previews and slow phones get content without running JS.
//
//   dist/index.html            ← "/"            (fully rendered)
//   dist/pricing/index.html    ← "/pricing"     (fully rendered)
//   dist/post/<slug>/index.html                 (head tags only; body renders in the browser)
//   dist/shell.html            ← empty app shell for routes not known at build time
//   dist/404.html              ← served by Vercel with a real 404 status
//   dist/sitemap.xml
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const DIST = path.resolve("dist");
const SSR_ENTRY = path.resolve("dist-ssr/entry-server.js");
const SEO_BLOCK = /<!--seo-->[\s\S]*?<!--\/seo-->/;
const ROOT_TAG = '<div id="root"><!--app-html--></div>';

function page(template, { head, html = "", prerenderedPath, preload = "" }) {
  const attr = prerenderedPath ? ` data-prerendered="${prerenderedPath}"` : "";
  return template
    .replace(SEO_BLOCK, () => head + preload)
    .replace(ROOT_TAG, () => `<div id="root"${attr}>${html}</div>`);
}

/**
 * Pages load on demand, which would normally mean: fetch the main script, run
 * it, and only then discover the page's own script. These hints let the
 * browser fetch both at once.
 */
function preloadTags(manifest, source) {
  const entry = Object.values(manifest).find((item) => item.isEntry);
  const already = new Set([entry?.file, ...(entry?.imports || []).map((key) => manifest[key]?.file)]);
  const files = new Set();
  const visit = (key) => {
    const item = manifest[key];
    if (!item || files.has(item.file)) return;
    if (!already.has(item.file)) files.add(item.file);
    (item.imports || []).forEach(visit);
  };
  visit(source);
  return [...files].map((file) => `\n    <link rel="modulepreload" crossorigin href="/${file}" />`).join("");
}

async function write(relative, contents) {
  const file = path.join(DIST, relative);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, contents);
}

async function fetchPosts({ projectId, dataset, apiVersion }) {
  if (!projectId) return [];
  const query = `*[_type == "post" && defined(slug.current) && !(_id in path("drafts.**"))]
    | order(coalesce(publishedAt, _createdAt) desc)[0...500]{
      "slug": slug.current, title, _updatedAt,
      "publishedAt": coalesce(publishedAt, _createdAt),
      "summary": coalesce(summary, array::join(string::split(pt::text(body), "")[0...180], "") + "…"),
      "author": author->name,
      "image": coalesce(mainImage.asset->url, externalImageUrl),
      "seoTitle": seo.metaTitle, "seoDescription": seo.metaDescription
    }`;
  const url = `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { result } = await res.json();
    // Only slugs that are safe as folder names get their own file.
    return (result || []).filter((p) => /^[a-z0-9][a-z0-9-_]{0,95}$/i.test(p.slug || ""));
  } catch (err) {
    console.warn(`  ! Could not load articles from Sanity (${err.message}). They will still work, rendered in the browser.`);
    return [];
  }
}

const xmlEscape = (s) =>
  String(s).replace(/[<>&'"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", "'": "&apos;", '"': "&quot;" })[c]);

export async function prerender() {
  const template = await readFile(path.join(DIST, "index.html"), "utf8");
  if (!SEO_BLOCK.test(template) || !template.includes(ROOT_TAG)) {
    throw new Error("index.html is missing the <!--seo--> block or the #root placeholder.");
  }
  const server = await import(pathToFileURL(SSR_ENTRY).href);
  const { render, renderHead, postMeta, sourceFor, STATIC_ROUTES, SITE, SANITY } = server;
  const manifest = JSON.parse(await readFile(path.join(DIST, ".vite/manifest.json"), "utf8"));
  const preloadFor = (url) => preloadTags(manifest, sourceFor(url));

  console.log("\nPrerendering pages");
  const urls = [];
  for (const route of STATIC_ROUTES) {
    const { html, head } = render(route.path);
    const file = route.path === "/" ? "index.html" : `${route.path.slice(1)}/index.html`;
    await write(file, page(template, { head, html, prerenderedPath: route.path, preload: preloadFor(route.path) }));
    urls.push({ loc: route.path, priority: route.priority, changefreq: route.changefreq });
    console.log(`  ✓ ${route.path}`);
  }

  // 404 page (real 404 status on Vercel) and the empty shell for dynamic routes.
  const notFound = render("/__not-found__");
  await write("404.html", page(template, { head: notFound.head, html: notFound.html, prerenderedPath: "*", preload: preloadFor("/__not-found__") }));
  await write("shell.html", page(template, { head: renderHead({}) }));
  console.log("  ✓ 404.html, shell.html");

  // Articles: write the head tags now so link previews work; the body renders in the browser.
  const posts = await fetchPosts(SANITY);
  for (const post of posts) {
    await write(`post/${post.slug}/index.html`, page(template, { head: renderHead(postMeta(post)), preload: preloadFor(`/post/${post.slug}`) }));
    urls.push({ loc: `/post/${post.slug}`, lastmod: post._updatedAt, priority: 0.6, changefreq: "monthly" });
  }
  if (posts.length) console.log(`  ✓ ${posts.length} article page(s)`);

  const today = new Date().toISOString().slice(0, 10);
  const sitemap =
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url><loc>${xmlEscape(SITE.url + (u.loc === "/" ? "/" : u.loc))}</loc><lastmod>${(u.lastmod || today).slice(0, 10)}</lastmod>` +
          `<changefreq>${u.changefreq || "monthly"}</changefreq><priority>${(u.priority ?? 0.5).toFixed(1)}</priority></url>`,
      )
      .join("\n") +
    `\n</urlset>\n`;
  await write("sitemap.xml", sitemap);
  console.log(`  ✓ sitemap.xml (${urls.length} URLs)`);
}
