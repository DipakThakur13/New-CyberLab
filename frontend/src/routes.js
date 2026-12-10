// Pages that exist at build time. Used for prerendering and the sitemap.
export const STATIC_ROUTES = [
  { path: "/", priority: 1.0, changefreq: "weekly" },
  { path: "/services", priority: 0.9, changefreq: "monthly" },
  { path: "/dpdp", priority: 0.9, changefreq: "monthly" },
  { path: "/dpdp/readiness-check", priority: 0.7, changefreq: "monthly" },
  { path: "/pricing", priority: 0.9, changefreq: "weekly" },
  { path: "/free-check", priority: 0.8, changefreq: "monthly" },
  { path: "/news", priority: 0.8, changefreq: "hourly" },
  { path: "/articles", priority: 0.7, changefreq: "weekly" },
  { path: "/guard", priority: 0.7, changefreq: "monthly" },
  { path: "/partners", priority: 0.6, changefreq: "monthly" },
  { path: "/about", priority: 0.6, changefreq: "monthly" },
  { path: "/contact", priority: 0.7, changefreq: "monthly" },
  { path: "/privacy", priority: 0.3, changefreq: "yearly" },
  { path: "/terms", priority: 0.3, changefreq: "yearly" },
  { path: "/responsible-disclosure", priority: 0.3, changefreq: "yearly" },
];
