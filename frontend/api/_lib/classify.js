// Sorts a headline into the topics shown as filters on the news page.
// Plain keyword matching: predictable, fast, and easy to tune.

const rx = (words) => new RegExp(`(?:^|[^a-z0-9])(?:${words.join("|")})(?![a-z0-9])`, "i");

export const TOPICS = [
  {
    id: "cybercrime",
    label: "Cybercrime & fraud",
    test: rx([
      "cyber ?crimes?", "cyber ?criminals?", "cyber ?fraud", "fraud(?:s|sters?)?", "scam(?:s|mers?|med)?", "phishing", "smishing", "vishing",
      "digital arrest", "sextortion", "extortion", "arrest(?:s|ed)?", "police", "sentenced", "indicted", "charged", "convicted",
      "pleads? guilty", "money launder(?:ing|ed)", "mule accounts?", "sim swap(?:ping)?", "upi fraud", "investment scam", "romance scam",
      "pig butchering", "dark ?web", "darknet", "crypto(?:currency)? (?:theft|heist|scam)", "stolen funds", "duped", "cheated",
      "i4c", "interpol", "europol", "fbi", "cbi", "takedown", "seized", "busted", "racket", "impersonat(?:e|es|ed|ing|ion)", "deepfake(?:s)?",
    ]),
  },
  {
    id: "breach",
    label: "Data breaches",
    test: rx([
      "data breach(?:es)?", "breach(?:es|ed)?", "data leak(?:s|ed)?", "leak(?:s|ed)?", "exposed", "exposes", "exposure", "stolen data",
      "data theft", "records (?:stolen|leaked|exposed)", "compromised", "unauthori[sz]ed access", "hacked", "data dump",
      "customer data", "personal data (?:of|stolen|leaked)", "credentials? (?:stolen|leaked|exposed)",
    ]),
  },
  {
    id: "ransomware",
    label: "Ransomware & malware",
    test: rx([
      "ransomware", "malware", "trojan(?:s)?", "botnet(?:s)?", "info-?stealer(?:s)?", "stealer", "spyware", "backdoor(?:s|ed)?",
      "worm", "wiper", "rootkit", "keylogger", "remote access trojan", "lockbit", "akira", "blackcat", "clop",
      "cryptominer", "cryptojacking", "malicious (?:app|apps|package|packages|extension|extensions|npm|pypi)", "supply[- ]chain attack",
    ]),
  },
  {
    id: "vulnerability",
    label: "Vulnerabilities & patches",
    test: rx([
      "cve-\\d{4}-\\d{3,7}", "vulnerabilit(?:y|ies)", "zero[- ]day(?:s)?", "0-day", "patch(?:es|ed)?", "patch tuesday", "exploit(?:s|ed|ation)?",
      "rce", "remote code execution", "privilege escalation", "flaw(?:s)?", "security (?:update|updates|advisory|advisories|bulletin)",
      "advisory", "kev", "actively exploited", "proof[- ]of[- ]concept", "auth(?:entication)? bypass", "sql injection", "xss",
    ]),
  },
  {
    id: "policy",
    label: "Law & policy",
    test: rx([
      "dpdp", "data protection", "privacy (?:law|bill|act|rules|policy|regulation)", "regulat(?:ion|ions|or|ors|ory)", "compliance",
      "cert-in", "meity", "rbi", "sebi", "trai", "irdai", "gdpr", "data protection board", "it act", "it rules", "guidelines",
      "legislation", "fined", "fine of", "penalt(?:y|ies)", "lawsuit", "court", "supreme court", "high court", "ftc",
      "consent manager", "data locali[sz]ation", "surveillance law", "ai act",
    ]),
  },
];

const INDIA = rx([
  "india(?:n|ns|'s)?", "bharat", "delhi", "mumbai", "bengaluru", "bangalore", "hyderabad", "chennai", "kolkata", "pune", "noida",
  "gurugram", "gurgaon", "ahmedabad", "jaipur", "lucknow", "kerala", "karnataka", "maharashtra", "telangana", "tamil nadu",
  "gujarat", "uttar pradesh", "haryana", "punjab", "bihar", "jharkhand", "odisha", "assam", "rajasthan", "madhya pradesh",
  "cert-in", "meity", "rbi", "sebi", "npci", "upi", "aadhaar", "i4c", "cbi", "dpdp", "crore", "lakh", "₹", "rs\\.?", "rupees?",
  "jamtara", "mewat", "digital arrest", "uidai", "nasscom", "dsci", "irdai", "trai",
]);

const GENERIC_SECURITY = rx([
  "cyber[a-z]*", "hack(?:s|er|ers|ed|ing)?", "infosec", "security (?:breach|incident|flaw|risk|researchers?|firm|team)",
  "encryption", "encrypted", "password(?:s)?", "passkey(?:s)?", "two-factor", "2fa", "mfa", "ddos", "spoof(?:ing|ed)?",
  "privacy", "surveillance", "threat actors?", "apt\\d*", "nation-state", "espionage", "otp", "kyc fraud", "identity theft",
]);

export function classify({ title = "", summary = "", categories = [] }, feed = {}) {
  const haystack = `${title} ${summary} ${categories.join(" ")}`;
  const topics = TOPICS.filter((t) => t.test.test(haystack)).map((t) => t.id);
  const india = feed.region === "india" || INDIA.test(haystack);
  const relevant = topics.length > 0 || GENERIC_SECURITY.test(haystack);
  return { topics, india, relevant };
}
