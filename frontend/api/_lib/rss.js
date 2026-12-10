// Reads RSS 2.0, RSS 1.0 (RDF) and Atom feeds into one simple shape.
import { XMLParser } from "fast-xml-parser";
import { toPlainText, truncate } from "./text.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true,
  processEntities: true,
});

const SUMMARY_MAX = 220;
const TITLE_MAX = 200;

const toArray = (value) => (value === undefined || value === null ? [] : Array.isArray(value) ? value : [value]);

function textOf(node) {
  if (node === undefined || node === null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return textOf(node[0]);
  if (typeof node === "object") return node["#text"] !== undefined ? String(node["#text"]) : "";
  return "";
}

/** Only real web links leave this function, with tracking parameters removed. */
export function cleanUrl(raw) {
  const value = textOf(raw).trim();
  if (!value) return "";
  let url;
  try {
    url = new URL(value);
  } catch {
    return "";
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return "";
  if (url.username || url.password) return "";
  for (const key of [...url.searchParams.keys()]) {
    if (/^(utm_[a-z]+|fbclid|gclid|mc_cid|mc_eid|ref_src)$/i.test(key)) url.searchParams.delete(key);
  }
  url.hash = "";
  return url.toString();
}

function parseDate(raw, now) {
  const value = textOf(raw).trim();
  if (!value) return null;
  const time = Date.parse(value);
  if (Number.isNaN(time)) return null;
  // A feed clock that runs ahead should not pin its stories to the top.
  return new Date(Math.min(time, now)).toISOString();
}

function atomLink(entry) {
  const links = toArray(entry.link);
  const pick =
    links.find((l) => typeof l === "object" && (l["@_rel"] === "alternate" || !l["@_rel"]) && l["@_href"]) ||
    links.find((l) => typeof l === "object" && l["@_href"]);
  return pick ? pick["@_href"] : textOf(links[0]);
}

function categoriesOf(node) {
  return toArray(node)
    .map((c) => (typeof c === "object" ? c["@_term"] || c["#text"] || "" : String(c)))
    .map((c) => toPlainText(c))
    .filter(Boolean)
    .slice(0, 8);
}

function normalise(raw, now) {
  const title = truncate(toPlainText(textOf(raw.title)), TITLE_MAX);
  const url = cleanUrl(raw.url);
  if (!title || !url) return null;
  let summary = toPlainText(textOf(raw.summary));
  // Many feeds end the excerpt with "The post X appeared first on Y."
  summary = summary.replace(/\s*The post .{0,200} appeared first on .{0,80}\.?$/i, "").replace(/\s*\[(?:…|\.\.\.)\]$/, "…");
  if (summary.toLowerCase() === title.toLowerCase()) summary = "";
  return {
    title,
    url,
    summary: truncate(summary, SUMMARY_MAX),
    publishedAt: parseDate(raw.date, now),
    categories: categoriesOf(raw.categories),
  };
}

/** @returns {{title:string,url:string,summary:string,publishedAt:string|null,categories:string[]}[]} */
export function parseFeed(xml, { now = Date.now(), limit = 40 } = {}) {
  if (typeof xml !== "string" || !xml.trim()) throw new Error("Empty feed");
  const doc = parser.parse(xml);
  let rawItems;

  if (doc.rss?.channel) {
    rawItems = toArray(doc.rss.channel.item).map((item) => ({
      title: item.title,
      url: item["feedburner:origLink"] || item.link || (item.guid?.["@_isPermaLink"] !== "false" ? item.guid : ""),
      summary: item.description || item["content:encoded"] || "",
      date: item.pubDate || item["dc:date"] || item.date,
      categories: item.category,
    }));
  } else if (doc.feed) {
    rawItems = toArray(doc.feed.entry).map((entry) => ({
      title: entry.title,
      url: atomLink(entry),
      summary: entry.summary || entry.content || "",
      date: entry.published || entry.updated,
      categories: entry.category,
    }));
  } else if (doc["rdf:RDF"]) {
    rawItems = toArray(doc["rdf:RDF"].item).map((item) => ({
      title: item.title,
      url: item.link || item["@_rdf:about"],
      summary: item.description || "",
      date: item["dc:date"] || item.pubDate,
      categories: item["dc:subject"],
    }));
  } else {
    throw new Error("Not an RSS or Atom feed");
  }

  return rawItems
    .slice(0, limit * 2)
    .map((raw) => normalise(raw, now))
    .filter(Boolean)
    .slice(0, limit);
}
