// Prices, offers and payment terms. This is the only file to edit when they
// change. Amounts are in rupees.

export const AUDIT_PLANS = [
  {
    id: "starter",
    name: "Starter Audit",
    price: 15000,
    audience: "Up to 10 staff",
    blurb: "For a single clinic, shop, agency or institute with one website.",
    features: [
      "1 website or web app",
      "Email domain (SPF, DKIM, DMARC)",
      "Internet-facing systems and SSL/TLS",
      "Up to 3 laptops checked",
      "DPDP security checklist",
      "Plain-language report and walkthrough call",
      "Free retest within 30 days",
    ],
  },
  {
    id: "business",
    name: "Business Audit",
    price: 30000,
    audience: "11–50 staff",
    blurb: "For a growing business with an office network and cloud accounts.",
    popular: true,
    features: [
      "Everything in Starter",
      "Up to 2 websites or web apps",
      "Office network and Wi-Fi",
      "Google Workspace or Microsoft 365 review",
      "Up to 8 laptops checked",
      "Vendor access review",
    ],
  },
  {
    id: "advanced",
    name: "Advanced Audit",
    price: 50000,
    audience: "51–200 staff",
    blurb: "For several sites, apps or locations that need a deeper look.",
    features: [
      "Everything in Business",
      "Up to 4 websites or web apps",
      "Up to 2 office locations",
      "Up to 15 laptops checked",
      "Priority scheduling",
      "Findings briefing for your management",
    ],
  },
];

export const OTHER_PRICES = [
  { name: "Online security check tool", price: "₹0", note: "Automated self-service check. Human reviews and fixes are quoted separately.", to: "/tools/security-check" },
  { name: "Penetration testing (VAPT)", price: "Fixed quote", note: "By the size of the app, API or network in scope.", to: "/services#vapt" },
  { name: "DPDP Readiness", price: "Fixed quote", note: "Depends on how many systems hold personal data.", to: "/services#dpdp-readiness" },
  { name: "Cloud & Configuration Review", price: "Fixed quote", note: "By number of cloud and SaaS accounts.", to: "/services#cloud-review" },
  { name: "Fix & Harden", price: "Fixed quote", note: "Priced per agreed fix list after the audit.", to: "/services#fix-and-harden" },
  { name: "Incident Readiness", price: "Fixed quote", note: "Response plan, notification templates and exercise.", to: "/services#incident-readiness" },
  { name: "Security Awareness", price: "Fixed quote", note: "By team size.", to: "/services#awareness" },
  { name: "Boswas Guard", price: "Planned ₹2,000–₹10,000 / month", note: "Weekly monitoring. Waitlist open.", to: "/guard" },
];

// `endsAt` hides the offer automatically after that moment. `code` is what a
// customer quotes; it is sent with their enquiry.
export const OFFERS = [
  {
    id: "free-check",
    code: "",
    badge: "Always free",
    title: "Instant website security check",
    text: "Run our automated tool on your website and email domain to see what is publicly visible right away. Hands-on reviews and fixes are paid services with a fixed quote.",
    terms: ["Self-service automated check only — it is not a manual audit.", "If you want us to fix issues, we quote a fixed price first."],
    cta: { label: "Run the free tool", to: "/tools/security-check" },
  },
  {
    id: "founding",
    code: "FOUNDING10",
    badge: "First 10 customers",
    title: "20% off your first audit",
    text: "We are onboarding our first ten audit customers. Book any audit plan and pay 20% less.",
    saving: "A Starter Audit for ₹12,000 instead of ₹15,000",
    discount: 0.2,
    endsAt: "2027-03-31T23:59:59+05:30",
    terms: ["For the first 10 businesses that sign a scope letter, or until 31 March 2027, whichever comes first.", "Applies to the audit fee."],
    cta: { label: "Claim this offer", to: "/contact?kind=audit&offer=FOUNDING10" },
  },
  {
    id: "split",
    code: "",
    badge: "Easy payment",
    title: "Pay half now, half on delivery",
    text: "Pay 50% to start and the other 50% only when your report is in your hands. No interest and no extra charge.",
    terms: ["Available on every audit plan.", "Payment by UPI or bank transfer against an invoice."],
    cta: { label: "Book an audit", to: "/contact?kind=audit" },
  },
  {
    id: "education",
    code: "EDU15",
    badge: "Schools and non-profits",
    title: "15% off for schools and non-profits",
    text: "Schools, coaching institutes run by trusts, charitable clinics and registered non-profits get 15% off any audit, all year.",
    discount: 0.15,
    terms: ["Proof of registration may be requested."],
    cta: { label: "Claim this offer", to: "/contact?kind=audit&offer=EDU15" },
  },
  {
    id: "referral",
    code: "REFER2000",
    badge: "Refer a business",
    title: "₹2,000 off for you and for them",
    text: "Introduce another business. When they book an audit, both of you get ₹2,000 off your next invoice with us.",
    terms: ["Credited after the referred business pays its first invoice."],
    cta: { label: "Refer a business", to: "/contact?kind=contact&offer=REFER2000" },
  },
  {
    id: "guard-early",
    code: "GUARD-EARLY",
    badge: "Boswas Guard waitlist",
    title: "Launch price locked for a year",
    text: "Join the Guard waitlist now and keep the launch price for your first 12 months when it opens.",
    terms: ["Joining the waitlist is free and does not commit you to subscribe."],
    cta: { label: "Join the waitlist", to: "/guard" },
  },
];

export const OFFER_RULES =
  "Offers cannot be combined; we apply the one that saves you the most. Offers apply to CyberLab’s fees, not to third-party costs such as licences.";

export const PAYMENT_TERMS = [
  { title: "Fixed price, in writing", text: "Your quote lists the scope and the price. It changes only if you change the scope, and only after you agree." },
  { title: "50% to start, 50% on delivery", text: "The second half is due when you receive the report, not before." },
  { title: "UPI or bank transfer", text: "Paid against an invoice. Taxes, if applicable, are shown on your quote." },
  { title: "Retest included", text: "One retest of fixed issues within 30 days is part of every audit." },
];

export const PRICING_FAQ = [
  {
    q: "How do you decide which plan I need?",
    a: "By the number of staff, websites and locations. Start with the automated tool or send us your details, and we confirm the plan and the exact scope in writing before you pay anything.",
  },
  {
    q: "What is not included in an audit?",
    a: "Fixing the problems (that is our Fix & Harden service, quoted separately), a full penetration test of a custom web app or API (that is VAPT, quoted by scope), third-party licences, and on-site visits outside the agreed scope. Everything that is included is listed in your scope letter.",
  },
  {
    q: "Will the audit make me “DPDP certified”?",
    a: "No, and be careful of anyone who says so: there is no official DPDP certificate. The audit shows where you stand on the Act’s security duties and gives you evidence that you took reasonable steps, which is what the law asks for.",
  },
  {
    q: "Are you CERT-In empanelled?",
    a: "Not yet. If your regulator, bank or a government tender specifically requires a CERT-In empanelled auditor, tell us and we will say so plainly rather than take the work.",
  },
  {
    q: "Can I use more than one offer?",
    a: "One offer per engagement. If several apply to you, we use whichever saves you the most.",
  },
  {
    q: "Can I pay monthly?",
    a: "Audits are one-time engagements, paid in two halves. Boswas Guard, our monitoring service planned for mid-2027, will be a monthly subscription.",
  },
];

/** `now` is null while a prerendered page is loading; offers count as live until we know the time. */
export const isOfferActive = (offer, now) => !offer.endsAt || !now || Date.parse(offer.endsAt) > now;
export const activeOffers = (now) => OFFERS.filter((offer) => isOfferActive(offer, now));
export const findOffer = (code) => OFFERS.find((offer) => offer.code && offer.code === String(code || "").toUpperCase()) || null;
