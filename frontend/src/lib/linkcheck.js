// Reads a link the way a careful person would: which site does it really go
// to, and does anything about it look like the tricks fraudsters use?
// Everything here runs in the browser. The link is never opened or sent anywhere.
import { registrableDomain } from "../../api/_lib/registrable.js";

const SHORTENERS = new Set([
  "bit.ly", "bitly.com", "tinyurl.com", "t.co", "goo.gl", "is.gd", "v.gd", "cutt.ly", "rb.gy", "ow.ly", "buff.ly", "shorturl.at",
  "tiny.cc", "rebrand.ly", "t.ly", "s.id", "lnkd.in", "x.co", "short.io", "surl.li", "shorturl.asia", "qrco.de", "urlz.fr", "tny.im",
]);

// Endings that are cheap or free to register and show up far more often in fraud than in ordinary business.
const RISKY_TLDS = new Set([
  "zip", "mov", "xyz", "top", "click", "link", "work", "gq", "tk", "ml", "cf", "ga", "icu", "cam", "rest", "buzz", "cyou", "quest",
  "monster", "loan", "win", "bid", "sbs", "cfd", "lol", "vip", "shop", "online", "site", "store", "live", "info", "club", "fun", "pw", "cc",
]);

const RISKY_FILES = /\.(apk|exe|scr|msi|bat|cmd|com|pif|vbs|jar|ps1|dmg|iso|img|lnk|hta)(\?|#|$)/i;
const BAIT = /\b(login|log-in|signin|sign-in|verify|verification|secure|security|update|upgrade|confirm|kyc|ekyc|account|wallet|reward|rewards|gift|free|bonus|prize|winner|refund|cashback|suspend|suspended|blocked|unlock|otp|claim|offer|lottery|recharge|pan|aadhaar|challan|electricity|bill)\b/i;

// Names fraudsters borrow most often in India, with the sites that really belong to them.
const BRANDS = [
  { name: "State Bank of India", words: ["sbi", "onlinesbi", "yonosbi", "sbicard"], domains: ["sbi.co.in", "onlinesbi.sbi", "sbi.bank.in", "sbicard.com", "onlinesbi.com"] },
  { name: "HDFC Bank", words: ["hdfc", "hdfcbank"], domains: ["hdfcbank.com", "hdfc.bank.in", "hdfc.com"] },
  { name: "ICICI Bank", words: ["icici", "icicibank"], domains: ["icicibank.com", "icici.bank.in"] },
  { name: "Axis Bank", words: ["axisbank"], domains: ["axisbank.com", "axis.bank.in"] },
  { name: "Kotak Mahindra Bank", words: ["kotak"], domains: ["kotak.com", "kotak.bank.in"] },
  { name: "Punjab National Bank", words: ["pnb", "pnbindia"], domains: ["pnbindia.in", "pnb.bank.in"] },
  { name: "Paytm", words: ["paytm"], domains: ["paytm.com", "paytmbank.com", "paytm.in"] },
  { name: "PhonePe", words: ["phonepe"], domains: ["phonepe.com"] },
  { name: "Google", words: ["google", "gmail", "gpay", "googlepay"], domains: ["google.com", "google.co.in", "gmail.com", "youtube.com", "goo.gl", "withgoogle.com", "g.co"] },
  { name: "Microsoft", words: ["microsoft", "outlook", "office365", "onedrive"], domains: ["microsoft.com", "live.com", "outlook.com", "office.com", "microsoftonline.com", "onedrive.com", "sharepoint.com"] },
  { name: "Apple", words: ["apple", "icloud", "appleid"], domains: ["apple.com", "icloud.com"] },
  { name: "WhatsApp", words: ["whatsapp"], domains: ["whatsapp.com", "wa.me", "whatsapp.net"] },
  { name: "Facebook or Instagram", words: ["facebook", "instagram"], domains: ["facebook.com", "instagram.com", "fb.com", "meta.com", "fb.me"] },
  { name: "Amazon", words: ["amazon", "amazonpay"], domains: ["amazon.in", "amazon.com", "amzn.in", "amzn.to", "amazonpay.in", "aws.amazon.com"] },
  { name: "Flipkart", words: ["flipkart"], domains: ["flipkart.com", "fkrt.it"] },
  { name: "IRCTC", words: ["irctc"], domains: ["irctc.co.in", "irctc.com"] },
  { name: "the Income Tax Department", words: ["incometax", "incometaxindia", "efiling"], domains: ["incometax.gov.in", "incometaxindia.gov.in"] },
  { name: "UIDAI (Aadhaar)", words: ["uidai", "aadhaar", "aadhar"], domains: ["uidai.gov.in"] },
  { name: "DigiLocker", words: ["digilocker"], domains: ["digilocker.gov.in"] },
  { name: "India Post", words: ["indiapost"], domains: ["indiapost.gov.in"] },
  { name: "Parivahan (traffic challan)", words: ["parivahan", "echallan"], domains: ["parivahan.gov.in"] },
  { name: "EPFO", words: ["epfo", "epfindia"], domains: ["epfindia.gov.in"] },
  { name: "LIC", words: ["licindia"], domains: ["licindia.in"] },
  { name: "Netflix", words: ["netflix"], domains: ["netflix.com"] },
  { name: "PayPal", words: ["paypal"], domains: ["paypal.com", "paypal.me"] },
  { name: "Blue Dart", words: ["bluedart"], domains: ["bluedart.com"] },
  { name: "Delhivery", words: ["delhivery"], domains: ["delhivery.com"] },
  { name: "DHL", words: ["dhl"], domains: ["dhl.com", "dhl.co.in"] },
  { name: "FedEx", words: ["fedex"], domains: ["fedex.com"] },
];

/** "rnicros0ft" → "microsoft": undo the letter swaps used to fake a name. */
function unmask(text) {
  return text.replace(/rn/g, "m").replace(/vv/g, "w").replace(/0/g, "o").replace(/[1!|]/g, "l").replace(/3/g, "e").replace(/5|\$/g, "s").replace(/@/g, "a").replace(/7/g, "t");
}

function brandFor(hostname, site) {
  const tokens = hostname.split(/[^a-z0-9]+/).filter(Boolean);
  const plain = new Set([...tokens, ...tokens.map(unmask)]);
  const squashed = unmask(hostname.replace(/[^a-z0-9]/g, ""));
  for (const brand of BRANDS) {
    if (brand.domains.some((d) => site === d || site.endsWith(`.${d}`) || hostname === d || hostname.endsWith(`.${d}`))) continue;
    // Short names must match a whole word ("sbi"), longer ones may be buried in the address ("secure-hdfcbank-kyc").
    const hit = brand.words.some((word) => plain.has(word) || (word.length >= 5 && squashed.includes(word)));
    if (hit) return brand;
  }
  return null;
}

export const SCAM_EXAMPLES = [
  { label: "Fake SBI KYC link", url: "https://sbi.co.in.secure-kyc-update.xyz/login" },
  { label: "Fake courier .apk", url: "https://courier-track.in/app/BlueDart.apk" },
  { label: "Fake e-challan", url: "http://parivahan-echallan-pay.click/verify?bill=901" },
];

export function whatsappExplanation(result) {
  if (!result) return "";
  const heading =
    result.verdict === "danger"
      ? "⚠️ Be careful — do NOT open this link."
      : result.verdict === "caution"
        ? "⚠️ Treat this link with caution."
        : "ℹ️ No obvious trick found in the address, but verify before clicking.";
  const where = result.site ? `Real website: ${result.site}` : "";
  const reasons = result.findings.filter((f) => f.level !== "ok").slice(0, 2).map((f) => `• ${f.title}`);
  return [heading, where, ...reasons, "Always open the official app or type the website yourself."].filter(Boolean).join("\n");
}

const finding = (level, title, text) => ({ level, title, text });

/**
 * @returns null if the text is not a link at all, otherwise
 *          { url, hostname, site, verdict: "danger" | "caution" | "clear", findings: [...] }
 */
export function analyzeLink(input) {
  let raw = String(input || "").trim().replace(/^<|>$/g, "");
  if (!raw || /\s/.test(raw)) return null;
  const hadScheme = /^[a-z][a-z0-9+.-]*:/i.test(raw);
  if (!hadScheme) raw = `https://${raw}`;

  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const findings = [];

  if (!["http:", "https:"].includes(url.protocol)) {
    findings.push(finding("danger", "This is not a web link", `It starts with “${url.protocol}”, which can run code or open files on your device instead of showing a page. Do not open it.`));
    return { url: raw, hostname: "", site: "", verdict: "danger", findings };
  }

  const hostname = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!hostname.includes(".") && !/^\[.*\]$/.test(hostname)) return null;
  const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(hostname) || hostname.startsWith("[");
  const site = isIp ? hostname : registrableDomain(hostname);
  const tld = hostname.split(".").pop();
  const extra = isIp ? [] : hostname.slice(0, hostname.length - site.length).split(".").filter(Boolean);

  if (url.username || url.password) {
    findings.push(finding("danger", "The address hides its real destination", `Everything before the “@” is decoration. The link actually goes to ${hostname}. This trick has no honest use in a message.`));
  }
  if (isIp) {
    findings.push(finding("danger", "It points to a bare number, not a named website", "Real businesses use a name. A numeric address usually means a throwaway server."));
  }
  const rawHost = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").split(/[/?#]/)[0].split("@").pop();
  if (/[\u0080-\uffff]/.test(rawHost) || hostname.split(".").some((label) => label.startsWith("xn--"))) {
    findings.push(finding("danger", "The name uses look-alike characters", "The address contains letters from another alphabet that can look identical to English ones (for example a Cyrillic “а”). Treat it as fake unless you expected a non-English address."));
  }

  const brand = isIp ? null : brandFor(hostname, site);
  if (brand) {
    findings.push(finding("danger", `It uses the name of ${brand.name}, but it is not their website`, `The real site is ${brand.domains[0]}. This link goes to ${site}, which anyone could have registered.`));
  }
  if (!isIp && extra.some((label) => ["com", "co", "in", "net", "org", "gov", "bank"].includes(label))) {
    findings.push(finding("danger", "A familiar-looking name is tucked in front of the real one", `Only the end of the address counts. This link goes to ${site}; “${extra.join(".")}” in front of it is there to mislead.`));
  }
  if (RISKY_FILES.test(url.pathname)) {
    findings.push(finding("danger", "It downloads a program, not a page", "The link ends in an installable file. Apps and “update” files sent by link are the most common way phones and computers are taken over. Install only from the Play Store, App Store or the maker’s own site."));
  }

  if (SHORTENERS.has(site) || SHORTENERS.has(hostname)) {
    findings.push(finding("warn", "It is a shortened link", "The real destination is hidden until you open it. Ask the sender for the full link, or go to the organisation’s website yourself."));
  }
  if (url.protocol === "http:") {
    findings.push(finding("warn", "The connection is not encrypted", "The link uses http:// rather than https://. Never type a password, OTP or card number on such a page."));
  }
  if (!isIp && RISKY_TLDS.has(tld) && !brand) {
    findings.push(finding("warn", `It ends in “.${tld}”`, "This ending is cheap to register and is used in fraud far more often than in ordinary business. That alone proves nothing, but be careful."));
  }
  if (url.port && !["80", "443"].includes(url.port)) {
    findings.push(finding("warn", "It uses an unusual port", `The “:${url.port}” after the name is rare on genuine public websites.`));
  }
  if (!isIp && (extra.length >= 3 || hostname.length > 45 || (hostname.match(/-/g) || []).length >= 3)) {
    findings.push(finding("warn", "The address is unusually long or hyphenated", "Long strings of words and hyphens are a common way to make a fake address look official."));
  }
  if (BAIT.test(hostname.replace(/[.-]/g, " ")) && !site.endsWith(".gov.in") && !site.endsWith(".bank.in")) {
    findings.push(finding("warn", "The name is built from urgent words", "Words like “verify”, “KYC”, “reward” or “refund” in the address itself are typical of scam links. Genuine organisations put these on pages inside their normal website."));
  }
  const forwarded = [...url.searchParams.values()].find((value) => /^https?:\/\//i.test(value));
  if (forwarded) {
    let target = "";
    try {
      target = registrableDomain(new URL(forwarded).hostname);
    } catch {
      /* not a usable address */
    }
    if (target && target !== site) findings.push(finding("warn", "It forwards you somewhere else", `The link passes through ${site} and then sends you on to ${target}.`));
  }

  if (!isIp && site.endsWith(".gov.in")) {
    findings.push(finding("ok", "It is on a .gov.in address", "These are issued only to Indian government bodies. Still check that the page asks for nothing it should not."));
  }
  if (!isIp && site.endsWith(".bank.in")) {
    findings.push(finding("ok", "It is on a .bank.in address", "This ending is reserved for banks regulated by the Reserve Bank of India."));
  }

  const dangers = findings.filter((f) => f.level === "danger").length;
  const warns = findings.filter((f) => f.level === "warn").length;
  const verdict = dangers ? "danger" : warns ? "caution" : "clear";
  const subdomain = extra.length ? extra.join(".") : "";
  const path = (url.pathname === "/" ? "" : url.pathname) + url.search;
  const anatomy = { scheme: `${url.protocol}//`, subdomain, site, path: path.slice(0, 120) };
  return { url: url.toString(), hostname, site, verdict, findings, https: url.protocol === "https:", anatomy };
}
