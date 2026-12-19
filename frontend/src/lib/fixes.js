// Generates tailored, copy-paste DNS records, files and web-server header
// snippets for failed/warning/info checks from the passive security scanner.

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
 * @returns {{ title: string, tabs: { label: string, code: string }[] } | null}
 */
export function fixSnippetFor(check, { domain = "yourdomain.in", technical = null } = {}) {
  if (!check || check.status === "pass") return null;
  const host = domain || "yourdomain.in";

  if (check.id === "spf") {
    const provider = technical?.mxProvider || "";
    const inc = SPF_INCLUDES[provider];
    const value = inc ? `v=spf1 ${inc} -all` : "v=spf1 include:<your-mail-provider> -all";
    return {
      title: `DNS TXT record at @ (${host})`,
      tabs: [{ label: "DNS TXT", code: `Host: @\nType: TXT\nValue: ${value}` }],
    };
  }

  if (check.id === "dmarc") {
    const isMonitor = /p=none/i.test(technical?.dmarc || "");
    const hasRua = /rua\s*=/i.test(technical?.dmarc || "");
    const value =
      isMonitor && hasRua
        ? technical.dmarc.replace(/p\s*=\s*none/i, "p=quarantine")
        : `v=DMARC1; p=none; rua=mailto:dmarc@${host}; pct=100`;
    return {
      title: isMonitor && hasRua ? `Upgrade DNS TXT at _dmarc.${host} once reports look clean` : `DNS TXT record at _dmarc.${host}`,
      tabs: [{ label: "DNS TXT", code: `Host: _dmarc\nType: TXT\nValue: ${value}` }],
    };
  }

  if (check.id === "caa") {
    return {
      title: `DNS CAA record at @ (${host})`,
      tabs: [{ label: "DNS CAA", code: `Host: @\nType: CAA\nValue: 0 issue "letsencrypt.org"` }],
    };
  }

  if (check.id === "mta-sts") {
    return {
      title: "MTA-STS starter policy & DNS record",
      tabs: [
        {
          label: "Policy file",
          code: `# Host at https://mta-sts.${host}/.well-known/mta-sts.txt\nversion: STSv1\nmode: testing\nmx: ${technical?.mx?.[0]?.host || `mail.${host}`}\nmax_age: 86400`,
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
          code: `Contact: mailto:security@${host}\nExpires: ${expiryNextYear()}\nPreferred-Languages: en\nCanonical: https://${host}/.well-known/security.txt`,
        },
      ],
    };
  }

  if (check.id === "http-redirect") {
    return {
      title: "Redirect all plain http:// traffic to https://",
      tabs: [
        { label: "Nginx", code: `server {\n  listen 80;\n  server_name ${host} www.${host};\n  return 301 https://$host$request_uri;\n}` },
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
