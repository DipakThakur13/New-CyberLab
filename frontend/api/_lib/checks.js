// The free instant check: what an outsider can see about a domain without
// touching anything private. It reads public DNS records and the headers the
// website sends to every visitor, then explains each finding in plain words.
import { Resolver } from "node:dns/promises";
import { fetchPage, probeSite } from "./probe.js";
import { registrableDomain } from "./registrable.js";

const MISSING = new Set(["ENODATA", "ENOTFOUND", "ENONAME", "NXDOMAIN"]);

/** Resolves to [] when the record simply does not exist, null when DNS itself failed. */
async function lookup(fn) {
  try {
    return await fn();
  } catch (err) {
    return MISSING.has(err.code) ? [] : null;
  }
}

function createDns() {
  const resolver = new Resolver({ timeout: 2500, tries: 2 });
  return {
    a: (name) => lookup(() => resolver.resolve4(name)),
    aaaa: (name) => lookup(() => resolver.resolve6(name)),
    mx: (name) => lookup(() => resolver.resolveMx(name)),
    txt: async (name) => {
      const records = await lookup(() => resolver.resolveTxt(name));
      return records && records.map((chunks) => chunks.join(""));
    },
    caa: (name) => lookup(() => resolver.resolveCaa(name)),
  };
}

// Selectors used by the mail services small businesses most often rely on.
const DKIM_SELECTORS = ["google", "selector1", "selector2", "default", "k1", "s1", "s2", "zoho", "zmail", "mail", "dkim", "mxvault"];

const check = (id, group, status, title, summary, why, fix = "") => ({ id, group, status, title, summary, why, fix });
const header = (headers, name) => {
  const value = headers?.[name];
  return Array.isArray(value) ? value.join(", ") : value || "";
};

// ---- Email ------------------------------------------------------------------

const isSpf = (record) => /^v=spf1(\s|$)/i.test(String(record).trim());
const isDmarc = (record) => /^v=dmarc1(\s*;|\s|$)/i.test(String(record).trim());

export function countSpfLookups(record) {
  const tokens = String(record || "").trim().split(/\s+/).slice(1);
  let count = 0;
  for (const raw of tokens) {
    const token = raw.replace(/^[+\-~?]/, "").toLowerCase();
    if (/^(include:|exists:|redirect=|ptr(:|$)|mx([:/]|$)|a([:/]|$))/.test(token)) count += 1;
  }
  return count;
}

export function evaluateSpf(txtRecords) {
  const why = "SPF tells other mail servers which machines may send email for your domain. Without it, fraudsters can send convincing mail that appears to come from you.";
  if (txtRecords === null) return check("spf", "email", "info", "SPF record", "We could not read your DNS records just now.", why);
  const spf = txtRecords.filter(isSpf);
  if (spf.length === 0) {
    return check("spf", "email", "fail", "SPF record", "No SPF record found.", why, "Add a TXT record listing your real mail providers, ending in “-all”.");
  }
  if (spf.length > 1) {
    return check("spf", "email", "fail", "SPF record", `Found ${spf.length} SPF records. Mail servers treat that as an error and ignore all of them.`, why, "Merge them into a single SPF record.");
  }
  const record = spf[0].toLowerCase();
  const lookups = countSpfLookups(spf[0]);
  if (/(^|\s)[+\-~?]?ptr([:/\s]|$)/.test(record)) {
    return check("spf", "email", "warn", "SPF record", "Your SPF record uses the deprecated “ptr” mechanism, which is slow and unreliable.", why, "Replace “ptr” with explicit “include:”, “a” or “ip4:” mechanisms.");
  }
  if (lookups > 10) {
    return check("spf", "email", "fail", "SPF record", `Your SPF record needs ${lookups} DNS lookups, exceeding the RFC 7208 limit of 10. Receivers may treat SPF as broken.`, why, "Flatten unused “include:” mechanisms or use a subdomain for marketing mail so lookups stay at 10 or fewer.");
  }
  if (/(^|\s)\+?all(\s|$)/.test(record)) {
    return check("spf", "email", "fail", "SPF record", "Your SPF record ends in “+all”, which allows anyone on the internet to send as you.", why, "Change “+all” to “-all”.");
  }
  if (lookups >= 9) {
    return check("spf", "email", "warn", "SPF record", `SPF is valid but uses ${lookups} of 10 allowed DNS lookups. Adding one more mail tool could break it.`, why, "Remove unused “include:” entries before adding another mail sender.");
  }
  if (/(^|\s)-all(\s|$)/.test(record)) return check("spf", "email", "pass", "SPF record", "SPF is set and rejects senders you have not listed.", why);
  if (/(^|\s)~all(\s|$)/.test(record)) {
    return check("spf", "email", "pass", "SPF record", "SPF is set in “soft fail” mode. This is fine as long as DMARC is enforced.", why);
  }
  if (/(^|\s)redirect=/.test(record)) return check("spf", "email", "pass", "SPF record", "SPF is set and delegated to your mail provider.", why);
  return check("spf", "email", "warn", "SPF record", "SPF exists but does not say what to do with unlisted senders.", why, "End the record with “-all”.");
}

/**
 * @param txtRecords  TXT records found at _dmarc.<host>
 * @param host        the domain those records belong to (used in the wording)
 * @param inheritedBy a subdomain that sends mail but has no DMARC record of its own, so <host>'s
 *                    record applies to it: its "sp=" tag if there is one, otherwise "p="
 * @param subdomain   the subdomain the visitor typed, when the email checks were run for <host> instead
 */
export function evaluateDmarc(txtRecords, { host = "", inheritedBy = "", subdomain = "" } = {}) {
  const why = "DMARC tells Gmail, Outlook and others to block email that fakes your domain, and sends you reports when someone tries. It is the main defence against invoice and payment fraud sent in your name.";
  if (txtRecords === null) return check("dmarc", "email", "info", "DMARC policy", "We could not read your DNS records just now.", why);
  const dmarc = txtRecords.filter(isDmarc);
  const at = host ? `_dmarc.${host}` : "_dmarc.yourdomain";
  if (dmarc.length === 0) {
    return check("dmarc", "email", "fail", "DMARC policy", "No DMARC record found. Faked emails from your domain are likely to be delivered.", why, `Publish a DMARC record at ${at}, start with p=none and a rua= reporting address, then move to quarantine or reject.`);
  }
  const record = dmarc[0].toLowerCase();
  const tag = (name) => record.match(new RegExp(`(?:^|;)\\s*${name}\\s*=\\s*(none|quarantine|reject)`))?.[1];
  const p = tag("p");
  const sp = tag("sp");
  // A subdomain without its own record follows the organisation's "sp=" tag, or "p=" when there is none.
  const policy = inheritedBy ? sp || p : p;
  const policyTag = inheritedBy && sp ? "sp" : "p";
  const lead = inheritedBy ? `${inheritedBy} has no DMARC record of its own, so the one for ${host} applies. ` : "";
  const pct = Number(record.match(/(?:^|;)\s*pct\s*=\s*(\d{1,3})/)?.[1] ?? 100);
  const rua = dmarc[0].match(/(?:^|;)\s*rua\s*=\s*([^;]+)/i)?.[1]?.trim() || "";
  if (policy === "none" || !policy) {
    return check(
      "dmarc",
      "email",
      "warn",
      "DMARC policy",
      lead +
        (rua
          ? `DMARC is in monitoring mode (${policyTag}=none) and reports to ${rua}. Faked emails are still delivered.`
          : `DMARC is in monitoring mode (${policyTag}=none) with no reporting address (rua=), so you receive no reports and faked emails are still delivered.`),
      why,
      rua
        ? `Once your genuine mail passes, move to ${policyTag}=quarantine and then ${policyTag}=reject.`
        : "Add rua=mailto:dmarc@yourdomain so you receive reports, then move to p=quarantine and p=reject.",
    );
  }
  if (pct < 100) {
    return check("dmarc", "email", "warn", "DMARC policy", `${lead}DMARC is set to “${policy}” but only for ${pct}% of mail.`, why, "Raise pct to 100 once reports look clean.");
  }
  if (subdomain && sp === "none") {
    return check("dmarc", "email", "warn", "DMARC policy", `DMARC is enforced for ${host || "the main domain"} (p=${policy}), but the record also says sp=none, which switches it off for subdomains. Mail faked from ${subdomain} is still delivered.`, why,
      "Remove sp=none, or change it to sp=quarantine, once you have confirmed that no subdomain sends genuine mail that would fail.");
  }
  return check(
    "dmarc",
    "email",
    "pass",
    "DMARC policy",
    lead +
      (rua
        ? `DMARC is enforced (${policyTag}=${policy}) with reporting enabled.`
        : `DMARC is enforced (${policyTag}=${policy}). Adding a rua= address is optional, and lets you monitor spoofing attempts.`),
    why,
  );
}

/** `found` is the selector that answered, "" if none of the common ones did, null if DNS failed. */
export function evaluateDkim(found) {
  const why = "DKIM signs your outgoing mail so that receivers can prove it was not altered or forged. DMARC relies on it.";
  if (found) return check("dkim", "email", "pass", "DKIM signing", `A DKIM key is published (selector “${found}”).`, why);
  return check("dkim", "email", "info", "DKIM signing", "We tried the selectors used by common mail services and found no key. Your provider may use a different one; we verify this during an audit.", why,
    "In your mail provider’s admin panel, switch on DKIM and publish the DNS record it gives you.");
}

function evaluateMtaSts(txt, hasMail) {
  const why = "MTA-STS tells other mail servers to deliver to you only over an encrypted connection, so mail cannot be intercepted on the way.";
  if (!hasMail || txt === null) return null;
  return txt.some((r) => /^v=STSv1/i.test(r.trim()))
    ? check("mta-sts", "email", "pass", "Encrypted mail delivery (MTA-STS)", "MTA-STS is published.", why)
    : check("mta-sts", "email", "info", "Encrypted mail delivery (MTA-STS)", "MTA-STS is not set up. It is optional, and a sensible next step once SPF, DKIM and DMARC are in place.", why,
        "Publish an MTA-STS policy and the _mta-sts DNS record; Google Workspace and Microsoft 365 both document how.");
}

/** `setOn` is the parent domain the record was found on, when the name checked has none of its own. */
function evaluateCaa(caa, setOn = "") {
  const why = "A CAA record names the certificate authorities allowed to issue certificates for your domain, which makes a fraudulent certificate harder to obtain.";
  if (caa === null) return null;
  return caa.length
    ? check("caa", "website", "pass", "Certificate authority restriction (CAA)", setOn ? `A CAA record on ${setOn} limits who may issue certificates for this name too.` : "A CAA record limits who may issue certificates for this domain.", why)
    : check("caa", "website", "info", "Certificate authority restriction (CAA)", "No CAA record. Any certificate authority may issue a certificate for this domain.", why,
        "Add a CAA record naming every authority your hosting provider uses. Leaving one out will block certificate renewals.");
}

function evaluateSecurityTxt(result) {
  const why = "security.txt tells researchers who find a problem on your site how to report it to you, instead of to nobody.";
  if (!result || !result.ok) return null;
  return result.status === 200 && /^contact:/im.test(result.body || "")
    ? check("security-txt", "website", "pass", "Security contact (security.txt)", "A security.txt file with a contact is published.", why)
    : check("security-txt", "website", "info", "Security contact (security.txt)", "No security.txt file. People who find a weakness have no stated way to tell you.", why,
        "Publish /.well-known/security.txt with a Contact line.");
}

function evaluateMx(mx) {
  const why = "MX records say where email for your domain is delivered.";
  if (mx === null) return check("mx", "email", "info", "Mail servers", "We could not read your DNS records just now.", why);
  const real = mx.filter((m) => m.exchange && m.exchange !== ".");
  if (real.length === 0) {
    return check("mx", "email", "info", "Mail servers", "This domain does not receive email. SPF and DMARC still matter, because fraudsters can send mail in its name.", why);
  }
  const host = real.sort((a, b) => a.priority - b.priority)[0].exchange.toLowerCase();
  const provider = /google|googlemail/.test(host) ? "Google Workspace" : /outlook|protection\.outlook/.test(host) ? "Microsoft 365" : /zoho/.test(host) ? "Zoho Mail" : null;
  return check("mx", "email", "pass", "Mail servers", provider ? `Email is handled by ${provider}.` : `Email is delivered to ${host}.`, why);
}

// ---- Website ----------------------------------------------------------------

export function evaluateSite(https, plain, now) {
  const out = [];
  const whyHttps = "HTTPS encrypts everything between your visitors and your site: passwords, forms, payment details. Browsers mark sites without it as “Not secure”.";

  if (!https.ok) {
    if (https.certProblem) {
      out.push(check("https", "website", "fail", "HTTPS certificate", "Your site answers on HTTPS but its certificate is expired, self-signed or issued for a different name. Visitors see a full-page browser warning.", whyHttps, "Renew or reissue the certificate and switch on auto-renewal."));
    } else {
      out.push(check("https", "website", "fail", "HTTPS", "We could not open a secure (HTTPS) connection to this domain.", whyHttps, "Install a TLS certificate (free from Let’s Encrypt) and serve the site over HTTPS."));
    }
    return out;
  }

  out.push(check("https", "website", "pass", "HTTPS", "Your site is served over an encrypted HTTPS connection with a valid certificate.", whyHttps));

  const protocol = https.cert?.protocol || "";
  if (/^TLSv1(\.1)?$/.test(protocol)) {
    out.push(check("tls-version", "website", "warn", "Encryption version", `Your server negotiated ${protocol}, which is obsolete and has known weaknesses.`, "Old TLS versions can be broken by a determined attacker and are rejected by current browsers.", "Disable TLS 1.0 and 1.1; allow only TLS 1.2 and 1.3."));
  } else if (protocol) {
    out.push(check("tls-version", "website", "pass", "Encryption version", `Connections use ${protocol.replace("TLSv", "TLS ")}.`, "Modern TLS versions keep the connection private against current attacks."));
  }

  if (https.cert?.validTo) {
    const days = Math.floor((Date.parse(https.cert.validTo) - now) / 86_400_000);
    const why = "When a certificate expires, every visitor gets a browser warning and most will leave.";
    if (days < 15) out.push(check("cert-expiry", "website", "warn", "Certificate expiry", `Your certificate expires in ${Math.max(days, 0)} day(s).`, why, "Renew it now and enable automatic renewal."));
    else out.push(check("cert-expiry", "website", "pass", "Certificate expiry", `Certificate is valid for another ${days} days.`, why));
  }

  const whyRedirect = "If the plain http:// address still works, visitors who type your name without https can be intercepted on public Wi-Fi.";
  if (plain) {
    if (plain.ok && plain.status >= 300 && plain.status < 400 && /^https:\/\//i.test(plain.location || "")) {
      out.push(check("http-redirect", "website", "pass", "HTTP to HTTPS redirect", "The http:// address forwards visitors to the secure site.", whyRedirect));
    } else if (plain.ok && plain.status >= 300 && plain.status < 400) {
      out.push(check("http-redirect", "website", "fail", "HTTP to HTTPS redirect", `The http:// address redirects to ${plain.location || "a non-HTTPS address"} instead of directly to HTTPS.`, whyRedirect, "Change the redirect target to a permanent (301) redirect straight to https://."));
    } else if (plain.ok && plain.status < 400) {
      out.push(check("http-redirect", "website", "fail", "HTTP to HTTPS redirect", "Your site also answers on plain http:// without forwarding to HTTPS.", whyRedirect, "Add a permanent (301) redirect from http:// to https://."));
    } else if (!plain.ok && !plain.blocked) {
      out.push(check("http-redirect", "website", "pass", "HTTP to HTTPS redirect", "The plain http:// address is closed, so visitors can only use the secure site.", whyRedirect));
    }
  }

  const h = https.headers || {};
  const hsts = header(h, "strict-transport-security");
  const whyHsts = "HSTS makes browsers refuse to load your site over an insecure connection, even if someone tries to downgrade it.";
  const maxAge = Number(hsts.match(/max-age\s*=\s*"?(\d+)/i)?.[1] ?? 0);
  if (!hsts) out.push(check("hsts", "website", "warn", "HSTS header", "The Strict-Transport-Security header is missing.", whyHsts, "Send “Strict-Transport-Security: max-age=31536000; includeSubDomains”."));
  else if (maxAge < 15_552_000) out.push(check("hsts", "website", "warn", "HSTS header", "HSTS is on, but only for a short period.", whyHsts, "Raise max-age to at least 6 months (15552000)."));
  else if (!/includeSubDomains/i.test(hsts)) out.push(check("hsts", "website", "pass", "HSTS header", "HSTS is on. Adding includeSubDomains protects subdomains too.", whyHsts));
  else out.push(check("hsts", "website", "pass", "HSTS header", "HSTS is on. Browsers will always use the secure connection.", whyHsts));

  const csp = header(h, "content-security-policy");
  out.push(
    csp
      ? check("csp", "website", "pass", "Content Security Policy", "A Content Security Policy is in place.", "A CSP limits which scripts may run on your pages, which blunts card-skimming and script-injection attacks.")
      : check("csp", "website", "warn", "Content Security Policy", "No Content Security Policy header.", "A CSP limits which scripts may run on your pages, which blunts card-skimming and script-injection attacks.", "Add a Content-Security-Policy header; start in report-only mode."),
  );

  const xfo = header(h, "x-frame-options");
  const framed = /frame-ancestors/i.test(csp) || /^(deny|sameorigin)/i.test(xfo.trim());
  out.push(
    framed
      ? check("clickjacking", "website", "pass", "Clickjacking protection", "Other websites cannot load your pages inside a hidden frame.", "Without this, an attacker can overlay your site invisibly and trick visitors into clicking buttons on it.")
      : check("clickjacking", "website", "warn", "Clickjacking protection", "Your pages can be embedded inside other websites.", "Without this, an attacker can overlay your site invisibly and trick visitors into clicking buttons on it.", "Send “X-Frame-Options: DENY” or a CSP with “frame-ancestors 'none'”."),
  );

  const nosniff = /nosniff/i.test(header(h, "x-content-type-options"));
  out.push(
    nosniff
      ? check("nosniff", "website", "pass", "Content-type sniffing", "Browsers are told not to guess file types.", "Stops a browser from treating an uploaded file as a script.")
      : check("nosniff", "website", "warn", "Content-type sniffing", "The X-Content-Type-Options header is missing.", "Stops a browser from treating an uploaded file as a script.", "Send “X-Content-Type-Options: nosniff”."),
  );

  const refPolicy = header(h, "referrer-policy").trim();
  const whyRef = "Referrer-Policy limits how much of the current page address is shared with other sites when a visitor clicks a link.";
  if (/unsafe-url/i.test(refPolicy)) {
    out.push(check("referrer-policy", "website", "warn", "Referrer policy", "Referrer-Policy is set to “unsafe-url”, which leaks full page URLs (including query strings) to other sites.", whyRef, "Send “Referrer-Policy: strict-origin-when-cross-origin”."));
  } else if (refPolicy) {
    out.push(check("referrer-policy", "website", "pass", "Referrer policy", `Referrer-Policy is set (${refPolicy.slice(0, 60)}).`, whyRef));
  } else {
    out.push(check("referrer-policy", "website", "info", "Referrer policy", "No Referrer-Policy header. Browsers use their own default.", whyRef, "Send “Referrer-Policy: strict-origin-when-cross-origin”."));
  }

  const permPolicy = header(h, "permissions-policy").trim();
  const whyPerm = "Permissions-Policy blocks browser features your site does not need, such as the camera, microphone or location.";
  out.push(
    permPolicy
      ? check("permissions-policy", "website", "pass", "Permissions policy", "A Permissions-Policy header restricts unused browser features.", whyPerm)
      : check("permissions-policy", "website", "info", "Permissions policy", "No Permissions-Policy header. Restricting camera, microphone and location is a good hardening step.", whyPerm, "Send “Permissions-Policy: camera=(), microphone=(), geolocation=()”."),
  );

  const coop = header(h, "cross-origin-opener-policy").trim();
  const whyCoop = "Cross-Origin-Opener-Policy isolates your tab from other sites that open it, reducing cross-window attacks.";
  out.push(
    /^same-origin/i.test(coop)
      ? check("coop", "website", "pass", "Cross-Origin-Opener-Policy", `Cross-Origin-Opener-Policy is set (${coop.slice(0, 40)}).`, whyCoop)
      : check("coop", "website", "info", "Cross-Origin-Opener-Policy", "No Cross-Origin-Opener-Policy header. Optional hardening for modern web apps.", whyCoop, "Send “Cross-Origin-Opener-Policy: same-origin”."),
  );

  const disclosed = [header(h, "server"), header(h, "x-powered-by"), header(h, "x-aspnet-version")].filter((v) => /\d+\.\d+/.test(v));
  if (disclosed.length) {
    out.push(check("version-disclosure", "website", "warn", "Software versions on show", `Your server announces its software version (${disclosed[0].slice(0, 60)}).`, "Attackers search for exact version numbers to find sites with known, unpatched holes.", "Hide version details in your web server settings and keep the software updated."));
  }

  const cookies = [].concat(h["set-cookie"] || []);
  const weak = cookies.filter((c) => !/;\s*secure/i.test(c) || !/;\s*httponly/i.test(c));
  if (cookies.length && weak.length) {
    out.push(check("cookies", "website", "warn", "Cookie protection", `${weak.length} of ${cookies.length} cookie(s) set on the front page lack the Secure or HttpOnly flag.`, "Unprotected session cookies can be stolen by a malicious script or on an insecure network, letting someone log in as your user.", "Set Secure, HttpOnly and SameSite on every session cookie."));
  }
  return out;
}

// ---- Scoring ----------------------------------------------------------------

// Points lost for a failed check. A site with no working HTTPS cannot score well whatever else is right.
const FAIL_WEIGHTS = { https: 45, spf: 20, dmarc: 20, "http-redirect": 15 };

export function score(checks) {
  let total = 100;
  for (const c of checks) {
    if (c.status === "fail") total -= FAIL_WEIGHTS[c.id] ?? 12;
    else if (c.status === "warn") total -= 6;
  }
  total = Math.max(0, Math.min(100, total));
  const grade = total >= 90 ? "A" : total >= 75 ? "B" : total >= 60 ? "C" : total >= 40 ? "D" : "F";
  return { score: total, grade };
}

const realMx = (mx) => (mx || []).filter((m) => m.exchange && m.exchange !== ".");
const some = (records) => (records?.length || 0) > 0;

/**
 * @param {string} domain  already validated by normalizeDomain()
 * @returns report object, or { found: false } when the domain does not exist
 *
 * Email belongs to the organisation's domain, not to every name under it. When someone
 * types "www.example.in" or "shop.example.in" and that name has no mail records of its
 * own, the email checks are run for "example.in": that is where the SPF and DMARC records
 * live, and DMARC's policy covers the subdomains as well. A subdomain that does send or
 * receive mail is checked in its own right, falling back to the organisation's DMARC record.
 */
export async function runChecks(domain, { dns = createDns(), probe = probeSite, fetch = fetchPage, now = Date.now() } = {}) {
  const org = registrableDomain(domain);
  const isSub = Boolean(org) && org !== domain;
  const skip = Promise.resolve([]);

  const [a, aaaa, mx, txt, dmarcTxt, wwwA, ownCaa, orgA, orgMx, orgTxt, orgDmarcTxt, orgCaa] = await Promise.all([
    dns.a(domain), dns.aaaa(domain), dns.mx(domain), dns.txt(domain), dns.txt(`_dmarc.${domain}`), dns.a(`www.${domain}`), dns.caa(domain),
    ...(isSub ? [dns.a(org), dns.mx(org), dns.txt(org), dns.txt(`_dmarc.${org}`), dns.caa(org)] : [skip, skip, skip, skip, skip]),
  ]);

  const hasAddress = (a?.length || 0) + (aaaa?.length || 0) > 0;
  const hasWww = (wwwA?.length || 0) > 0;
  const dnsDown = a === null && mx === null && txt === null;
  if (dnsDown && !hasWww && !hasAddress) return { found: false, reason: "dns_unavailable" };
  if (!hasAddress && !hasWww && !(mx?.length > 0) && !(txt?.length > 0)) return { found: false };

  // Which name does the email belong to?
  const ownMail = realMx(mx).length > 0 || (txt || []).some(isSpf) || (dmarcTxt || []).some(isDmarc);
  const orgExists = isSub && (some(orgA) || some(orgMx) || some(orgTxt) || some(orgDmarcTxt));
  const viaOrg = isSub && !ownMail && orgExists;
  const emailDomain = viaOrg ? org : domain;
  const mailMx = viaOrg ? orgMx : mx;
  const mailTxt = viaOrg ? orgTxt : txt;
  // A subdomain that handles mail but has no DMARC record of its own is covered by the organisation's.
  const inherits = isSub && !viaOrg && dmarcTxt !== null && !dmarcTxt.some(isDmarc) && (orgDmarcTxt || []).some(isDmarc);
  const mailDmarc = viaOrg || inherits ? orgDmarcTxt : dmarcTxt;
  const dmarcHost = viaOrg || inherits ? org : domain;

  const [stsTxt, dkimAnswers] = await Promise.all([
    dns.txt(`_mta-sts.${emailDomain}`),
    Promise.all(DKIM_SELECTORS.map((selector) => dns.txt(`${selector}._domainkey.${emailDomain}`))),
  ]);
  const dkimIndex = dkimAnswers.findIndex((records) =>
    records?.some((r) => !/(?:^|;)\s*p\s*=\s*(?:;|$)/i.test(r) && /v=DKIM1|k=rsa|p=[A-Za-z0-9+/]{20,}/i.test(r)),
  );
  const dkimFound = dkimIndex >= 0 ? DKIM_SELECTORS[dkimIndex] : dkimAnswers.every((r) => r === null) ? null : "";
  const hasMail = realMx(mailMx).length > 0;

  const checks = [
    evaluateMx(mailMx),
    evaluateSpf(mailTxt),
    evaluateDmarc(mailDmarc, { host: dmarcHost, inheritedBy: inherits ? domain : "", subdomain: viaOrg ? domain : "" }),
    evaluateDkim(dkimFound),
    evaluateMtaSts(stsTxt, hasMail),
  ].filter(Boolean);

  // A name without its own CAA record is covered by the nearest parent that has one.
  const caaFromOrg = isSub && ownCaa !== null && ownCaa.length === 0 && some(orgCaa);
  const caa = caaFromOrg ? orgCaa : ownCaa;

  const siteHost = hasAddress ? domain : hasWww ? `www.${domain}` : null;
  let httpsRes = null;
  if (siteHost) {
    const [https, plain, securityTxt] = await Promise.all([
      probe(siteHost, { scheme: "https" }),
      probe(siteHost, { scheme: "http", timeoutMs: 4000 }),
      fetch(`https://${siteHost}/.well-known/security.txt`, { maxBytes: 20_000, timeoutMs: 4000, maxRedirects: 1 }),
    ]);
    httpsRes = https;
    checks.push(...evaluateSite(https, plain, now));
    if (https.ok) checks.push(...[evaluateSecurityTxt(securityTxt), evaluateCaa(caa, caaFromOrg ? org : "")].filter(Boolean));
  } else {
    checks.push(check("https", "website", "info", "Website", "No website was found on this domain, so only the email checks apply.", "A domain used only for email still needs SPF and DMARC."));
  }

  const order = { fail: 0, warn: 1, info: 2, pass: 3 };
  checks.sort((x, y) => (x.group === y.group ? order[x.status] - order[y.status] : x.group === "website" ? -1 : 1));

  const counts = { pass: 0, warn: 0, fail: 0, info: 0 };
  for (const c of checks) counts[c.status] += 1;

  const sortedMx = realMx(mailMx).sort((x, y) => x.priority - y.priority);
  const topMx = sortedMx[0]?.exchange?.toLowerCase() || "";
  const mxProvider = /google|googlemail/.test(topMx) ? "google" : /outlook|protection\.outlook/.test(topMx) ? "microsoft" : /zoho/.test(topMx) ? "zoho" : topMx ? "other" : "";
  const spfRecords = (mailTxt || []).filter(isSpf).map((r) => r.trim());
  const dmarcRecord = (mailDmarc || []).find(isDmarc) || "";
  const hh = httpsRes?.headers || {};
  const clip = (val, max = 120) => String(val || "").slice(0, max);

  const technical = {
    emailDomain,
    dmarcHost,
    mx: sortedMx.slice(0, 5).map((m) => ({ host: m.exchange, priority: m.priority })),
    mxProvider,
    spf: clip(spfRecords[0], 512),
    spfRecords: spfRecords.slice(0, 4).map((r) => clip(r, 512)),
    spfLookups: spfRecords[0] ? countSpfLookups(spfRecords[0]) : 0,
    dmarc: clip(dmarcRecord.trim(), 512),
    dkimSelector: dkimFound || "",
    caa: (caa || []).slice(0, 5).map((r) => clip(r.issue || r.issuewild || r.iodef || "", 80)).filter(Boolean),
    tls: httpsRes?.cert?.protocol || "",
    certIssuer: clip(httpsRes?.cert?.issuer || "", 80),
    certValidTo: httpsRes?.cert?.validTo || "",
    headers: {
      "strict-transport-security": clip(header(hh, "strict-transport-security"), 120),
      "content-security-policy": clip(header(hh, "content-security-policy"), 200),
      "x-frame-options": clip(header(hh, "x-frame-options"), 60),
      "x-content-type-options": clip(header(hh, "x-content-type-options"), 40),
      "referrer-policy": clip(header(hh, "referrer-policy"), 60),
      "permissions-policy": clip(header(hh, "permissions-policy"), 120),
      "cross-origin-opener-policy": clip(header(hh, "cross-origin-opener-policy"), 60),
      server: clip(header(hh, "server"), 80),
    },
  };

  return { found: true, domain, emailDomain, checkedAt: new Date(now).toISOString(), ...score(checks), counts, checks, technical };
}
