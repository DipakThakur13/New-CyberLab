// The DPDP readiness self-check. Answers stay in the visitor's browser.
// `weight` reflects how much each item matters for risk and for the Act.

export const ANSWERS = [
  { id: "yes", label: "Yes", score: 1 },
  { id: "partly", label: "Partly", score: 0.5 },
  { id: "no", label: "No", score: 0 },
  { id: "unsure", label: "Not sure", score: 0 },
];

export const QUESTIONS = [
  {
    id: "data-map", area: "Know your data", weight: 2,
    q: "Do you have a written list of the personal data you hold, where it is stored and who can access it?",
    fix: "Make a one-page data register: what you collect, why, where it lives and which vendors receive it.",
    service: "dpdp-readiness",
  },
  {
    id: "notice", area: "Notice and consent", weight: 2,
    q: "When you collect someone’s details, do they see a clear notice saying what you collect and why?",
    fix: "Add a short, plain-language notice to every form, sign-up page and intake sheet.",
    service: "dpdp-readiness",
  },
  {
    id: "withdraw", area: "Notice and consent", weight: 1,
    q: "Can a person withdraw consent or ask you to delete their data as easily as they gave it?",
    fix: "Publish an email address or form for data requests and decide who answers them.",
    service: "dpdp-readiness",
  },
  {
    id: "mfa", area: "Security safeguards", weight: 3,
    q: "Does every staff member have their own login, with multi-factor sign-in on email and key systems?",
    fix: "Remove shared passwords and switch on multi-factor sign-in for email, cloud storage and admin panels.",
    service: "fix-and-harden",
  },
  {
    id: "encryption", area: "Security safeguards", weight: 2,
    q: "Are the laptops, phones and backups that hold personal data encrypted?",
    fix: "Turn on BitLocker or FileVault on every laptop and encrypt your backups.",
    service: "fix-and-harden",
  },
  {
    id: "patching", area: "Security safeguards", weight: 2,
    q: "Are your website, its plugins and your office computers updated at least once a month?",
    fix: "Set a monthly patch day and enable automatic updates wherever possible.",
    service: "fix-and-harden",
  },
  {
    id: "logs", area: "Security safeguards", weight: 2,
    q: "Do you keep access logs for your key systems for at least a year?",
    fix: "Check log retention on your website host, cloud accounts and firewall; the Rules expect one year.",
    service: "fix-and-harden",
  },
  {
    id: "backups", area: "Security safeguards", weight: 2,
    q: "Have you restored from a backup in the last six months to prove that it works?",
    fix: "Run a restore test this month. Keep one backup copy separate from your main systems.",
    service: "fix-and-harden",
  },
  {
    id: "tested", area: "Security safeguards", weight: 2,
    q: "Has someone independent tested your website and network security in the last 12 months?",
    fix: "Book a security audit. Start with our free outside check.",
    service: "security-audit",
  },
  {
    id: "breach-plan", area: "Breach response", weight: 3,
    q: "Do you have a written plan for a data breach, including who informs the Data Protection Board and affected people within 72 hours?",
    fix: "Write a one-page incident plan and prepare notification drafts in advance.",
    service: "breach-readiness",
  },
  {
    id: "vendors", area: "Vendors", weight: 1,
    q: "Do your contracts with vendors who handle your data require them to protect it and report breaches to you?",
    fix: "List your vendors and add security and breach-notification clauses at the next renewal.",
    service: "dpdp-readiness",
  },
  {
    id: "retention", area: "Retention", weight: 1,
    q: "Do you delete personal data once you no longer need it?",
    fix: "Set retention periods for each kind of record and schedule a clean-up twice a year.",
    service: "dpdp-readiness",
  },
  {
    id: "training", area: "People", weight: 1,
    q: "Have your staff had any training on phishing and handling customer data in the last year?",
    fix: "Run a one-hour awareness session and keep the attendance record.",
    service: "staff-training",
  },
];

export const BANDS = [
  { min: 85, id: "strong", label: "Well prepared", tone: "brand", text: "You have most of the basics in place. An independent audit will confirm it and give you evidence to show." },
  { min: 60, id: "progress", label: "On the way", tone: "sky", text: "You have made a real start. Close the gaps below and you will be in good shape before the deadline." },
  { min: 35, id: "gaps", label: "Significant gaps", tone: "amber", text: "Several core safeguards are missing. Start with the top three items below; they reduce the most risk." },
  { min: 0, id: "exposed", label: "High exposure", tone: "rose", text: "Most of what the Act expects is not yet in place. That is common for small businesses, and it is fixable — begin with the top three items below." },
];

/** @param answers map of question id → answer id */
export function scoreAssessment(answers) {
  let earned = 0;
  let possible = 0;
  const gaps = [];
  for (const question of QUESTIONS) {
    const answer = ANSWERS.find((a) => a.id === answers[question.id]);
    if (!answer) continue;
    possible += question.weight;
    earned += question.weight * answer.score;
    if (answer.score < 1) gaps.push({ ...question, answer: answer.id, lost: question.weight * (1 - answer.score) });
  }
  const score = possible ? Math.round((earned / possible) * 100) : 0;
  gaps.sort((a, b) => b.lost - a.lost);
  return { score, band: BANDS.find((b) => score >= b.min), gaps, answered: Object.keys(answers).length, total: QUESTIONS.length };
}
