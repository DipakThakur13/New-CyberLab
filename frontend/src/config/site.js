// One place for the facts that appear all over the site. Change them here.

export const SITE = {
  name: "CyberLab",
  url: "https://cyberlab.boswas.co.in",
  tagline: "Security audits and DPDP compliance for Indian small businesses",
  description:
    "CyberLab audits your website, email, network and laptops, fixes what is exposed, and gets your business ready for India's DPDP Act — in plain language, at small-business prices.",
  locale: "en_IN",

  // Public contact details, the same ones Boswas Group publishes on its own
  // website. Leave phone/whatsapp empty to hide them.
  email: "contact@boswas.co.in",
  phone: "+91 94722 03795",
  whatsapp: "",
  responseTime: "1–2 business days",

  // Use the www address: the bare boswas.co.in does not answer.
  parent: { name: "Boswas Group", url: "https://www.boswas.co.in" },
  founder: {
    name: "Dipak Kumar",
    credential: "Certified Ethical Hacker (CEH)",
    education: "B.Tech Computer Science and Engineering (Cybersecurity), Bennett University",
    page: "https://www.boswas.co.in/founder",
    linkedin: "https://www.linkedin.com/in/thakurdipak/",
  },
  social: {
    linkedin: "https://www.linkedin.com/company/boswasgroup",
    github: "https://github.com/DipakThakur13",
    x: "https://x.com/BoswasGroup",
  },
  xHandle: "@BoswasGroup",
  boswasOs: { page: "https://www.boswas.co.in/boswas-os", source: "https://github.com/DipakThakur13/Boswas-OS" },
};

// The date from which the main DPDP duties (notice, consent, security
// safeguards, breach reporting…) apply: 18 months after the Rules were
// notified on 13 November 2025. Midnight, India time.
export const DPDP_DEADLINE = "2027-05-13T00:00:00+05:30";
export const DPDP_DEADLINE_LABEL = "13 May 2027";

export const SANITY = {
  projectId: import.meta.env.VITE_SANITY_PROJECT_ID || "k6ix4pv9",
  dataset: import.meta.env.VITE_SANITY_DATASET || "production",
  apiVersion: import.meta.env.VITE_SANITY_API_VERSION || "2024-06-01",
};

/** A ready-written email, used when a form cannot be delivered. */
export function mailto(subject, body = "") {
  const params = new URLSearchParams({ subject, ...(body ? { body } : {}) });
  return `mailto:${SITE.email}?${params.toString().replace(/\+/g, "%20")}`;
}
