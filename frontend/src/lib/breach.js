// Turns "we found out at this time" into deadlines, a plan and draft notices.
//
// Based on Rule 7 of the DPDP Rules, 2025: tell each affected person and the
// Data Protection Board without delay, and send the Board a detailed report
// within 72 hours of becoming aware (or a longer period the Board allows).

export const INCIDENTS = [
  { id: "account", label: "An email or online account was taken over", text: "unauthorised access to one of our accounts" },
  { id: "ransomware", label: "Ransomware or malware", text: "a ransomware or malware attack on our systems" },
  { id: "device", label: "A laptop, phone or drive was lost or stolen", text: "the loss or theft of a device holding personal data" },
  { id: "website", label: "Our website or database was hacked", text: "unauthorised access to our website or database" },
  { id: "misdirected", label: "Data was sent to the wrong person", text: "personal data being sent to the wrong recipient" },
  { id: "exposed", label: "Data was left publicly accessible", text: "personal data being left accessible on the internet" },
  { id: "insider", label: "Misuse by staff or a vendor", text: "unauthorised use of personal data by someone with access" },
  { id: "other", label: "Something else", text: "a personal data breach" },
];

export const BREACH_DATA = [
  { id: "contact", label: "Names and contact details" },
  { id: "identity", label: "Aadhaar, PAN or other ID numbers" },
  { id: "financial", label: "Bank, card or payment details" },
  { id: "passwords", label: "Passwords or login details" },
  { id: "health", label: "Health records" },
  { id: "children", label: "Data about children" },
  { id: "other", label: "Other personal data" },
];

const HOUR = 3_600_000;

/** @param awareAt ms timestamp; @returns {{boardDeadline:number, hoursLeft:number|null, overdue:boolean, certInDeadline:number, certInHoursLeft:number|null, certInOverdue:boolean}} */
export function deadlines(awareAt, now) {
  const boardDeadline = awareAt + 72 * HOUR;
  const certInDeadline = awareAt + 6 * HOUR;
  if (!now) return { boardDeadline, hoursLeft: null, overdue: false, certInDeadline, certInHoursLeft: null, certInOverdue: false };
  const hoursLeft = (boardDeadline - now) / HOUR;
  const certInHoursLeft = (certInDeadline - now) / HOUR;
  return { boardDeadline, hoursLeft, overdue: hoursLeft < 0, certInDeadline, certInHoursLeft, certInOverdue: certInHoursLeft < 0 };
}

export const PLAN = [
  {
    when: "In the first hour",
    steps: [
      "Stop it spreading: disconnect affected devices from the network, but do not switch them off or wipe them.",
      "Change the passwords of affected accounts and sign out all sessions. Turn on two-step sign-in.",
      "Write down what you know and when you learned it. Start a simple log; you will need it for the report.",
      "Tell the person in charge. One person decides, so that nothing is done twice or not at all.",
    ],
  },
  {
    when: "On the first day",
    steps: [
      "Work out what data was involved, whose it is and roughly how many people.",
      "Preserve the evidence: logs, emails, screenshots, the ransom note. Do not delete anything.",
      "Tell each affected person, in plain language, through the channel you normally use with them.",
      "Send the Data Protection Board a first description of the breach.",
      "If money was lost to fraud, call 1930 and report at cybercrime.gov.in straight away.",
    ],
  },
  {
    when: "Within 72 hours",
    steps: [
      "Send the Board the detailed report: what happened and why, what you did, who was responsible if known, and how you will prevent it happening again.",
      "Include a record of the notices you sent to affected people.",
      "Check whether other rules apply to you too, such as CERT-In’s six-hour reporting duty or your sector regulator’s.",
    ],
  },
  {
    when: "Afterwards",
    steps: [
      "Fix the cause, not just the symptom, and test that the fix worked.",
      "Answer questions from affected people quickly and honestly.",
      "Review what slowed you down and update your plan.",
    ],
  },
];

const list = (items) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`);
const when = (ms) => new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(ms)) + " IST";

/** Draft notices. Square brackets mark what only the business can fill in. */
export function drafts(input) {
  const business = input.business?.trim() || "[Business name]";
  const contact = input.contact?.trim() || "[name, phone, email]";
  const incident = INCIDENTS.find((item) => item.id === input.incident) || INCIDENTS[INCIDENTS.length - 1];
  const data = BREACH_DATA.filter((item) => (input.data || []).includes(item.id)).map((item) => item.label.toLowerCase());
  const dataText = data.length ? list(data) : "[the kinds of personal data involved]";
  const people = input.people?.trim() || "[number]";
  const aware = input.awareAt ? when(input.awareAt) : "[date and time]";
  const advice = [
    (input.data || []).includes("passwords") && "change your password for our service, and anywhere else you used the same one",
    (input.data || []).includes("financial") && "watch your bank and card statements and tell your bank about anything you do not recognise",
    (input.data || []).includes("identity") && "be alert to anyone using your identity details, and do not share OTPs with callers",
    "be careful with calls, emails or messages that mention this incident and ask for money, OTPs or passwords; we will never ask for them",
  ].filter(Boolean);

  const toPeople = [
    `Subject: Important: a security incident involving your personal data`,
    ``,
    `Dear [name],`,
    ``,
    `We are writing to tell you about a security incident at ${business} that involves your personal data. We became aware of it on ${aware}.`,
    ``,
    `What happened`,
    `We identified ${incident.text}. [Describe briefly, in plain words, what happened, when, and where.]`,
    ``,
    `What data was involved`,
    `The data involved includes ${dataText}.`,
    ``,
    `What this could mean for you`,
    `[Explain the likely consequences honestly, for example the risk of fraud calls, phishing or misuse of your details.]`,
    ``,
    `What we have done`,
    `[List the steps taken: accounts secured, systems isolated, passwords reset, the cause being investigated.]`,
    ``,
    `What you can do`,
    ...advice.map((item) => `- ${item.charAt(0).toUpperCase()}${item.slice(1)}.`),
    ``,
    `Who to contact`,
    `If you have questions, contact ${contact}. We will answer on your behalf promptly.`,
    ``,
    `We are sorry this happened.`,
    ``,
    `${business}`,
  ].join("\n");

  const toBoardFirst = [
    `To: The Data Protection Board of India`,
    `Subject: Intimation of personal data breach — ${business}`,
    ``,
    `1. Data Fiduciary: ${business}. Contact: ${contact}.`,
    `2. When we became aware: ${aware}.`,
    `3. Nature of the breach: ${incident.text}.`,
    `4. Extent: approximately ${people} Data Principals affected. Personal data involved: ${dataText}.`,
    `5. Timing and location: [when the breach occurred, if known, and the systems or premises involved].`,
    `6. Likely impact: [the consequences likely to arise for the affected Data Principals].`,
    ``,
    `A detailed report will follow within seventy-two hours of our becoming aware of the breach.`,
  ].join("\n");

  const toBoardDetailed = [
    `To: The Data Protection Board of India`,
    `Subject: Detailed report of personal data breach — ${business}`,
    `Reference: our intimation dated [date]`,
    ``,
    `1. Updated description of the breach`,
    `   Nature: ${incident.text}. Extent: approximately ${people} Data Principals; data involved: ${dataText}.`,
    `   Timing and location: [details].`,
    `2. Facts, events and circumstances leading to the breach`,
    `   [What happened, in order, and the reasons as far as they are known.]`,
    `3. Measures implemented or proposed to mitigate risk`,
    `   [Containment and mitigation steps, with dates.]`,
    `4. Findings about the person who caused the breach`,
    `   [What is known about who caused it, or that this is still being investigated.]`,
    `5. Remedial measures to prevent recurrence`,
    `   [The changes made or planned.]`,
    `6. Intimations given to affected Data Principals`,
    `   [How many were told, when, by what means; attach the text sent.]`,
  ].join("\n");

  return { toPeople, toBoardFirst, toBoardDetailed };
}
