// Every page, loaded on demand so a visitor only downloads the page they open.
//
// Pages are prerendered to HTML at build time. For the browser to attach to
// that HTML without a flash, the page being opened must already be loaded when
// React starts — so the entry script awaits preloadPage() for the current
// address first. Any other page loads when it is navigated to.
import { lazy } from "react";
import { matchPath } from "react-router";

const loaders = {
  Home: () => import("./Home.jsx"),
  Services: () => import("./Services.jsx"),
  Dpdp: () => import("./Dpdp.jsx"),
  Pricing: () => import("./Pricing.jsx"),
  News: () => import("./News.jsx"),
  Articles: () => import("./Articles.jsx"),
  Category: () => import("./Category.jsx"),
  Post: () => import("./Post.jsx"),
  Guard: () => import("./Guard.jsx"),
  Partners: () => import("./Partners.jsx"),
  About: () => import("./About.jsx"),
  Contact: () => import("./Contact.jsx"),
  Privacy: () => import("./Legal.jsx").then((m) => ({ default: m.Privacy })),
  Terms: () => import("./Legal.jsx").then((m) => ({ default: m.Terms })),
  Disclosure: () => import("./Legal.jsx").then((m) => ({ default: m.Disclosure })),
  Tools: () => import("./tools/Tools.jsx"),
  CombinedCheck: () => import("./tools/CombinedCheck.jsx"),
  SecurityCheck: () => import("./tools/SecurityCheck.jsx"),
  DpdpWebsiteCheck: () => import("./tools/DpdpWebsiteCheck.jsx"),
  ReadinessCheck: () => import("./tools/ReadinessCheck.jsx"),
  PrivacyNotice: () => import("./tools/PrivacyNotice.jsx"),
  BreachResponse: () => import("./tools/BreachResponse.jsx"),
  VendorClauses: () => import("./tools/VendorClauses.jsx"),
  LinkCheck: () => import("./tools/LinkCheck.jsx"),
  PasswordStrength: () => import("./tools/PasswordStrength.jsx"),
  NotFound: () => import("./NotFound.jsx"),
};

/** Address → page. `source` is the file, used at build time to hint the browser which script to fetch early. */
export const ROUTES = [
  { path: "/", page: "Home", source: "src/pages/Home.jsx" },
  { path: "/services", page: "Services", source: "src/pages/Services.jsx" },
  { path: "/dpdp", page: "Dpdp", source: "src/pages/Dpdp.jsx" },
  { path: "/pricing", page: "Pricing", source: "src/pages/Pricing.jsx" },
  { path: "/news", page: "News", source: "src/pages/News.jsx" },
  { path: "/articles", page: "Articles", source: "src/pages/Articles.jsx" },
  { path: "/category/:slug", page: "Category", source: "src/pages/Category.jsx" },
  { path: "/post/:slug", page: "Post", source: "src/pages/Post.jsx" },
  { path: "/guard", page: "Guard", source: "src/pages/Guard.jsx" },
  { path: "/partners", page: "Partners", source: "src/pages/Partners.jsx" },
  { path: "/about", page: "About", source: "src/pages/About.jsx" },
  { path: "/contact", page: "Contact", source: "src/pages/Contact.jsx" },
  { path: "/privacy", page: "Privacy", source: "src/pages/Legal.jsx" },
  { path: "/terms", page: "Terms", source: "src/pages/Legal.jsx" },
  { path: "/responsible-disclosure", page: "Disclosure", source: "src/pages/Legal.jsx" },
  { path: "/tools", page: "Tools", source: "src/pages/tools/Tools.jsx" },
  { path: "/tools/combined-check", page: "CombinedCheck", source: "src/pages/tools/CombinedCheck.jsx" },
  { path: "/tools/security-check", page: "SecurityCheck", source: "src/pages/tools/SecurityCheck.jsx" },
  { path: "/tools/dpdp-website-check", page: "DpdpWebsiteCheck", source: "src/pages/tools/DpdpWebsiteCheck.jsx" },
  { path: "/tools/dpdp-readiness", page: "ReadinessCheck", source: "src/pages/tools/ReadinessCheck.jsx" },
  { path: "/tools/privacy-notice", page: "PrivacyNotice", source: "src/pages/tools/PrivacyNotice.jsx" },
  { path: "/tools/breach-response", page: "BreachResponse", source: "src/pages/tools/BreachResponse.jsx" },
  { path: "/tools/vendor-clauses", page: "VendorClauses", source: "src/pages/tools/VendorClauses.jsx" },
  { path: "/tools/link-check", page: "LinkCheck", source: "src/pages/tools/LinkCheck.jsx" },
  { path: "/tools/password-strength", page: "PasswordStrength", source: "src/pages/tools/PasswordStrength.jsx" },
];

/** Old addresses that moved. Mirrored as permanent redirects in vercel.json. */
export const MOVED = [
  { from: "/free-check", to: "/tools/security-check" },
  { from: "/dpdp/readiness-check", to: "/tools/dpdp-readiness" },
  { from: "/categories", to: "/articles" },
  { from: "/offers", to: "/pricing" },
];

const ready = {};
const lazies = {};

export function routeFor(pathname) {
  return ROUTES.find((route) => matchPath({ path: route.path, end: true }, pathname)) || { path: "*", page: "NotFound", source: "src/pages/NotFound.jsx" };
}

export async function preloadPage(name) {
  ready[name] ??= (await loaders[name]()).default;
}

export function preloadAll() {
  return Promise.all(Object.keys(loaders).map(preloadPage));
}

/** The page component: the real one if it is already loaded, otherwise a lazy stand-in. */
export function getPage(name) {
  return ready[name] || (lazies[name] ??= lazy(loaders[name]));
}
