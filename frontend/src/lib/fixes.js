// Generates tailored, copy-paste DNS records, files and web-server header
// snippets for failed/warning/info checks from the passive security scanner.
//
// A snippet is something people paste into live DNS, so three rules hold here:
// build on the record that already exists instead of replacing it, never suggest
// a weaker setting than the one in place, and return nothing when the right
// answer needs a person's judgement.
import { registrableDomain } from "../../api/_lib/registrable.js";

const SPF_INCLUDES = {
  google: "include:_spf.google.com",
  microsoft: "include:spf.protection.outlook.com",
  zoho: "include:zoho.in",
};

const HEADER_VALUES = {
  hsts: ["Strict-Transport-Security", "max-age=31536000; includeSubDomains"],
  csp: ["Content-Security-Policy-Report-Only", "default-src 'self'; img-src 'self' data: https:; frame-ancestors 'none'; object-src 'none'"],
  clickjacking: ["X-Frame-Options", "DENY"],
  nosniff: ["X-Content-Type-Options", "nosniff"],
  "referrer-policy": ["Referrer-Policy", "strict-origin-when-cross-origin"],
  "permissions-policy": ["Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()"],
  coop: ["Cross-Origin-Opener-Policy", "same-origin"],
};

// The name a certificate authority is known by in CAA records, matched on the issuer named in the certificate.
const CAA_FOR_ISSUER = [
  [/let'?s encrypt|isrg/i, "letsencrypt.org"],
  [/google trust services/i, "pki.goog"],
  [/digicert|geotrust|rapidssl|thawte/i, "digicert.com"],
  [/sectigo|comodo|zerossl/i, "sectigo.com"],
  [/globalsign/i, "globalsign.com"],
  [/amazon/i, "amazon.com"],
  [/go ?daddy/i, "godaddy.com"],
  [/entrust/i, "entrust.net"],
  [/ssl\.com|ssl corp/i, "ssl.com"],
  [/buypass/i, "buypass.com"],
];
// The authorities Vercel lists in its own CAA records (read from its DNS on 29 December 2026).
const VERCEL_AUTHORITIES = ["letsencrypt.org", "pki.goog", "sectigo.com", "globalsign.com"];

// Records longer than this were cut short by the API, so they cannot be rebuilt safely.
const MAX_RECORD = 512;

const txtTab = (host, value) => [{ label: "DNS TXT", code: `Host: ${host}\nType: TXT\nValue: ${value}` }];

function spfSnippet(technical, host) {
  const records = technical?.spfRecords?.length ? technical.spfRecords : technical?.spf ? [technical.spf] : [];
  if (records.some((record) => record.length >= MAX_RECORD)) return null;
  const others =
    "List every service that sends email in your name before you publish this: newsletters, invoices, website forms, your CRM. Mail from a service you leave out will start to fail.";

  if (records.length === 0) {
    if (technical && Array.isArray(technical.mx) && technical.mx.length === 0) {
      return {
        title: `DNS TXT record at @ (${host})`,
        tabs: txtTab("@", "v=spf1 -all"),
        note: "This domain has no mail servers. If nothing sends email in its name either, this record tells receivers to refuse all mail that claims to come from it. If any service does send as this domain, list it before “-all”.",
      };
    }
    const include = SPF_INCLUDES[technical?.mxProvider || ""] || "include:<your-mail-provider>";
    return {
      title: `DNS TXT record at @ (${host})`,
      tabs: txtTab("@", `v=spf1 ${include} ~all`),
      note: `${others} When DMARC reports show all your genuine mail passing, you can tighten “~all” to “-all”.`,
    };
  }

  if (records.length > 1) {
    // Keep every sender from every record; never end up looser than the strictest record allowed.
    const senders = [];
    let strict = true;
    for (const record of records) {
      for (const token of record.trim().split(/\s+/).slice(1)) {
        const lower = token.toLowerCase();
        if (/^[+\-~?]?all$/.test(lower)) {
          if (lower !== "-all") strict = false;
        } else if (!senders.some((seen) => seen.toLowerCase() === lower)) senders.push(token);
      }
    }
    return {
      title: `One record to replace your ${records.length} SPF records at @ (${host})`,
      tabs: txtTab("@", ["v=spf1", ...senders, strict ? "-all" : "~all"].join(" ")),
      note: "Every sender from your existing records is kept. Delete the old records when you add this one, and remove any sender you no longer use: SPF allows at most 10 lookups.",
    };
  }

  const tokens = records[0].trim().split(/\s+/);
  const lower = tokens.map((token) => token.toLowerCase());
  // Too many lookups, or the old "ptr" mechanism: which senders to drop is a decision, not a paste.
  if ((technical?.spfLookups || 0) > 8 || lower.some((token) => /^[+\-~?]?ptr([:/]|$)/.test(token))) return null;
  const allAt = lower.findIndex((token) => /^[+\-~?]?all$/.test(token));
  if (allAt >= 0 && /^\+?all$/.test(lower[allAt])) {
    tokens[allAt] = "-all";
    return {
      title: `Corrected DNS TXT record at @ (${host})`,
      tabs: txtTab("@", tokens.join(" ")),
      note: "Only the ending changes. “+all” lets anyone send as you; “-all” refuses senders you have not listed. Your existing senders are kept.",
    };
  }
  if (allAt < 0 && !lower.some((token) => token.startsWith("redirect="))) {
    return {
      title: `Corrected DNS TXT record at @ (${host})`,
      tabs: txtTab("@", [...tokens, "~all"].join(" ")),
      note: "Your existing senders are kept. The added ending tells receivers how to treat everyone else.",
    };
  }
  return null;
}

function dmarcSnippet(technical, host) {
  const record = (technical?.dmarc || "").trim();
  if (!record) {
    return {
      title: `DNS TXT record at _dmarc.${host}`,
      tabs: txtTab("_dmarc", `v=DMARC1; p=none; rua=mailto:dmarc@${host}`),
      note: "This starts in monitoring mode: nothing is blocked yet, and daily reports go to the address after rua=. Use a mailbox someone reads. After a few weeks of clean reports, change p=none to p=quarantine.",
    };
  }
  if (record.length >= MAX_RECORD) return null;
  const tag = (name) => record.match(new RegExp(`(?:^|;)\\s*${name}\\s*=\\s*([^;]*)`, "i"))?.[1]?.trim().toLowerCase();
  const withTag = (name, value) => record.replace(new RegExp(`((?:^|;)\\s*${name}\\s*=\\s*)[^;]*`, "i"), `$1${value}`);
  const policy = tag("p");
  if (!policy) return null;
  // Each step only tightens the record that is already published; none of them loosens it.
  if (policy === "none") {
    if (!tag("rua")) {
      return {
        title: `Add a reporting address at _dmarc.${host}`,
        tabs: txtTab("_dmarc", `${record.replace(/[;\s]+$/, "")}; rua=mailto:dmarc@${host}`),
        note: "Your policy stays as it is. The added rua= address starts the daily reports you need before you can tighten it. Use a mailbox someone reads.",
      };
    }
    return {
      title: `Next step for _dmarc.${host}, once reports look clean`,
      tabs: txtTab("_dmarc", withTag("p", "quarantine")),
      note: "Only p= changes. Make this change after your reports show that all your genuine mail passes; otherwise real mail may land in spam.",
    };
  }
  if (Number(tag("pct") ?? 100) < 100) {
    return {
      title: `Next step for _dmarc.${host}, once reports look clean`,
      tabs: txtTab("_dmarc", withTag("pct", "100")),
      note: "Only pct= changes. Your existing policy is kept and applied to all mail instead of a share of it.",
    };
  }
  if (tag("sp") === "none") {
    return {
      title: `Cover subdomains at _dmarc.${host}`,
      tabs: txtTab("_dmarc", withTag("sp", "quarantine")),
      note: "Only sp= changes. First confirm that no subdomain sends genuine mail that would fail.",
    };
  }
  return null;
}

function caaSnippet(technical, host) {
  const issuer = technical?.certIssuer || "";
  const onVercel = /vercel/i.test(technical?.headers?.server || "");
  const authorities = new Set();
  const known = CAA_FOR_ISSUER.find(([pattern]) => pattern.test(issuer))?.[1];
  if (known) authorities.add(known);
  if (onVercel) for (const name of VERCEL_AUTHORITIES) authorities.add(name);
  const caution =
    "A CAA record blocks every authority it does not list. Check your hosting provider’s documentation for the authorities it uses before you publish: if one is missing, certificate renewals fail and visitors see a security warning.";
  const title = `DNS CAA record at @ (${host})`;
  if (authorities.size === 0) {
    return {
      title,
      tabs: [{ label: "DNS CAA", code: `Host: @\nType: CAA\nValue: 0 issue "<your-certificate-authority>"` }],
      note: `We could not tell which authority issues your certificates, so fill in its name yourself. ${caution}`,
    };
  }
  return {
    title,
    tabs: [{ label: "DNS CAA", code: [...authorities].map((name) => `Host: @\nType: CAA\nValue: 0 issue "${name}"`).join("\n\n") }],
    note: `${onVercel ? "These are the authorities Vercel uses" : `Your current certificate comes from ${issuer}`}. ${caution}`,
  };
}

function headerTabs(name, value) {
  return [
    {
      label: "Vercel",
      code: `{\n  "key": "${name}",\n  "value": "${value}"\n}`,
    },
    {
      label: "Nginx",
      code: `add_header ${name} "${value}" always;`,
    },
    {
      label: "Apache",
      code: `Header always set ${name} "${value}"`,
    },
    {
      label: "Cloudflare",
      code: `Rules → Transform Rules → Modify Response Header\nHeader name: ${name}\nValue: ${value}`,
    },
  ];
}

function expiryNextYear() {
  const date = new Date();
  date.setUTCFullYear(date.getUTCFullYear() + 1);
  return date.toISOString().replace(/\.\d{3}Z$/, ".000Z");
}

/**
 * @returns {{ title: string, tabs: { label: string, code: string }[], note?: string } | null}
 */
export function fixSnippetFor(check, { domain = "yourdomain.in", technical = null } = {}) {
  if (!check || check.status === "pass") return null;
  const host = domain || "yourdomain.in";
  // Email records live on the domain the mail uses, which is not always the name that was typed.
  const mailHost = technical?.emailDomain || host;
  const site = registrableDomain(host) || host;
  const needsFix = check.status === "fail" || check.status === "warn";

  if (check.id === "spf") return needsFix ? spfSnippet(technical, mailHost) : null;
  if (check.id === "dmarc") return needsFix ? dmarcSnippet(technical, technical?.dmarcHost || mailHost) : null;
  if (check.id === "caa") return caaSnippet(technical, site);

  if (check.id === "mta-sts") {
    return {
      title: "MTA-STS starter policy & DNS record",
      tabs: [
        {
          label: "Policy file",
          code: `# Host at https://mta-sts.${mailHost}/.well-known/mta-sts.txt\nversion: STSv1\nmode: testing\nmx: ${technical?.mx?.[0]?.host || `mail.${mailHost}`}\nmax_age: 86400`,
        },
        {
          label: "DNS TXT",
          code: `Host: _mta-sts\nType: TXT\nValue: v=STSv1; id=${new Date().toISOString().slice(0, 10).replace(/-/g, "")}`,
        },
      ],
    };
  }

  if (check.id === "security-txt") {
    return {
      title: `Host at https://${host}/.well-known/security.txt`,
      tabs: [
        {
          label: "security.txt",
          code: `Contact: mailto:security@${mailHost}\nExpires: ${expiryNextYear()}\nPreferred-Languages: en\nCanonical: https://${host}/.well-known/security.txt`,
        },
      ],
    };
  }

  if (check.id === "http-redirect") {
    return {
      title: "Redirect all plain http:// traffic to https://",
      tabs: [
        { label: "Nginx", code: `server {\n  listen 80;\n  server_name ${site} www.${site};\n  return 301 https://$host$request_uri;\n}` },
        { label: "Apache", code: `RewriteEngine On\nRewriteCond %{HTTPS} !=on\nRewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]` },
        { label: "Cloudflare", code: "SSL/TLS → Edge Certificates → Always Use HTTPS: On" },
      ],
    };
  }

  const pair = HEADER_VALUES[check.id];
  if (pair) {
    return {
      title: `Response header: ${pair[0]}`,
      tabs: headerTabs(pair[0], pair[1]),
    };
  }

  return null;
}
