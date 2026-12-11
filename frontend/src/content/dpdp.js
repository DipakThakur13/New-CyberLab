// Plain-language guide to the Digital Personal Data Protection Act, 2023 and
// the DPDP Rules, 2025. General information only — not legal advice.
// Section and rule numbers are given so that readers can check the source.

export const DPDP_TIMELINE = [
  { date: "11 August 2023", title: "The Act is passed", text: "The Digital Personal Data Protection Act, 2023 receives the President’s assent.", done: true },
  { date: "13 November 2025", title: "The Rules are notified", text: "The DPDP Rules, 2025 are published. The Data Protection Board of India is set up and the clock starts.", done: true },
  { date: "13 November 2026", title: "Consent Managers", text: "Registration of Consent Managers with the Board begins.", done: true },
  { date: "13 May 2027", title: "The main duties apply", text: "Notice, consent, security safeguards, breach reporting, retention and people’s rights become enforceable for every business.", deadline: true },
];

export const DPDP_DUTIES = [
  { ref: "Section 5 · Rule 3", title: "Tell people what you collect and why", text: "Give a clear, standalone notice listing the personal data you collect, the purpose, and how a person can withdraw consent or complain." },
  { ref: "Section 6", title: "Get real consent — and let people take it back", text: "Consent must be free, specific, informed and given by a clear action. Withdrawing it must be as easy as giving it." },
  { ref: "Section 8(5) · Rule 6", title: "Keep personal data secure", text: "Take “reasonable security safeguards” to prevent a breach: encryption, access control, logging, backups and more. This duty carries the largest penalty in the Act." },
  { ref: "Section 8(6) · Rule 7", title: "Report every breach", text: "Tell each affected person and the Data Protection Board without delay, and send the Board a detailed report within 72 hours of becoming aware." },
  { ref: "Section 8(7) · Rule 8", title: "Delete data you no longer need", text: "Erase personal data when the purpose is served or consent is withdrawn, unless another law requires you to keep it. Logs must be kept for at least one year." },
  { ref: "Sections 11–14 · Rule 14", title: "Respect people’s rights", text: "People can ask what data you hold, have it corrected or erased, nominate someone to act for them, and complain. Publish how, and answer complaints within 90 days at most." },
  { ref: "Section 9 · Rule 10", title: "Take extra care with children’s data", text: "For anyone under 18 you need verifiable consent from a parent or guardian, and you may not track them or target advertising at them, subject to limited exemptions." },
  { ref: "Section 8(2)", title: "Make your vendors do the same", text: "You may use a vendor (a “Data Processor”) only under a valid contract — and you stay responsible for what they do with your data." },
  { ref: "Rule 9", title: "Publish a contact", text: "Show, on your website or app, how to reach a person who can answer questions about how you process personal data." },
];

// Rule 6 lists the minimum safeguards. The second column is what we check.
export const DPDP_SAFEGUARDS = [
  { rule: "Protect the data itself: encryption, masking, obfuscation or tokenisation", check: "Disk encryption on laptops and servers, HTTPS everywhere, encrypted backups and databases." },
  { rule: "Control who can access the systems that hold it", check: "Individual logins, multi-factor sign-in, admin rights, and accounts of people who have left." },
  { rule: "Keep logs, monitor and review them to detect unauthorised access", check: "Whether access is logged on your key systems and whether anyone would notice a break-in." },
  { rule: "Be able to keep working if data is lost or compromised", check: "Backups that are automatic, separate from the original — and actually restorable." },
  { rule: "Retain logs and personal data for one year to investigate incidents", check: "Log retention settings on your website, cloud accounts, firewall and servers." },
  { rule: "Bind your Data Processors to security duties by contract", check: "A checklist of the security clauses your vendor contracts should contain." },
  { rule: "Technical and organisational measures to make the above work", check: "Staff training, a written incident plan and a named owner for security." },
];

// The Schedule to the Act. Amounts are maximums; the Board weighs the nature,
// gravity and duration of the breach and what was done to mitigate it.
export const DPDP_PENALTIES = [
  { failure: "Not taking reasonable security safeguards to prevent a personal data breach", ref: "Section 8(5)", amount: "₹250 crore", highlight: true },
  { failure: "Not notifying the Board and affected people of a breach", ref: "Section 8(6)", amount: "₹200 crore" },
  { failure: "Breaching the additional obligations for children’s data", ref: "Section 9", amount: "₹200 crore" },
  { failure: "Breaching the additional obligations of a Significant Data Fiduciary", ref: "Section 10", amount: "₹150 crore" },
  { failure: "Breaching any other provision of the Act or the Rules", ref: "Schedule, item 7", amount: "₹50 crore" },
  { failure: "A person breaching their duties as a Data Principal", ref: "Section 15", amount: "₹10,000" },
];

export const DPDP_CHECKLIST = [
  { title: "List the personal data you hold", text: "Customers, patients, students, employees, visitors. Where is it, who can reach it, which vendors get it?" },
  { title: "Stop collecting what you do not need", text: "Less data means less to protect, less to report and less to explain." },
  { title: "Rewrite your notices and consent", text: "Forms, website, app and WhatsApp flows should say what you collect and why, in plain words." },
  { title: "Turn on multi-factor sign-in", text: "On email, cloud storage, accounting and admin panels. This single step blocks most account takeovers." },
  { title: "Encrypt laptops, phones and backups", text: "So that a lost device is an inconvenience, not a reportable breach." },
  { title: "Patch what faces the internet", text: "Website, plugins, VPN and remote access first. Then office computers." },
  { title: "Switch on logging and keep it for a year", text: "Without logs you cannot tell what was taken, or prove what was not." },
  { title: "Test your backups", text: "Restore one. If it fails, you do not have a backup." },
  { title: "Write a one-page breach plan", text: "Who decides, who tells the Board and customers, and what you say in the first 72 hours." },
  { title: "Check your vendor contracts", text: "IT, cloud, payroll, marketing: do they promise to protect your data and tell you about a breach?" },
  { title: "Publish a contact and a process", text: "Name a person who answers data questions and complaints, and put it on your website." },
  { title: "Get an independent test", text: "Someone outside your team should check that all of the above actually works." },
];

export const DPDP_FAQ = [
  {
    q: "Does the DPDP Act apply to my small business?",
    a: "If you handle personal data of people in India in digital form — customer lists, patient files, student records, employee details — then yes. There is no general exemption for small businesses. The government has the power to exempt certain classes, including startups, from some provisions, but you should not plan on an exemption that has not been notified.",
  },
  {
    q: "We are based outside India. Does it apply to us?",
    a: "It can. The Act also covers businesses outside India that process personal data in connection with offering goods or services to people in India.",
  },
  {
    q: "What counts as personal data?",
    a: "Any data about a person who can be identified from it: names, phone numbers, email addresses, home addresses, Aadhaar and PAN numbers, health records, marks and attendance, CCTV footage, and so on. The Act covers data collected digitally and data collected on paper that is later digitised.",
  },
  {
    q: "Is 13 May 2027 definitely the date?",
    a: "The Rules were notified on 13 November 2025 and the main provisions take effect eighteen months after publication. Most analyses give 13 May 2027; a few count it as 12 or 14 May. In January 2026 there were reports that the Government may shorten the window, but no amendment changing the dates had been notified when this page was last reviewed. Our advice is to be ready by April 2027 and to check the official Gazette.",
  },
  {
    q: "Do I need a Data Protection Officer?",
    a: "Only businesses notified as Significant Data Fiduciaries must appoint a Data Protection Officer based in India. Every business, though, must publish the contact details of someone who can answer questions about its data processing.",
  },
  {
    q: "What if I have a breach before May 2027?",
    a: "Existing law still applies. The IT Act and the 2011 SPDI Rules require reasonable security practices, and CERT-In’s 2022 directions require many organisations to report specified cyber incidents within six hours. Preparing for DPDP now reduces your exposure under both.",
  },
  {
    q: "Can CyberLab certify that I am compliant?",
    a: "Nobody can: the Act does not create a compliance certificate. What we give you is a documented assessment, fixes, and a retest report — evidence that you took reasonable safeguards, which is the standard the law sets.",
  },
  {
    q: "Is this page legal advice?",
    a: "No. It is a plain-language summary to help you get started. For decisions about your specific situation, read the Act and Rules or speak to a lawyer. We are happy to work alongside yours.",
  },
];

export const DPDP_TERMS = [
  { term: "Data Principal", meaning: "The person the personal data is about, such as your customer, patient, student or employee." },
  { term: "Data Fiduciary", meaning: "The business that decides why and how personal data is processed. Usually, that is you." },
  { term: "Data Processor", meaning: "A vendor that processes personal data on your behalf, such as a cloud, CRM or payroll provider." },
  { term: "Data Protection Board", meaning: "The digital regulator that handles complaints, breach reports and penalties. Appeals go to the Telecom Disputes Settlement and Appellate Tribunal." },
  { term: "Consent Manager", meaning: "A registered platform people can use to give, manage and withdraw their consent." },
  { term: "Significant Data Fiduciary", meaning: "A business the Government names for extra duties, such as a Data Protection Officer in India, yearly impact assessments and independent audits." },
];

// Official texts. The DPDP Rules, 2025 were published in the Gazette of India as G.S.R. 846(E) on 13 November 2025.
export const DPDP_SOURCES = [
  { label: "The Digital Personal Data Protection Act, 2023", publisher: "MeitY", href: "https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf" },
  { label: "Digital Personal Data Protection Act, 2023", publisher: "India Code", href: "https://www.indiacode.nic.in/handle/123456789/22037" },
  { label: "Government notifies DPDP Rules, 14 November 2025", publisher: "Press Information Bureau", href: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2190014" },
  { label: "DPDP Rules, 2025 notified: a citizen-centric framework, 17 November 2025", publisher: "PIB backgrounder", href: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/nov/doc20251117695301.pdf" },
];

export const DPDP_FACTS = [
  { value: "₹250 crore", label: "Maximum penalty for failing to take reasonable security safeguards" },
  { value: "72 hours", label: "To send the Data Protection Board a detailed breach report" },
  { value: "1 year", label: "Minimum period to retain logs for investigating incidents" },
];
