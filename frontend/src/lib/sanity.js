// Read-only access to the public CMS dataset (articles, authors, categories).
//
// The browser talks to Sanity's CDN API directly with a plain fetch: no token,
// no SDK. Private documents (drafts, enquiries) are never reachable from here.
import { createImageUrlBuilder } from "@sanity/image-url";
import { SANITY } from "../config/site.js";

const ENDPOINT = `https://${SANITY.projectId}.apicdn.sanity.io/v${SANITY.apiVersion}/data/query/${SANITY.dataset}`;

/** Runs a GROQ query. `params` become $variables in the query. */
export async function sanityFetch(query, params = {}, { signal } = {}) {
  const search = new URLSearchParams({ query });
  for (const [key, value] of Object.entries(params)) search.set(`$${key}`, JSON.stringify(value));
  const response = await fetch(`${ENDPOINT}?${search}`, { signal: signal ?? AbortSignal.timeout(15_000) });
  if (!response.ok) throw new Error(`CMS responded with ${response.status}`);
  const body = await response.json();
  return body.result;
}

const builder = createImageUrlBuilder({ projectId: SANITY.projectId, dataset: SANITY.dataset });

/** Image URL for an uploaded image, or the external URL the author pasted, or null. */
export function imageUrl(source, width, fallback) {
  try {
    if (source?.asset) return builder.image(source).width(width).auto("format").fit("max").url();
  } catch {
    /* fall through to the fallback */
  }
  return typeof fallback === "string" && /^https:\/\//.test(fallback) ? fallback : null;
}

// Some articles were published without a date or a summary. Fall back to the
// day the article was created and to the opening of its text, so every card
// and every search result has both.
const POST_FIELDS = `
  _id, title, "slug": slug.current, readTime, mainImage, externalImageUrl,
  "publishedAt": coalesce(publishedAt, _createdAt),
  "summary": coalesce(summary, array::join(string::split(pt::text(body), "")[0...180], "") + "…"),
  "author": author->{ name },
  "categories": categories[]->{ _id, title, "slug": coalesce(slug.current, _id) }
`;
const NEWEST_FIRST = `order(coalesce(publishedAt, _createdAt) desc)`;

export const QUERIES = {
  posts: `*[_type == "post" && defined(slug.current)] | ${NEWEST_FIRST}[$start...$end]{ ${POST_FIELDS} }`,
  // "lead" is the summary the author actually wrote; it is shown above the article only when it exists.
  post: `*[_type == "post" && slug.current == $slug][0]{ ${POST_FIELDS}, "lead": summary, body, _updatedAt, "seo": seo{ metaTitle, metaDescription } }`,
  postsByCategory: `*[_type == "post" && defined(slug.current) && count(categories[@->slug.current == $slug || @._ref == $slug]) > 0]
    | ${NEWEST_FIRST}[0...60]{ ${POST_FIELDS} }`,
  category: `*[_type == "category" && (slug.current == $slug || _id == $slug)][0]{ title, description }`,
};
