// DPDP Section 8(2) & Rule 6 checklist for Data Processor (vendor) agreements.
// Generates plain-language addendum clauses and an email request for missing items.

export const VENDOR_TYPES = [
  { id: "cloud", label: "Cloud hosting or storage" },
  { id: "crm", label: "CRM, email or marketing tool" },
  { id: "payroll", label: "HR, payroll or accounting" },
  { id: "payments", label: "Payments or billing" },
  { id: "it", label: "IT vendor, agency or MSP" },
  { id: "support", label: "Chat, support or analytics" },
];

export const VENDOR_CLAUSES = [
  {
    id: "purpose",
    law: "Section 8(2)",
    title: "Acts only on your documented instructions",
    text: "The Vendor shall process personal data solely to deliver the agreed services on the Customer’s documented instructions, and shall not sell, reuse or use it for its own marketing or model training.",
  },
  {
    id: "safeguards",
    law: "Section 8(5) · Rule 6",
    title: "Maintains reasonable security safeguards",
    text: "The Vendor shall implement reasonable technical and organisational safeguards including encryption in transit and at rest, individual logins with multi-factor authentication, role-based access control and regular patching.",
  },
  {
    id: "logs",
    law: "Rule 6",
    title: "Retains access logs for at least one year",
    text: "The Vendor shall maintain access and security logs for systems holding the Customer’s personal data for at least twelve (12) months to support incident investigation and auditing.",
  },
  {
    id: "breach",
    law: "Section 8(6) · Rule 7",
    title: "Notifies you of any breach quickly",
    text: "The Vendor shall notify the Customer in writing without undue delay — and within 24 hours of becoming aware — of any actual or suspected personal data breach affecting Customer data, together with known facts, scope and mitigation steps.",
  },
  {
    id: "confidentiality",
    law: "Rule 6",
    title: "Binds staff to confidentiality",
    text: "The Vendor shall ensure that only authorised personnel with a need to know can access Customer personal data, and that all such personnel are bound by written confidentiality obligations.",
  },
  {
    id: "subprocessors",
    law: "Section 8(2)",
    title: "Discloses sub-processors and flows down duties",
    text: "The Vendor shall maintain an up-to-date list of sub-processors handling Customer personal data, inform the Customer before adding new ones, and bind each sub-processor to data-protection obligations no less strict than this addendum.",
  },
  {
    id: "rights",
    law: "Sections 11–13",
    title: "Helps fulfil access, correction and erasure requests",
    text: "The Vendor shall reasonably assist the Customer in responding to individuals’ requests to access, correct, update or erase their personal data, within timelines that allow the Customer to meet its legal duties.",
  },
  {
    id: "deletion",
    law: "Section 8(7) · Rule 8",
    title: "Returns and deletes data when the contract ends",
    text: "Upon termination of the agreement or on the Customer’s written request, the Vendor shall export and return Customer personal data and permanently erase all copies (including backups within the normal backup cycle), unless applicable law requires retention.",
  },
  {
    id: "evidence",
    law: "Rule 6",
    title: "Provides security evidence on reasonable request",
    text: "Upon reasonable written request (up to once a year or after an incident), the Vendor shall share summaries of its security controls, policies or independent audit reports covering the services provided.",
  },
  {
    id: "location",
    law: "Section 16",
    title: "Discloses where data is stored and processed",
    text: "The Vendor shall inform the Customer of the countries or cloud regions where Customer personal data is stored or accessed, and shall comply with any Government of India restrictions on cross-border transfers.",
  },
];

/** Builds a copy-paste DPDP addendum + email asking the vendor to confirm missing clauses. */
export function buildVendorAddendum({ business = "", vendor = "", vendorType = "cloud", coveredIds = [] } = {}) {
  const you = business.trim() || "[Your business name]";
  const them = vendor.trim() || "[Vendor name]";
  const typeLabel = VENDOR_TYPES.find((t) => t.id === vendorType)?.label?.toLowerCase() || "service";
  const missing = VENDOR_CLAUSES.filter((c) => !coveredIds.includes(c.id));
  const selected = missing.length ? missing : VENDOR_CLAUSES;

  const clauseLines = selected.map((c, i) => `${i + 1}. ${c.title} (${c.law})\n   ${c.text}`).join("\n\n");
  const addendum = [
    `DATA PROTECTION ADDENDUM — DPDP ACT, 2023`,
    `Between: ${you} (“Customer” / Data Fiduciary) and ${them} (“Vendor” / Data Processor)`,
    `Service: ${typeLabel}`,
    ``,
    clauseLines,
  ].join("\n");

  const email = [
    `Subject: DPDP Act data-protection confirmation — ${you}`,
    ``,
    `Hi ${them} team,`,
    ``,
    `We are reviewing our vendor agreements ahead of India’s Digital Personal Data Protection Act, 2023 duties. As a ${typeLabel} provider handling personal data on our behalf, could you confirm whether your current agreement covers the following items (or confirm acceptance of the short addendum below)?`,
    ``,
    ...selected.map((c) => `- ${c.title} (${c.law})`),
    ``,
    `Please reply with a copy of your latest security/DPA document or confirm these points by email so we can keep it on file.`,
    ``,
    `Thank you,`,
    `${you}`,
  ].join("\n");

  return { missing, addendum, email };
}
