// Used only while building: renders a route to an HTML string.
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router";
import App from "./App.jsx";
import { SITE } from "./config/site.js";
import { HeadProvider, buildMeta, renderHead as renderTags } from "./lib/head.jsx";
import { preloadAll, routeFor } from "./pages/registry.js";

export { SANITY, SITE } from "./config/site.js";
export { STATIC_ROUTES } from "./routes.js";
export { MOVED } from "./pages/registry.js";

// Every page must be loaded before anything is rendered: renderToString cannot wait.
await preloadAll();

/** The source file of the page shown at this address, so the build can preload its script. */
export const sourceFor = (url) => routeFor(url).source;

export function render(url) {
  const collector = { meta: null };
  const html = renderToString(
    <StrictMode>
      <HeadProvider collector={collector}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HeadProvider>
    </StrictMode>,
  );
  return { html, head: renderTags(collector.meta || buildMeta({}, url)) };
}

/** Head tags for a page whose body is rendered in the browser. */
export function renderHead(input = {}) {
  return renderTags(buildMeta({ noCanonical: !input.path, ...input }, input.path || "/"));
}

export function postMeta(post) {
  return {
    title: post.seoTitle || post.title,
    description: post.seoDescription || post.summary,
    path: `/post/${post.slug}`,
    type: "article",
    image: post.image || undefined,
    publishedAt: post.publishedAt || undefined,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.summary || undefined,
      datePublished: post.publishedAt || undefined,
      dateModified: post._updatedAt || undefined,
      author: post.author ? { "@type": "Person", name: post.author } : undefined,
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
      mainEntityOfPage: `${SITE.url}/post/${post.slug}`,
    },
  };
}
