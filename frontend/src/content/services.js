// Everything the site says about what CyberLab does. Edit the text here; the
// pages pick it up automatically.
//
// The six security services (and their ids) match the ones listed on the
// Boswas Group website, so a link to /services#vapt means the same thing on
// both sites. Fix & Harden and Boswas Guard are CyberLab's own additions.
import {
  BellRing, Cloud, FileSearch, GraduationCap, Handshake, HeartPulse, Landmark, Languages, LifeBuoy, ListChecks,
  Lock, Radar, Rocket, Scale, ShieldCheck, ShoppingBag, Swords, Wrench,
} from "lucide-react";

export const SERVICES = [
  {
    id: "security-audit",
    code: "AUD",
    icon: ShieldCheck,
    name: "Security Audit",
    tagline: "Know how your business stores, reaches and protects its data.",
    summary:
      "A practical review of your website, email, network, laptops and accounts by a security tester — not just an automated scan. It ends in a plain-language report and a fix list in priority order.",
    covers: [
      { title: "Asset and data inventory", text: "What systems you run, what personal data they hold and who can reach it. You cannot protect what you have not listed." },
      { title: "Access and passwords", text: "Shared logins, accounts of people who have left, admin rights and multi-factor sign-in." },
      { title: "Website and email domain", text: "Outdated software, exposed admin pages, SSL/TLS, and SPF, DKIM and DMARC so nobody can send email in your name." },
      { title: "Internet-facing systems", text: "Open ports, remote desktop, databases and forgotten subdomains visible from outside." },
      { title: "Office network and Wi-Fi", text: "Router settings, default passwords, guest isolation and shared drives." },
      { title: "Staff laptops (sample)", text: "Disk encryption, updates, antivirus, screen lock and admin rights." },
      { title: "Backup and recovery", text: "Whether backups exist, are kept apart from the originals, and can actually be restored." },
    ],
    deliverables: [
      "A report written for owners, not engineers: every finding explained in plain language",
      "A fix list ranked by severity, so you know what to do first",
      "A DPDP security checklist showing where you stand on “reasonable security safeguards”",
      "A walkthrough call with the person who did the testing",
      "One free retest of fixed issues within 30 days",
    ],
    timeline: "Most audits take 1–2 weeks from signed scope to report.",
    price: "From ₹15,000, fixed by company size",
    cta: { label: "Book an audit", kind: "audit" },
  },
  {
    id: "vapt",
    code: "VAPT",
    icon: Swords,
    name: "Vulnerability Assessment & Penetration Testing",
    short: "VAPT",
    tagline: "Find the weaknesses an attacker could actually use.",
    summary:
      "Authorised, hands-on testing of your website, web app, APIs and network. We go beyond listing possible problems: we show which ones can really be exploited, with proof, and retest after you fix them.",
    covers: [
      { title: "Web applications", text: "Login and session handling, access control, injection, file uploads and business-logic flaws." },
      { title: "APIs", text: "Authentication, authorisation between users and tenants, rate limits and data exposure." },
      { title: "Network", text: "Exposed services, weak configurations and paths from the outside to your internal systems." },
      { title: "OWASP-aligned method", text: "Testing follows the OWASP Top 10 and testing guide, so the coverage is recognisable to your customers and auditors." },
    ],
    deliverables: [
      "Evidence for every finding: what we did, what we saw, and how to reproduce it",
      "Severity ratings and a clear fix for each issue",
      "A summary for management and a detailed section for developers",
      "A free retest of your fixes",
    ],
    timeline: "Typically 1–3 weeks, depending on the size of the application.",
    price: "Fixed quote by scope",
    note: "Penetration testing is carried out only against systems you own, inside the scope and time windows you sign off. We are not yet CERT-In empanelled; if your regulator or customer requires an empanelled auditor, tell us and we will say so plainly.",
    cta: { label: "Ask about VAPT", kind: "audit" },
  },
  {
    id: "dpdp-readiness",
    code: "DPDP",
    icon: Scale,
    name: "DPDP Readiness",
    tagline: "Know exactly where you stand against the Act.",
    summary:
      "Help preparing for India’s Digital Personal Data Protection law. We map the personal data you hold, compare how you handle it with the Act and the Rules, and put the required security safeguards in place.",
    covers: [
      { title: "Personal data mapping", text: "What personal data you hold, where it lives, who can reach it and which vendors receive it." },
      { title: "Gap review against the Rules", text: "Notice and consent, retention and erasure, people’s rights, children’s data and vendor contracts." },
      { title: "Security safeguards plan", text: "Encryption, access control, logging, backups and one-year log retention, as Rule 6 expects." },
      { title: "Breach response playbook", text: "Who decides, how you tell affected people, and how you report to the Data Protection Board within 72 hours." },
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
    id: "cloud-review",
    code: "CLD",
    icon: Cloud,
    name: "Cloud & Configuration Review",
    tagline: "Most small-business breaches start with a setting, not a hacker.",
    summary:
      "A check of your cloud accounts, servers, email and SaaS tools for the misconfigurations behind most small-business breaches: public storage, missing multi-factor sign-in, over-powerful accounts and logging that was never switched on.",
    covers: [
      { title: "Cloud account hardening", text: "AWS, Google Cloud or Azure: public buckets, open security groups, unused keys and root-account use." },
      { title: "Email security", text: "SPF, DKIM and DMARC, plus forwarding rules and sign-in settings in Google Workspace or Microsoft 365." },
      { title: "MFA and admin access", text: "Who has admin rights, whether they need them, and whether every one of them uses multi-factor sign-in." },
      { title: "Logging and alerting", text: "Whether access is logged, kept for at least a year, and whether anyone would be told about a break-in." },
    ],
    deliverables: [
      "A findings list ranked by risk, each with the exact setting to change",
      "Before-and-after evidence once changes are made",
      "A short baseline you can reuse when you add new accounts or tools",
    ],
    timeline: "About one week for a typical small business.",
    price: "Fixed quote by number of accounts",
    cta: { label: "Review my cloud setup", kind: "audit" },
  },
  {
    id: "incident-readiness",
    code: "IR",
    icon: LifeBuoy,
    name: "Incident Readiness",
    tagline: "Decide what to do before the bad day, not during it.",
    summary:
      "A written plan for the first hours of a breach, so your team can respond quickly and meet its reporting duties. The DPDP Rules expect you to tell the Data Protection Board and every affected person without delay, with a detailed report to the Board within 72 hours.",
    covers: [
      { title: "Incident response plan", text: "One page: who decides, who calls whom, and what gets switched off first." },
      { title: "Roles and contacts", text: "A contact tree that works at 2 a.m., including your vendors, bank and lawyer." },
      { title: "Breach notification templates", text: "Draft notices for the Board and for affected people, ready to fill in." },
      { title: "Tabletop exercise", text: "A 90-minute walk-through of a realistic incident with your team." },
    ],
    deliverables: ["Incident plan and contact tree", "Notification templates", "Exercise notes with the gaps we found", "An evidence checklist: which logs and records to preserve"],
    timeline: "About one week.",
    price: "Fixed quote after a free call",
    note: "We are a small team and do not run a 24×7 hotline. If you think you are being breached right now, email us with URGENT in the subject and we will respond as fast as we can.",
    cta: { label: "Prepare my team", kind: "contact" },
  },
  {
    id: "awareness",
    code: "AWR",
    icon: GraduationCap,
    name: "Security Awareness",
    tagline: "Most breaches start with one click.",
    summary:
      "Short, practical sessions that teach your team to spot phishing, handle customer data carefully and report problems early — built around the scams that actually hit Indian small businesses.",
    covers: [
      { title: "Phishing awareness", text: "Fake payment requests, courier and KYC scams, look-alike login pages — and the one habit that stops most of them." },
      { title: "Safe data handling", text: "What may be shared on WhatsApp and email, and what may not." },
      { title: "Password and MFA habits", text: "Set up during the session, not just talked about." },
      { title: "Reporting a suspected incident", text: "Who to tell, and why speed matters more than blame." },
    ],
    deliverables: ["Slides and a one-page cheat sheet", "An attendance record you can keep as evidence of training"],
    timeline: "60–90 minutes, online or on-site where practical.",
    price: "Fixed quote by team size",
    cta: { label: "Book a session", kind: "contact" },
  },
  {
    id: "fix-and-harden",
    code: "FIX",
    icon: Wrench,
    name: "Fix & Harden",
    tagline: "A report is only useful once the problems are gone.",
    summary:
      "We fix what an audit or test finds — or sit with your IT vendor while they do — starting with the issues that put customer data at most risk. Then we retest to prove it. You pay a fixed price for an agreed fix list.",
    covers: [
      { title: "Accounts and access", text: "Multi-factor sign-in, removal of shared and ex-staff accounts, least-privilege admin rights." },
      { title: "Email authentication", text: "SPF, DKIM and DMARC set up and moved safely to enforcement." },
      { title: "Patching", text: "Website, plugins, servers and office computers brought up to date, with a routine to keep them there." },
      { title: "Backups", text: "Automatic, encrypted backups — and a restore test, because an untested backup is a hope." },
      { title: "Devices and network", text: "Laptop disk encryption, firewall rules, safe remote access and separate guest Wi-Fi." },
      { title: "Logging", text: "Access logs switched on and retained for at least a year." },
    ],
    deliverables: ["Each fix documented with before and after evidence", "A retest report you can show customers and auditors", "A short “how we keep it this way” guide for your team"],
    timeline: "Scheduled around your working hours to avoid disruption.",
    price: "Fixed quote per fix list",
    cta: { label: "Ask about fixes", kind: "audit" },
  },
  {
    id: "boswas-guard",
    code: "GRD",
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

export const serviceLabel = (service) => service.short || service.name;

export const PROCESS = [
  { title: "Automated check or enquiry", text: "Run our free online check to spot obvious issues, or tell us about your business. Human reviews and fixes are paid services quoted upfront." },
  { title: "Scope, in writing", text: "We agree what is in scope, what testing is allowed and when. You sign it, and we sign an NDA if you want one. We never test without this." },
  { title: "Discover and test", text: "We map your systems and the personal data they hold, review settings, and run the authorised tests in the agreed time windows." },
  { title: "Report and walkthrough", text: "You get a plain-language report: what we found, why it matters and the order in which to fix it — and a call with the tester." },
  { title: "Fix", text: "You, your IT vendor or our team close the gaps, starting with the ones that put customer data at most risk." },
  { title: "Retest", text: "We check that the fixes worked and leave you with a record of what was done, useful for customers and for DPDP." },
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
    name: "E-commerce and D2C brands",
    data: "Customer names, phone numbers, addresses and orders",
    risks: "Vulnerable plugins, exposed admin panels and too many marketing tools with access.",
  },
  {
    icon: Rocket,
    name: "Startups and SaaS teams",
    data: "Your customers’ data, held in your product",
    risks: "Bigger customers now ask for a penetration test report and proof of DPDP readiness before they sign.",
  },
  {
    icon: Landmark,
    name: "Finance and insurance agents",
    data: "KYC documents, PAN and Aadhaar copies, policy details",
    risks: "Documents sitting in personal email and phones, with no record of who has what.",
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
