const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const dateLong = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });
const dateShort = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

export const formatINR = (amount) => inr.format(amount);

export function formatDate(value, style = "long") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return (style === "short" ? dateShort : dateLong).format(date);
}

/** "3 hours ago". `now` is passed in so server and browser renders agree. */
export function timeAgo(value, now) {
  const then = Date.parse(value);
  if (Number.isNaN(then) || !now) return "";
  const minutes = Math.max(0, Math.round((now - then) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return formatDate(value, "short");
}

export function daysUntil(target, now) {
  return Math.ceil((Date.parse(target) - now) / 86_400_000);
}

export const cx = (...parts) => parts.filter(Boolean).join(" ");

export function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Only links that cannot run script are allowed out of CMS content. */
export function safeHref(href) {
  const value = String(href || "").trim();
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(value)) return value;
  return null;
}
