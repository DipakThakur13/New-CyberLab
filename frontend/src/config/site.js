// One place for the facts that appear all over the site. Change them here.

export const SITE = {
  name: "CyberLab",
  url: "https://cyberlab.boswas.co.in",
  tagline: "Security audits and DPDP compliance for Indian small businesses",
  description:
    "CyberLab audits your website, email, network and laptops, fixes what is exposed, and gets your business ready for India's DPDP Act — in plain language, at small-business prices.",
  locale: "en_IN",

  // Public contact details. Leave phone/whatsapp empty to hide them.
  email: "cyberlab.boswas@gmail.com",
  phone: "",
  whatsapp: "",
  responseTime: "one working day",

  parent: { name: "Boswas Group", url: "https://boswas.co.in" },
  founder: { name: "Dipak Kumar", linkedin: "https://www.linkedin.com/in/thakurdipak/" },
  social: {
    linkedin: "https://www.linkedin.com/company/boswas-group",
    github: "https://github.com/DipakThakur13",
    x: "https://x.com/DipakThakur_13",
  },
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
