// Builds a plain-language privacy notice draft from a few answers.
//
// Rule 3 of the DPDP Rules says a notice must stand on its own, be in clear and
// plain language, list the personal data and the purpose, and tell people how
// to withdraw consent, use their rights and complain to the Board. The draft
// covers those points and the usual good-practice sections around them.
// It is a starting point for a real notice, not a finished legal document.

export const DATA_TYPES = [
  { id: "contact", label: "Name and contact details", text: "your name, phone number, email address and postal address" },
  { id: "identity", label: "Identity documents (Aadhaar, PAN, etc.)", text: "identity details you give us, such as PAN or Aadhaar number, where the law requires or allows us to ask for them" },
  { id: "payment", label: "Payment and billing details", text: "billing details and records of payments (card and UPI details are handled by our payment provider; we do not store them)" },
  { id: "account", label: "Account and login details", text: "your account username, encrypted password and account settings" },
  { id: "orders", label: "Orders, bookings or service history", text: "records of the products, bookings or services you have asked us for" },
  { id: "health", label: "Health information", text: "health information you give us or that we record while providing care, such as symptoms, reports and prescriptions" },
  { id: "education", label: "Student and education records", text: "admission details, attendance, marks and other education records" },
  { id: "employment", label: "Job applications and employee records", text: "details in job applications and, for staff, employment and payroll records" },
  { id: "usage", label: "Website usage and device data", text: "technical data such as IP address, device type and pages visited" },
  { id: "messages", label: "Messages you send us", text: "the content of enquiries, emails, chat and WhatsApp messages you send us" },
];

export const PURPOSES = [
  { id: "service", label: "To provide the product or service", text: "to provide the products or services you ask for, and to contact you about them" },
  { id: "payments", label: "To take payments and issue invoices", text: "to take payments, issue invoices and keep accounts" },
  { id: "support", label: "To answer enquiries and give support", text: "to answer your questions and give you support" },
  { id: "legal", label: "To meet legal and regulatory duties", text: "to meet our legal, tax and regulatory duties" },
  { id: "marketing", label: "To send offers and updates (with consent)", text: "to send you offers and updates, only if you have agreed to receive them" },
  { id: "improve", label: "To improve the website or service", text: "to understand how our website and services are used and to improve them" },
  { id: "security", label: "To keep systems secure and prevent fraud", text: "to keep our systems secure and to prevent fraud and misuse" },
];

export const SHARING = [
  { id: "payments", label: "Payment providers", text: "payment providers, to process your payments" },
  { id: "hosting", label: "Hosting, cloud and IT providers", text: "hosting, cloud storage and IT support providers, who store or process data on our instructions" },
  { id: "delivery", label: "Delivery and logistics partners", text: "delivery and logistics partners, to deliver your orders" },
  { id: "analytics", label: "Analytics or advertising tools", text: "analytics or advertising tools, where you have agreed to them" },
  { id: "professional", label: "Accountants, auditors or lawyers", text: "our accountants, auditors and legal advisers, under a duty of confidentiality" },
  { id: "authorities", label: "Government bodies when the law requires", text: "government bodies, courts and regulators, when the law requires us to" },
];

export const RETENTION = [
  { id: "service", label: "While you use the service, then deleted", text: "We keep your personal data for as long as you use our services. When it is no longer needed for the purpose it was collected for, we erase it, unless a law requires us to keep it for longer." },
  { id: "1y", label: "For 1 year after our last dealing with you", text: "We keep your personal data for one year after our last dealing with you and then erase it, unless a law requires us to keep it for longer." },
  { id: "3y", label: "For 3 years after our last dealing with you", text: "We keep your personal data for three years after our last dealing with you and then erase it, unless a law requires us to keep it for longer." },
  { id: "8y", label: "For 8 years (tax and accounting records)", text: "We keep records needed for tax and accounting for eight years, as the law requires. Other personal data is erased once it is no longer needed." },
];

export const EMPTY_NOTICE = {
  business: "", website: "", email: "", officer: "", phone: "",
  data: ["contact", "messages"], purposes: ["service", "support", "legal"], sharing: ["hosting", "authorities"],
  retention: "service", children: "no", date: "",
};

const pick = (options, ids) => options.filter((option) => ids.includes(option.id));

/** @returns {{title:string, sections:{heading:string, paragraphs?:string[], bullets?:string[]}[], missing:string[]}} */
export function buildNotice(input) {
  const form = { ...EMPTY_NOTICE, ...input };
  const name = form.business.trim() || "[Your business name]";
  const email = form.email.trim() || "[contact email]";
  const who = form.officer.trim() ? `${form.officer.trim()}, at ${email}` : email;
  const missing = [];
  if (!form.business.trim()) missing.push("your business name");
  if (!form.email.trim()) missing.push("a contact email");
  if (!form.data.length) missing.push("at least one kind of personal data");
  if (!form.purposes.length) missing.push("at least one purpose");

  const sections = [
    {
      heading: "Who we are",
      paragraphs: [
        `${name}${form.website.trim() ? ` (${form.website.trim()})` : ""} decides how and why your personal data is used. Under India’s Digital Personal Data Protection Act, 2023 we are the “Data Fiduciary”. This notice explains, in plain language, what we collect, why, and the choices you have.`,
      ],
    },
    { heading: "What personal data we collect", paragraphs: ["We collect only what we need:"], bullets: pick(DATA_TYPES, form.data).map((item) => item.text) },
    { heading: "Why we collect it", paragraphs: ["We use your personal data for these purposes and no others:"], bullets: pick(PURPOSES, form.purposes).map((item) => item.text) },
    {
      heading: "Your consent, and how to withdraw it",
      paragraphs: [
        "Where we rely on your consent, we ask for it clearly before we collect or use your data. You can withdraw your consent at any time, and it is as easy as giving it.",
        `To withdraw consent, write to ${who}. We will stop using your data for that purpose and erase it, unless a law requires us to keep it. Withdrawing consent does not affect what was done lawfully before, and may mean we can no longer provide a service that depends on that data.`,
      ],
    },
  ];

  if (form.sharing.length) {
    sections.push({
      heading: "Who we share it with",
      paragraphs: ["We do not sell your personal data. We share it only with:"],
      bullets: pick(SHARING, form.sharing).map((item) => item.text),
    });
    sections[sections.length - 1].paragraphs.push("Anyone who processes data for us does so under a contract that requires them to protect it.");
  } else {
    sections.push({ heading: "Who we share it with", paragraphs: ["We do not sell or share your personal data with anyone else, unless the law requires us to."] });
  }

  sections.push(
    { heading: "How long we keep it", paragraphs: [RETENTION.find((r) => r.id === form.retention)?.text || RETENTION[0].text] },
    {
      heading: "How we protect it",
      paragraphs: ["We use reasonable security safeguards to protect your personal data, including access controls, encryption where appropriate, and backups. If a breach affects your personal data, we will tell you and the Data Protection Board of India without delay."],
    },
    {
      heading: "Your rights",
      paragraphs: ["You have the right to:"],
      bullets: [
        "ask what personal data of yours we hold and what we have done with it;",
        "have inaccurate or incomplete data corrected or updated;",
        "have your data erased when it is no longer needed;",
        "have your grievance heard and resolved by us;",
        "nominate another person to use these rights for you if you die or become unable to.",
      ],
    },
    {
      heading: "How to use your rights or raise a grievance",
      paragraphs: [
        `Write to ${who}${form.phone.trim() ? `, or call ${form.phone.trim()}` : ""}. Tell us who you are and what you would like us to do. We will respond within a reasonable time and in any case within 90 days.`,
        "If you are not satisfied with our response, you may complain to the Data Protection Board of India.",
      ],
    },
    {
      heading: "Children",
      paragraphs: [
        form.children === "yes"
          ? "Some of our services are used by people under 18. Before we process a child’s personal data we obtain verifiable consent from a parent or lawful guardian. We do not track children’s behaviour or direct advertising at them."
          : "Our services are not meant for anyone under 18, and we do not knowingly collect personal data from children. If you believe a child has given us personal data, tell us and we will erase it.",
      ],
    },
    {
      heading: "Changes to this notice",
      paragraphs: [`We will update this notice when what we do changes, and show the date below. This notice was last updated on ${form.date || "[date]"}.`],
    },
  );

  return { title: `Privacy notice of ${name}`, sections, missing };
}

/** The notice as plain text, for copying or saving. */
export function noticeToText(notice) {
  const lines = [notice.title.toUpperCase(), ""];
  for (const section of notice.sections) {
    lines.push(section.heading, "-".repeat(section.heading.length));
    for (const [index, paragraph] of (section.paragraphs || []).entries()) {
      lines.push(paragraph);
      if (index === 0 && section.bullets) lines.push(...section.bullets.map((bullet) => `  • ${bullet}`));
    }
    lines.push("");
  }
  return lines.join("\n").trim() + "\n";
}
