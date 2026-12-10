// Accepts what people actually type ("https://www.Example.in/contact") and
// returns a bare, validated hostname — or null if it is not a public domain.

const BLOCKED_SUFFIXES = [
  "localhost", "local", "localdomain", "internal", "intranet", "lan", "home", "corp", "private",
  "test", "example", "invalid", "onion", "arpa", "home.arpa",
];
const LABEL = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export function normalizeDomain(input) {
  if (typeof input !== "string") return null;
  let value = input.trim().toLowerCase();
  if (!value || value.length > 300) return null;
  // People paste email addresses too: keep the part after "@".
  if (/^[^\s@/:]+@[^\s@/:]+$/.test(value)) value = value.split("@")[1];
  if (!/^[a-z][a-z0-9+.-]*:\/\//.test(value)) value = `https://${value}`;

  let url;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password || url.port) return null;

  const host = url.hostname.replace(/\.$/, "");
  if (host.length < 4 || host.length > 253) return null;
  if (host.includes(":") || host.startsWith("[")) return null; // IPv6 literal

  const labels = host.split(".");
  if (labels.length < 2 || !labels.every((l) => LABEL.test(l))) return null;

  const tld = labels[labels.length - 1];
  if (/^[0-9]+$/.test(tld) || tld.length < 2) return null; // "10.0.0.1" and friends
  if (BLOCKED_SUFFIXES.some((s) => host === s || host.endsWith(`.${s}`))) return null;
  return host;
}
