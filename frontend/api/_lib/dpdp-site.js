// DPDP website check: what a visitor's browser — and so anyone — can see about
// how a website handles personal data.
//
// It reads the home page and the privacy notice, then looks for the things the
// DPDP Act and Rules expect a business to tell people, plus the tools on the
// page that send visitor data elsewhere. It finds signals, not compliance: a
// machine cannot tell whether a notice is true or whether consent is real.
import { evaluateSite } from "./checks.js";
import { fetchPage } from "./probe.js";
import { sameSite } from "./registrable.js";
import { decodeEntities } from "./text.js";

const ATTR = /([a-zA-Z_:@][-a-zA-Z0-9_:.@]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function attrs(source) {
  const out = {};
  for (const m of source.matchAll(ATTR)) out[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? "");
  return out;
}

/** Cloudflare hides email addresses from scrapers as a hex string; this turns one back into the address. */
function decodeCfEmail(hex) {
  const key = parseInt(hex.slice(0, 2), 16);
  let out = "";
  for (let i = 2; i + 1 < hex.length; i += 2) out += String.fromCharCode(parseInt(hex.slice(i, i + 2), 16) ^ key);
  return /^[^\s<>]+@[^\s<>]+$/.test(out) ? out : "";
}

/** Text a person would read: no scripts, styles or tags. */
export function visibleText(html) {
  return decodeEntities(
    String(html)
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(a|span)\b[^>]{0,600}\bdata-cfemail="([0-9a-f]{6,400})"[^>]{0,600}>[\s\S]{0,200}?<\/\1>/gi, (_all, _tag, hex) => ` ${decodeCfEmail(hex)} `)
      .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]{0,4000}>/g, " "),
  )
    .replace(/\s+/g, " ")
    .trim();
}

const wordCount = (text) => (text ? text.split(/\s+/).length : 0);

/**
 * The text of a page's main content, without its menus, header, footer and sidebars,
 * so that a "DPDP" menu item or a footer link is not mistaken for part of the notice.
 * Falls back to the whole page when that leaves too little to read.
 */
export function mainText(html) {
  const source = String(html);
  const main = source.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
  const trimmed = visibleText((main ? main[1] : source).replace(/<(nav|header|footer|aside)\b[\s\S]*?<\/\1>/gi, " "));
  return wordCount(trimmed) >= 120 ? trimmed : visibleText(source);
}

export function pageTitle(html) {
  const m = String(html).match(/<title[^>]*>([\s\S]{0,300}?)<\/title>/i);
  return m ? visibleText(m[1]).slice(0, 120) : "";
}

/** Every link on the page as { href, text }. */
export function links(html) {
  const out = [];
  for (const m of String(html).matchAll(/<a\b([^>]{0,2000})>([\s\S]{0,600}?)<\/a>/gi)) {
    const href = attrs(m[1]).href;
    if (href) out.push({ href: href.trim(), text: visibleText(m[2]).slice(0, 120) });
  }
  return out;
}

const POLICY_WORDS = /privacy|data[-\s]?protection|personal[-\s]?data|गोपनीयता/i;

/** The most likely privacy-notice link, as an absolute https URL on the same site, or null. */
export function findPolicyLink(html, pageUrl) {
  const base = new URL(pageUrl);
  let best = null;
  for (const link of links(html)) {
    if (!POLICY_WORDS.test(link.href) && !POLICY_WORDS.test(link.text)) continue;
    let url;
    try {
      url = new URL(link.href, base);
    } catch {
      continue;
    }
    if (url.protocol !== "https:" || !sameSite(url.hostname, base.hostname)) continue;
    url.hash = "";
    // Prefer links that say "privacy" in the address, and shorter addresses (the policy itself, not a blog post about it).
    const score = (/privacy/i.test(url.pathname) ? 20 : 0) + (/privacy/i.test(link.text) ? 10 : 0) - url.pathname.length / 40;
    if (!best || score > best.score) best = { url: url.toString(), score };
  }
  return best ? best.url : null;
}

// ---- Third parties that receive visitor data ------------------------------------

const THIRD_PARTIES = [
  { name: "Google Analytics", kind: "analytics", tracking: true, re: /google-analytics\.com|googletagmanager\.com\/gtag\/js|\bgtag\s*\(|ga\s*\(\s*['"]create['"]/i },
  { name: "Google Tag Manager", kind: "tag manager", tracking: true, re: /googletagmanager\.com\/(gtm\.js|ns\.html)/i },
  { name: "Google Ads", kind: "advertising", tracking: true, re: /googleadservices\.com|doubleclick\.net|googlesyndication\.com/i },
  { name: "Meta Pixel", kind: "advertising", tracking: true, re: /connect\.facebook\.net|\bfbq\s*\(/i },
  { name: "LinkedIn Insight", kind: "advertising", tracking: true, re: /snap\.licdn\.com|px\.ads\.linkedin\.com/i },
  { name: "X (Twitter) Pixel", kind: "advertising", tracking: true, re: /static\.ads-twitter\.com|analytics\.twitter\.com/i },
  { name: "TikTok Pixel", kind: "advertising", tracking: true, re: /analytics\.tiktok\.com/i },
  { name: "Microsoft Clarity", kind: "session recording", tracking: true, re: /clarity\.ms\//i },
  { name: "Hotjar", kind: "session recording", tracking: true, re: /static\.hotjar\.com|hotjar\.com\/c\//i },
  { name: "Mixpanel", kind: "analytics", tracking: true, re: /cdn\.mxpnl\.com|mixpanel\.com\/lib/i },
  { name: "Segment", kind: "analytics", tracking: true, re: /cdn\.segment\.com/i },
  { name: "Amplitude", kind: "analytics", tracking: true, re: /cdn\.amplitude\.com/i },
  { name: "CleverTap", kind: "marketing", tracking: true, re: /clevertap-prod\.com|wzrkt\.com/i },
  { name: "MoEngage", kind: "marketing", tracking: true, re: /cdn\.moengage\.com/i },
  { name: "WebEngage", kind: "marketing", tracking: true, re: /webengage\.com\/js/i },
  { name: "HubSpot", kind: "marketing", tracking: true, re: /js\.hs-scripts\.com|js\.hs-analytics\.net|js\.hsforms\.net/i },
  // Cookieless, aggregate-only analytics: listed, but not counted as tracking that needs a consent prompt.
  { name: "Cloudflare Web Analytics", kind: "cookieless analytics", tracking: false, re: /static\.cloudflareinsights\.com/i },
  { name: "Plausible", kind: "cookieless analytics", tracking: false, re: /plausible\.io\/js\//i },
  { name: "Fathom", kind: "cookieless analytics", tracking: false, re: /cdn\.usefathom\.com/i },
  { name: "Simple Analytics", kind: "cookieless analytics", tracking: false, re: /simpleanalyticscdn\.com/i },
  { name: "Vercel Analytics", kind: "cookieless analytics", tracking: false, re: /\/_vercel\/insights\//i },
  { name: "OneSignal", kind: "push notifications", tracking: false, re: /cdn\.onesignal\.com/i },
  { name: "Intercom", kind: "chat", tracking: false, re: /widget\.intercom\.io|js\.intercomcdn\.com/i },
  { name: "Tawk.to", kind: "chat", tracking: false, re: /embed\.tawk\.to/i },
  { name: "Zoho SalesIQ", kind: "chat", tracking: false, re: /salesiq\.zoho(public)?\.(com|in)/i },
  { name: "Crisp", kind: "chat", tracking: false, re: /client\.crisp\.chat/i },
  { name: "Freshchat", kind: "chat", tracking: false, re: /wchat\.freshchat\.com/i },
  { name: "Razorpay", kind: "payments", tracking: false, re: /checkout\.razorpay\.com/i },
  { name: "Google reCAPTCHA", kind: "bot protection", tracking: false, re: /google\.com\/recaptcha|recaptcha\/api\.js/i },
  { name: "YouTube", kind: "embedded video", tracking: false, re: /youtube\.com\/embed\//i },
  { name: "Google Maps", kind: "embedded map", tracking: false, re: /google\.com\/maps\/embed|maps\.googleapis\.com/i },
  { name: "Google Fonts", kind: "fonts", tracking: false, re: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
];

const CONSENT_TOOL =
  /onetrust|cookielaw\.org|cookiebot|cookieyes|cookie-law-info|osano\.com|termly\.io|iubenda|complianz|cmplz|quantcast|usercentrics|didomi|trustarc|klaro|cookieconsent|cookie-consent|cookie[-_]notice|tarteaucitron|consentmanager|axeptio|borlabs/i;
const CONSENT_TEXT = /accept (all )?cookies|we use cookies|this (web)?site uses cookies|cookie (settings|preferences)|manage (your )?(cookie )?preferences|consent to (the use of )?cookies/i;

export function detectThirdParties(html) {
  return THIRD_PARTIES.filter((item) => item.re.test(html)).map(({ name, kind, tracking }) => ({ name, kind, tracking }));
}

const TRACKING_COOKIE = /^(_ga($|_)|_gid$|_gat($|_)|_gcl_|_fbp$|_fbc$|_uetsid$|_uetvid$|_clck$|_clsk$|_hj|li_fat_id$|mp_|ajs_|amplitude|_tt_|hubspotutk$|__hs)/i;

/** Cookie names only (never values) from initial Set-Cookie headers. */
export function extractCookieNames(headers) {
  const raw = [].concat(headers?.["set-cookie"] || []);
  const seen = new Set();
  const out = [];
  for (const line of raw) {
    const name = String(line || "").split("=")[0].trim();
    if (!name || name.length > 80 || seen.has(name)) continue;
    seen.add(name);
    out.push({ name, tracking: TRACKING_COOKIE.test(name) });
    if (out.length >= 20) break;
  }
  return out;
}

export function hasConsentModeDefault(html) {
  return /gtag\s*\(\s*['"]consent['"]\s*,\s*['"]default['"]/i.test(html) || /\bconsent_default\b/i.test(html);
}

/** First privacy-relevant contact email found in the notice text, or null. */
export function extractContactEmail(text) {
  const all = String(text || "").match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || [];
  if (!all.length) return null;
  const preferred = all.find((email) => /^(privacy|dpo|grievance|nodal|data|compliance|legal|security|contact|support)/i.test(email));
  return (preferred || all[0]).toLowerCase();
}

export function hasConsentPrompt(html, text) {
  return CONSENT_TOOL.test(html) || CONSENT_TEXT.test(text);
}

// ---- Forms ------------------------------------------------------------------------

const PERSONAL_FIELD = /e-?mail|phone|mobile|tel|whatsapp|name|address|pin ?code|aadhaar|aadhar|\bpan\b|dob|birth|age|gender|password/i;

export function analyzeForms(html) {
  const forms = [];
  for (const m of String(html).matchAll(/<form\b([^>]{0,2000})>([\s\S]{0,40000}?)<\/form>/gi)) {
    const formAttrs = attrs(m[1]);
    const inner = m[2];
    const fields = [...inner.matchAll(/<(input|select|textarea)\b([^>]{0,1500})>/gi)]
      .map((f) => ({ tag: f[1].toLowerCase(), ...attrs(f[2]) }))
      .filter((f) => !["hidden", "submit", "button", "reset", "image", "search"].includes((f.type || "").toLowerCase()));
    if (!fields.length) continue;
    const personal = fields.some(
      (f) => ["email", "tel", "password"].includes((f.type || "").toLowerCase()) || PERSONAL_FIELD.test(`${f.name || ""} ${f.id || ""} ${f.placeholder || ""} ${f.autocomplete || ""}`),
    );
    const text = visibleText(inner);
    forms.push({
      personal,
      password: fields.some((f) => (f.type || "").toLowerCase() === "password"),
      insecure: /^http:\/\//i.test(formAttrs.action || ""),
      // Does the form itself point to the notice or ask for agreement?
      hasNotice: /privacy|consent|i agree|terms/i.test(text) || /href\s*=\s*["'][^"']*privacy/i.test(inner),
    });
  }
  return forms;
}

// ---- The privacy notice --------------------------------------------------------------

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i;

export const NOTICE_SIGNALS = [
  {
    id: "what", law: "Section 5 · Rule 3",
    title: "Says what personal data is collected",
    test: (t) => /(we|may|might) collect|(information|data) (we|you) (collect|provide|give)|types? of (personal )?(data|information)|categories of (personal )?(data|information)|personal (data|information) (we|that we|which we)/i.test(t),
    fix: "List, item by item, the personal data you collect: names, phone numbers, addresses, payment details and so on.",
  },
  {
    id: "why", law: "Section 5 · Rule 3",
    title: "Says why it is collected",
    test: (t) =>
      /purposes?\b|how we use|we use (your|the|this|these|such|it|them)\b|use of (your )?(personal )?(data|information)|\b(and|&) why\b|why we (collect|need|ask|use|process)|\b(is|are|be) used (only |solely )?(to|for)\b/i.test(t),
    fix: "State the specific purpose for each kind of data, in plain words.",
  },
  {
    id: "withdraw", law: "Section 6(4)",
    title: "Explains how to withdraw consent",
    test: (t) => /withdraw(ing|al of)? (your |their |the )?consent|revoke (your )?consent|opt[-\s]?out|unsubscribe/i.test(t),
    fix: "Say how a person can withdraw consent. It must be as easy as giving it.",
  },
  {
    id: "rights", law: "Sections 11–13",
    title: "Explains how to see, correct or erase one’s data",
    test: (t) =>
      /rights? (to|of) (access|correct|correction|rectif|eras|delet|be forgotten)|(request|ask)( us)?( to)? (access|a copy|correct|delete|erase|update)|\b(corrected|erased|rectified)\b|\b(erasure|rectification)\b|access (to )?(your|their) (personal )?(data|information)|(delete|erase|correct|update) (your|their) (personal )?(data|information|account)|what personal data of yours we hold/i.test(t),
    fix: "Explain how someone asks to see, correct, update or erase the data you hold about them.",
  },
  {
    id: "grievance", law: "Section 13 · Rule 14",
    title: "Gives a way to complain",
    test: (t) => /grievance|complaint|redress|data protection board/i.test(t),
    fix: "Describe how to raise a grievance with you, and mention that a complaint can go to the Data Protection Board of India.",
  },
  {
    id: "contact", law: "Rule 9",
    title: "Names a contact for data questions",
    test: (t) => EMAIL.test(t) || /(data protection|grievance|privacy|nodal) officer/i.test(t),
    fix: "Publish the contact details of a person who can answer questions about how you process personal data.",
  },
  {
    id: "retention", law: "Section 8(7) · Rule 8",
    title: "Says how long data is kept",
    test: (t) =>
      /retain|retention|how long|as long as (is |it is )?(necessary|required|needed)|\b(keep|kept|hold|held|store|stored)\b[^.]{0,80}\bfor\b[^.]{0,40}\b(as long|\d+|one|two|three|five|six|seven|eight|ten|a period|years?|months?|days?)\b|\b(delete|deleted|erase|erased)\b[^.]{0,40}\b(after|once|within|when (it|they) (is|are) no longer)\b/i.test(t),
    fix: "Say how long each kind of data is kept and when it is deleted.",
  },
  {
    id: "sharing", law: "Section 8(2)",
    title: "Says who the data is shared with",
    test: (t) => /third[-\s]part(y|ies)|providers?\b|shar(e|ed|ing) (it|your|the|such|personal|data|information)|shared? (only )?with|disclos(e|ure)|processors?\b|vendors?\b/i.test(t),
    fix: "Name the kinds of vendors and partners that receive personal data, such as payment, hosting and analytics providers.",
  },
];

export function analyzeNotice(text) {
  const mentionsDpdp = /digital personal data protection|dpdp/i.test(text);
  const olderLaw = /information technology act|sensitive personal data|spdi|gdpr|general data protection regulation|ccpa/i.test(text);
  return {
    signals: NOTICE_SIGNALS.map((signal) => ({ ...signal, found: signal.test(text) })),
    mentionsDpdp,
    olderLaw,
    mentionsChildren: /child(ren)?\b|minors?\b|under (the age of )?1[368]\b|parental consent|guardian/i.test(text),
    words: wordCount(text),
  };
}

// ---- Putting it together ----------------------------------------------------------------

const check = (id, status, title, summary, law = "", fix = "") => ({ id, status, title, summary, law, fix });
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
const list = (items) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);

/** Builds the report from pages that have already been fetched. Pure: no network. */
export function buildReport({ domain, home, policy, policyUrl, policyLinked, now = Date.now() }) {
  const html = home.body || "";
  const text = visibleText(html);
  const third = detectThirdParties(html);
  const trackers = third.filter((t) => t.tracking);
  const prompt = hasConsentPrompt(html, text);
  const consentMode = hasConsentModeDefault(html);
  const cookies = extractCookieNames(home.headers);
  const trackingCookies = cookies.filter((c) => c.tracking);
  const forms = analyzeForms(html);
  const personalForms = forms.filter((f) => f.personal);
  const noticeText = policy?.body ? mainText(policy.body) : "";
  const notice = analyzeNotice(noticeText);
  const contactEmail = extractContactEmail(noticeText);
  const haveNotice = Boolean(policy?.ok && notice.words > 120);

  // 1. The notice
  const noticeChecks = [];
  if (!haveNotice) {
    const stub = Boolean(policy?.ok && policy.status === 200 && notice.words > 0);
    noticeChecks.push(
      check("notice", "fail", "Privacy notice",
        stub
          ? `We found a privacy page, but its HTML holds only ${plural(notice.words, "word")}: too little to tell people what the Act asks you to tell them.`
          : "We could not find a privacy notice on this website.",
        "Section 5 · Rule 3",
        stub
          ? "Write a full notice in clear, plain language. If the page is drawn by JavaScript, this check cannot read it and this may be a false alarm."
          : "Publish a notice in clear, plain language and link to it from every page, above all next to every form."),
    );
  } else {
    noticeChecks.push(
      policyLinked
        ? check("notice", "pass", "Privacy notice", "A privacy notice is published and linked from the home page.", "Section 5 · Rule 3")
        : check("notice", "warn", "Privacy notice", "A privacy notice exists, but we found no link to it in the home page’s HTML.", "Section 5 · Rule 3",
            "Link the notice from the footer of every page. If your footer is drawn by JavaScript this may be a false alarm."),
    );
    for (const signal of notice.signals) {
      noticeChecks.push(check(signal.id, signal.found ? "pass" : "warn", signal.title, signal.found ? "Found in the notice." : "We did not find this in the notice.", signal.law, signal.found ? "" : signal.fix));
    }
    noticeChecks.push(
      notice.mentionsDpdp
        ? check("dpdp", "pass", "Written for the DPDP Act", "The notice refers to the Digital Personal Data Protection Act.", "DPDP Act, 2023")
        : check("dpdp", "warn", "Written for the DPDP Act",
            notice.olderLaw ? "The notice refers to older or foreign laws (such as the IT Act or GDPR) but not to the DPDP Act." : "The notice does not mention the DPDP Act.",
            "DPDP Act, 2023", "Review the notice against the DPDP Act and Rules; notices written for the IT Rules, 2011 or for GDPR leave gaps."),
    );
    noticeChecks.push(
      notice.mentionsChildren
        ? check("children", "pass", "Children’s data", "The notice says something about children or minors.", "Section 9 · Rule 10")
        : check("children", "info", "Children’s data", "The notice does not mention children. That is fine only if nobody under 18 uses your service.", "Section 9 · Rule 10",
            "If under-18s can use your service, explain how you get verifiable consent from a parent or guardian."),
    );
  }

  // 2. Consent and third parties
  const consentChecks = [];
  if (trackers.length === 0) {
    const cookieless = third.filter((t) => t.kind === "cookieless analytics").map((t) => t.name);
    consentChecks.push(
      check("trackers", "pass", "Tracking tools",
        cookieless.length
          ? `No advertising or visitor-tracking tools were found in the page’s HTML. ${list(cookieless)} counts visits without cookies.`
          : "No advertising or analytics trackers were found in the page’s HTML.",
        "Sections 4–6"),
    );
  } else if (prompt) {
    const usesGoogle = trackers.some((t) => t.name === "Google Analytics" || t.name === "Google Tag Manager");
    const modeNote = usesGoogle
      ? consentMode
        ? " A Google Consent Mode default state was found in the HTML; verify analytics and ad storage start denied."
        : " No Google Consent Mode default state was found in the HTML; verify GA/GTM tags stay blocked until consent."
      : "";
    consentChecks.push(
      check("trackers", "info", "Tracking tools", `${plural(trackers.length, "tracking tool")} found (${list(trackers.map((t) => t.name))}). A consent prompt is present; make sure these tools stay switched off until the visitor agrees.${modeNote}`, "Sections 4–6",
        "In your consent tool, set analytics and advertising tags to load only after consent. Many sites show the banner but load the tags anyway."),
    );
  } else {
    consentChecks.push(
      check("trackers", "fail", "Tracking tools", `${plural(trackers.length, "tracking tool")} ${trackers.length === 1 ? "loads" : "load"} as soon as the page opens (${list(trackers.map((t) => t.name))}), and we saw no consent prompt.`, "Sections 4–6",
        "Ask before you track: add a consent prompt and load analytics and advertising tools only after the visitor agrees."),
    );
  }
  if (trackingCookies.length > 0) {
    consentChecks.push(
      check(
        "preconsent-cookies",
        prompt ? "warn" : "fail",
        "Tracking cookies set on first load",
        `${plural(trackingCookies.length, "tracking cookie")} (${list(trackingCookies.map((c) => c.name))}) ${trackingCookies.length === 1 ? "was" : "were"} set before any consent interaction.`,
        "Sections 4–6",
        "Do not set analytics or advertising cookies until the visitor actively agrees.",
      ),
    );
  }
  if (third.length && haveNotice) {
    const lower = noticeText.toLowerCase();
    const named = third.some((t) => lower.includes(t.name.toLowerCase()));
    const generic = /cookies?|analytics|advertis/i.test(noticeText);
    consentChecks.push(
      named || generic
        ? check("named", "pass", "Third parties are disclosed", "The notice mentions cookies, analytics or the third-party tools on the page.", "Section 5")
        : check("named", "warn", "Third parties are disclosed", `The page uses ${list(third.slice(0, 4).map((t) => t.name))}, but the notice does not mention cookies, analytics or these providers.`, "Section 5",
            "Name the third-party tools that receive visitor data and say what each is for."),
    );
  }
  if (personalForms.length === 0) {
    consentChecks.push(check("forms", "info", "Forms that collect personal data", "No such forms were found in the page’s HTML. Forms drawn by JavaScript, or on other pages, are not visible to this check.", "Sections 5–6"));
  } else {
    const without = personalForms.filter((f) => !f.hasNotice).length;
    consentChecks.push(
      without === 0
        ? check("forms", "pass", "Forms that collect personal data", `${plural(personalForms.length, "form")} found, each with a consent line or a link to the notice.`, "Sections 5–6")
        : check("forms", "warn", "Forms that collect personal data", `${without} of ${plural(personalForms.length, "form")} on the home page ${without === 1 ? "has" : "have"} no consent line or link to the notice.`, "Sections 5–6",
            "Next to every form, say what the details are for and link to the notice. Do not pre-tick consent boxes."),
    );
    if (personalForms.some((f) => f.insecure)) {
      consentChecks.push(check("form-https", "fail", "Forms are sent securely", "A form on this page submits to an http:// address, so what people type travels unencrypted.", "Section 8(5)", "Change the form’s action to an https:// address."));
    }
  }

  // 3. Security safeguards visible from outside (a short extract of the full security check)
  const KEEP = new Set(["https", "cert-expiry", "hsts", "cookies", "version-disclosure"]);
  const safeguardChecks = evaluateSite(home, null, now)
    .filter((c) => KEEP.has(c.id))
    .map((c) => check(c.id, c.status, c.title, c.summary, "Section 8(5) · Rule 6", c.fix));

  const groups = [
    { id: "notice", title: "Privacy notice", checks: noticeChecks },
    { id: "consent", title: "Consent and third parties", checks: consentChecks },
    { id: "safeguards", title: "Security safeguards", checks: safeguardChecks },
  ];

  const counted = groups.flatMap((g) => g.checks).filter((c) => c.status !== "info");
  const inPlace = counted.filter((c) => c.status === "pass").length;
  const share = counted.length ? inPlace / counted.length : 0;
  const level = !haveNotice ? "gaps" : share >= 0.85 ? "good" : share >= 0.55 ? "partial" : "gaps";

  const order = { fail: 0, warn: 1, info: 2, pass: 3 };
  for (const group of groups) group.checks.sort((a, b) => order[a.status] - order[b.status]);

  return {
    found: true,
    domain,
    url: home.url,
    title: pageTitle(html),
    checkedAt: new Date(now).toISOString(),
    summary: { inPlace, total: counted.length, level },
    notice: { found: haveNotice, url: haveNotice ? policyUrl : null, linkedFromHome: Boolean(policyLinked), words: notice.words, contactEmail: haveNotice ? contactEmail : null },
    thirdParties: third,
    cookies,
    consentMode,
    groups,
    partial: Boolean(home.truncated) || text.length < 400,
  };
}

/**
 * Fetches the home page and the privacy notice of `domain` (already validated)
 * and returns the report. At most four requests, all plain GETs.
 */
export async function runDpdpScan(domain, { fetch: fetchOne = fetchPage, now = Date.now(), budgetMs = 22_000 } = {}) {
  // One time budget for the whole scan, so a slow site cannot hold the function open past its limit.
  const deadline = Date.now() + budgetMs;
  const fetch = (url) => {
    const left = deadline - Date.now();
    if (left < 1500) return Promise.resolve({ ok: false, error: "ETIMEDOUT", url });
    let timer;
    const late = new Promise((resolve) => {
      timer = setTimeout(() => resolve({ ok: false, error: "ETIMEDOUT", url }), left);
    });
    return Promise.race([fetchOne(url, { timeoutMs: Math.min(7000, left - 1000) }), late]).finally(() => clearTimeout(timer));
  };

  let home = await fetch(`https://${domain}/`);
  if ((!home.ok || home.status !== 200) && !domain.startsWith("www.")) {
    const www = await fetch(`https://www.${domain}/`);
    if (www.ok && www.status === 200) home = www;
  }
  if (!home.ok) return { found: false, reason: home.certProblem ? "certificate" : home.blocked ? "blocked" : "unreachable" };
  if (home.status !== 200 || !home.body) return { found: false, reason: "no-page", status: home.status };

  let policyUrl = findPolicyLink(home.body, home.url);
  const policyLinked = Boolean(policyUrl);
  let policy = policyUrl ? await fetch(policyUrl) : null;
  if (!policy || !policy.ok || policy.status !== 200) {
    // Many sites draw their footer with JavaScript, so try the usual address before concluding there is no notice.
    const base = new URL(home.url);
    for (const path of ["/privacy-policy", "/privacy"]) {
      const guess = `${base.origin}${path}`;
      if (guess === policyUrl) continue;
      const attempt = await fetch(guess);
      if (attempt.ok && attempt.status === 200 && /privacy/i.test(attempt.body || "")) {
        policy = attempt;
        policyUrl = attempt.url || guess;
        break;
      }
    }
  }
  return buildReport({ domain, home, policy, policyUrl, policyLinked, now });
}
