// Per-page <head> tags without a dependency.
//
// A page renders <Seo title="…" description="…" />. At build time the tags are
// collected and written into that page's HTML file; in the browser the same
// tags are swapped in whenever the route changes.
import { createContext, useContext, useEffect } from "react";
import { useLocation } from "react-router";
import { SITE } from "../config/site.js";

const HeadContext = createContext(null);

export function HeadProvider({ collector, children }) {
  return <HeadContext.Provider value={collector}>{children}</HeadContext.Provider>;
}

const DEFAULT_TITLE = `${SITE.name} — ${SITE.tagline}`;

export function buildMeta(input = {}, pathname = "/") {
  const path = (input.path || pathname || "/").replace(/\/+$/, "") || "/";
  const image = input.image || "/og-image.png";
  return {
    title: input.title ? `${input.title} | ${SITE.name}` : DEFAULT_TITLE,
    description: (input.description || SITE.description).replace(/\s+/g, " ").trim().slice(0, 300),
    canonical: input.noCanonical ? null : SITE.url + (path === "/" ? "/" : path),
    image: /^https?:\/\//.test(image) ? image : SITE.url + image,
    type: input.type || "website",
    noindex: Boolean(input.noindex),
    publishedAt: input.publishedAt || null,
    jsonLd: [].concat(input.jsonLd || []).filter(Boolean),
  };
}

/** The list of tags for a page, as plain data. Used for both HTML strings and DOM nodes. */
export function headTags(meta) {
  const tags = [
    { tag: "meta", attrs: { name: "description", content: meta.description } },
    meta.canonical && { tag: "link", attrs: { rel: "canonical", href: meta.canonical } },
    { tag: "meta", attrs: { name: "robots", content: meta.noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large" } },
    { tag: "meta", attrs: { property: "og:site_name", content: SITE.name } },
    { tag: "meta", attrs: { property: "og:locale", content: SITE.locale } },
    { tag: "meta", attrs: { property: "og:type", content: meta.type } },
    { tag: "meta", attrs: { property: "og:title", content: meta.title } },
    { tag: "meta", attrs: { property: "og:description", content: meta.description } },
    meta.canonical && { tag: "meta", attrs: { property: "og:url", content: meta.canonical } },
    { tag: "meta", attrs: { property: "og:image", content: meta.image } },
    { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
    SITE.xHandle && { tag: "meta", attrs: { name: "twitter:site", content: SITE.xHandle } },
    { tag: "meta", attrs: { name: "twitter:title", content: meta.title } },
    { tag: "meta", attrs: { name: "twitter:description", content: meta.description } },
    { tag: "meta", attrs: { name: "twitter:image", content: meta.image } },
  ].filter(Boolean);
  if (meta.publishedAt) tags.push({ tag: "meta", attrs: { property: "article:published_time", content: meta.publishedAt } });
  for (const data of meta.jsonLd) {
    // "<" is escaped so that text inside the data can never close the script tag.
    tags.push({ tag: "script", attrs: { type: "application/ld+json" }, text: JSON.stringify(data).replace(/</g, "\\u003c") });
  }
  return tags;
}

const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Server side: the tags as an HTML string. */
export function renderHead(input, pathname) {
  const meta = input && "canonical" in input ? input : buildMeta(input, pathname);
  const lines = [`<title>${escapeHtml(meta.title)}</title>`];
  for (const { tag, attrs, text } of headTags(meta)) {
    const attrString = Object.entries(attrs).map(([k, v]) => `${k}="${escapeHtml(v)}"`).join(" ");
    lines.push(tag === "script" ? `<script ${attrString} data-seo>${text}</script>` : `<${tag} ${attrString} data-seo />`);
  }
  return `<!--seo-->\n    ${lines.join("\n    ")}\n    <!--/seo-->`;
}

/** Browser side: replace the previous page's tags with this page's. */
function applyHead(meta) {
  document.title = meta.title;
  document.head.querySelectorAll("[data-seo]").forEach((node) => node.remove());
  for (const { tag, attrs, text } of headTags(meta)) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    node.setAttribute("data-seo", "");
    if (text) node.textContent = text;
    document.head.appendChild(node);
  }
}

export function Seo(props) {
  const { pathname } = useLocation();
  const collector = useContext(HeadContext);
  const meta = buildMeta(props, pathname);
  if (collector) collector.meta = meta;
  const signature = JSON.stringify(meta);
  useEffect(() => {
    applyHead(JSON.parse(signature));
  }, [signature]);
  return null;
}
