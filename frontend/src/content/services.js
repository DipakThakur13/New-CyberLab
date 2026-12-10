// Everything the site says about what CyberLab does. Edit the text here; the
// pages pick it up automatically.
import {
  BellRing, Building2, FileSearch, GraduationCap, Handshake, HeartPulse, Landmark, Languages, LifeBuoy, ListChecks,
  Lock, Radar, Scale, ShieldCheck, ShoppingBag, Wrench,
} from "lucide-react";

export const SERVICES = [
  {
    id: "security-audit",
    icon: ShieldCheck,
    name: "Security Audit",
    tagline: "Find the holes before someone else does.",
    summary:
      "A hands-on check of your website, email, network and laptops by a security tester — not just an automated scan. You get a plain-language report that says what is wrong, why it matters and how to fix it.",
    covers: [
      { title: "Website and web apps", text: "Logins, access control, injection, file uploads, misconfiguration and outdated plugins, following the OWASP Top 10." },
      { title: "Email domain", text: "SPF, DKIM and DMARC, so that fraudsters cannot send invoices or payment requests in your name." },
      { title: "Internet-facing systems", text: "Open ports, exposed admin panels, remote desktop, databases and forgotten subdomains." },
      { title: "SSL/TLS", text: "Certificates, protocol versions and HSTS." },
      { title: "Office network and Wi-Fi", text: "Router settings, default passwords, guest isolation and shared drives." },
      { title: "Staff laptops (sample)", text: "Disk encryption, updates, antivirus, screen lock, admin rights and backups." },
      { title: "Cloud accounts", text: "Sign-in, sharing and admin settings in Google Workspace or Microsoft 365." },
    ],
    deliverables: [
      "A report written for owners, not engineers: every finding explained in plain language",
      "Findings ranked by severity, so you know what to fix first",
      "A DPDP security checklist showing where you stand on “reasonable security safeguards”",
      "A walkthrough call with the person who did the testing",
      "One free retest of fixed issues within 30 days",
    ],
    timeline: "Most audits take 1–2 weeks from signed scope to report.",
    price: "From ₹15,000, fixed by company size",
    cta: { label: "Book an audit", kind: "audit" },
  },
  {
    id: "dpdp-readiness",
    icon: Scale,
    name: "DPDP Readiness Assessment",
    tagline: "Know exactly where you stand against the Act.",
    summary:
      "We walk through how your business collects, stores, shares and deletes personal data, compare it with the DPDP Act and Rules, and give you a prioritised list of gaps to close before the deadline.",
    covers: [
      { title: "Data map", text: "What personal data you hold, where it lives, who can reach it and which vendors receive it." },
      { title: "Notice and consent", text: "Whether your forms, website and apps tell people what you collect and let them withdraw consent." },
      { title: "Security safeguards", text: "Encryption, access control, logging, backups and one-year log retention, as Rule 6 expects." },
      { title: "Breach response", text: "Whether you could tell the Data Protection Board and affected people in time." },
      { title: "Retention and erasure", text: "How long data is kept and how it is deleted when its purpose is over." },
      { title: "Vendors", text: "What your contracts with IT, cloud, payroll and marketing vendors say about protecting data." },
      { title: "People’s rights", text: "How someone asks to see, correct or erase their data, and how complaints are handled." },
    ],
    deliverables: [
      "A gap report mapped to the sections of the Act and the Rules",
      "An action plan in priority order, with effort estimates",
      "Starter templates: data register, privacy notice outline, breach notification drafts, vendor clause checklist",
      "A review call once you have closed the gaps",
    ],
    timeline: "Usually 1–2 weeks, depending on how many systems hold personal data.",
    price: "Fixed quote after a free call",
    note: "We are security engineers, not lawyers. We tell you what to fix and help you fix it; for legal drafting we work alongside your lawyer or CA.",
    cta: { label: "Check my DPDP readiness", kind: "dpdp" },
  },
  {
    id: "fix-and-harden",
    icon: Wrench,
    name: "Fix & Harden",
    tagline: "A report is only useful once the problems are gone.",
    summary:
      "We fix what the audit finds — or sit with your IT vendor while they do — and then retest to prove it. You pay a fixed price for an agreed fix list.",
    covers: [
      { title: "Accounts and access", text: "Multi-factor sign-in, removal of shared and ex-staff accounts, least-privilege admin rights." },
      { title: "Email authentication", text: "SPF, DKIM and DMARC set up and moved safely to enforcement." },
      { title: "Patching", text: "Website, plugins, servers and office computers brought up to date, with a routine to keep them there." },
      { title: "Backups", text: "Automatic, encrypted backups — and a restore test, because an untested backup is a hope." },
      { title: "Devices", text: "Laptop disk encryption, screen locks and update policies." },
      { title: "Network", text: "Firewall rules, safe remote access and separation of guest Wi-Fi." },
      { title: "Logging", text: "Access logs switched on and retained for at least a year." },
    ],
    deliverables: ["Each fix documented with before and after evidence", "A retest report you can show customers and auditors", "A short “how we keep it this way” guide for your team"],
    timeline: "Scheduled around your working hours to avoid disruption.",
    price: "Fixed quote per fix list",
    cta: { label: "Ask about fixes", kind: "audit" },
  },
  {
    id: "breach-readiness",
    icon: LifeBuoy,
    name: "Breach Readiness",
    tagline: "Decide what to do before the bad day, not during it.",
    summary:
      "The DPDP Rules expect you to tell the Data Protection Board and every affected person about a breach without delay, with a detailed report to the Board within 72 hours. We prepare your team so that this is a checklist, not a crisis.",
    covers: [
      { title: "One-page incident plan", text: "Who decides, who calls whom, and what gets switched off first." },
      { title: "72-hour reporting pack", text: "Draft notifications for the Board and for affected people, ready to fill in." },
      { title: "Evidence checklist", text: "Which logs and records to preserve so that the cause can be found." },
      { title: "Tabletop drill", text: "A 90-minute walk-through of a realistic incident with your team." },
    ],
    deliverables: ["Incident plan and contact tree", "Notification templates", "Drill notes with the gaps we found"],
    timeline: "About one week.",
    price: "Fixed quote after a free call",
    note: "We are a small team and do not run a 24×7 hotline. If you think you are being breached right now, email us with URGENT in the subject and we will respond as fast as we can.",
    cta: { label: "Prepare my team", kind: "contact" },
  },
  {
    id: "staff-training",
    icon: GraduationCap,
    name: "Staff Awareness Training",
    tagline: "Most breaches start with one click.",
    summary:
      "A live 60–90 minute session for your whole team, built around the scams that actually hit Indian small businesses: fake payment requests, courier and KYC scams, look-alike login pages.",
    covers: [
      { title: "Phishing and payment fraud", text: "How to spot it, and the one habit that stops most of it." },
      { title: "Passwords and multi-factor sign-in", text: "Set up during the session, not just talked about." },
      { title: "Handling customer data", text: "What may be shared on WhatsApp and email, and what may not." },
      { title: "When something looks wrong", text: "Who to tell, and why speed matters more than blame." },
    ],
    deliverables: ["Slides and a one-page cheat sheet", "An attendance record you can keep as evidence of training"],
    timeline: "Online, or on-site where practical.",
    price: "Fixed quote by team size",
    cta: { label: "Book a session", kind: "contact" },
  },
  {
    id: "boswas-guard",
    icon: Radar,
    name: "Boswas Guard",
    badge: "In development",
    tagline: "Your audit, repeated every week, automatically.",
    summary:
      "A monthly subscription that reruns the outside checks from our audit every week, alerts you when something changes, and produces a monthly report you can show to auditors and customers. First release planned for mid-2027.",
    covers: [
      { title: "Weekly automated checks", text: "Website, email domain, certificates, open ports and outdated software." },
      { title: "Alerts", text: "A message when something new is exposed, in plain language." },
      { title: "Dashboard", text: "Your current security posture and DPDP checklist on one page." },
      { title: "Monthly report", text: "Evidence of ongoing monitoring for auditors and customers." },
    ],
    deliverables: [],
    timeline: "Waitlist open now.",
    price: "Planned ₹2,000–₹10,000 a month by company size",
    cta: { label: "Join the waitlist", to: "/guard" },
  },
];

export const PROCESS = [
  { title: "Free outside check", text: "We look at your website and email domain from the outside and send a one-page summary. No cost, no obligation." },
  { title: "Scope and written permission", text: "You sign a scope letter listing exactly what we may test and when. We sign an NDA if you want one. We never test without this." },
  { title: "Testing", text: "We test in the agreed time windows and avoid anything that could disrupt your business." },
  { title: "Report and walkthrough", text: "You get the report and a call with the tester. Every finding comes with a fix you can act on." },
  { title: "Fix and retest", text: "You, your IT vendor or our team close the gaps. We retest and confirm in writing." },
  { title: "Stay protected", text: "Boswas Guard will keep watching every week once it launches. Until then, we recommend a yearly audit." },
];

export const INDUSTRIES = [
  {
    icon: HeartPulse,
    name: "Clinics and diagnostic labs",
    data: "Patient records, reports and prescriptions",
    risks: "Shared front-desk logins, reports sent over WhatsApp and unpatched lab software.",
  },
  {
    icon: GraduationCap,
    name: "Schools and coaching institutes",
    data: "Student and parent records, including under-18s",
    risks: "Children’s data brings extra duties under the Act, and admin portals are a frequent target.",
  },
  {
    icon: ShoppingBag,
    name: "D2C and e-commerce brands",
    data: "Customer names, phone numbers, addresses and orders",
    risks: "Vulnerable plugins, exposed admin panels and too many marketing tools with access.",
  },
  {
    icon: Landmark,
    name: "Finance and insurance agents",
    data: "KYC documents, PAN and Aadhaar copies, policy details",
    risks: "Documents sitting in personal email and phones, with no record of who has what.",
  },
  {
    icon: Building2,
    name: "Professional firms",
    data: "Client files, payroll and employee records",
    risks: "Old staff accounts that still work, and backups nobody has tested.",
  },
  {
    icon: Handshake,
    name: "CA firms and IT vendors",
    data: "Your clients are already asking you about DPDP",
    risks: "Refer them to us and earn 10–20% of each engagement.",
    to: "/partners",
  },
];

export const PRINCIPLES = [
  { icon: Languages, title: "Plain language", text: "If the owner of the business cannot understand a finding, we rewrite it. No jargon, no fear-selling." },
  { icon: Lock, title: "Permission first", text: "We test only what you have authorised in writing, in the time windows you choose. Unauthorised testing is illegal and we do not do it." },
  { icon: ListChecks, title: "Fixed prices", text: "You see the price before we start and it does not change unless you change the scope." },
  { icon: Wrench, title: "Fix, not just find", text: "Every finding comes with a fix. If you want, we do the fixing and retest to prove it." },
  { icon: FileSearch, title: "Confidential by default", text: "We collect the minimum we need, keep findings between us, and agree in the scope letter when test data is deleted." },
  { icon: BellRing, title: "Honest about limits", text: "We tell you what an audit cannot guarantee, and when you need a lawyer or a CERT-In empanelled auditor instead of us." },
];
