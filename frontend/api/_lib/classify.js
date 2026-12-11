// Sorts a headline into the topics shown as filters on the news page.
// Plain keyword matching: predictable, fast, and easy to tune.

const rx = (words) => new RegExp(`(?:^|[^a-z0-9])(?:${words.join("|")})(?![a-z0-9])`, "i");

export const TOPICS = [
  {
    id: "cybercrime",
    label: "Cybercrime & fraud",
    test: rx([
      "cyber ?crimes?", "cyber ?criminals?", "cyber ?fraud", "cyber[- ]?attacks?", "hack(?:ers?|ed|ing)", "fraud(?:s|sters?)?", "scam(?:s|mers?|med)?", "phishing", "smishing", "vishing",
      "digital arrest", "sextortion", "extortion", "arrest(?:s|ed)?", "police", "sentenced", "indicted", "charged", "convicted",
      "pleads? guilty", "money launder(?:ing|ed)", "mule accounts?", "sim swap(?:ping)?", "upi fraud", "investment scam", "romance scam",
      "pig butchering", "dark ?web", "darknet", "crypto(?:currency)? (?:theft|heist|scam)", "stolen funds", "duped", "cheated",
      "i4c", "interpol", "europol", "fbi", "cbi", "takedown", "seized", "busted", "raided", "racket", "ponzi", "fake call cent(?:re|er)s?",
      "call cent(?:re|er) (?:scam|fraud|racket)s?", "impersonat(?:e|es|ed|ing|ion)", "deepfake(?:s)?",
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
      "cryptominer", "cryptojacking", "malicious (?:code|app|apps|package|packages|extension|extensions|npm|pypi)", "supply[- ]chain attack",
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
  "jamtara", "mewat", "digital arrest", "uidai", "nasscom", "dsci", "irdai", "trai", "ncrp", "sim[- ]binding",
  "west bengal", "andhra pradesh", "chhattisgarh", "uttarakhand", "himachal", "kashmir", "goa", "chandigarh", "indore", "bhopal",
  "surat", "nagpur", "patna", "varanasi", "bhubaneswar", "kochi", "thiruvananthapuram", "visakhapatnam", "coimbatore", "ludhiana",
  "agra", "kanpur", "nashik", "thane", "ghaziabad", "faridabad", "ranchi", "raipur", "guwahati", "dehradun", "mysuru", "mangaluru",
  "vadodara", "rajkot", "amritsar", "jodhpur", "meerut", "prayagraj", "madurai", "vijayawada", "cyberabad",
  "sbi", "hdfc", "icici", "paytm", "phonepe", "enforcement directorate", "lok sabha", "rajya sabha", "sanchar saathi", "cyber cell",
]);

// Words that, on their own, mark a story as being about security or privacy.
// Used to pick the relevant stories out of outlets that also cover general
// news, where words like "police", "court" or "fine" prove nothing.
const CYBER_CORE = rx([
  "cyber[a-z-]*", "hack(?:s|er|ers|ed|ing)?", "infosec", "phishing", "smishing", "vishing",
  "malware", "ransomware", "spyware", "trojans?", "botnets?", "info-?stealers?", "backdoors?",
  "data breach(?:es)?", "data leak(?:s|ed)?", "breach(?:es|ed)?", "leaked", "stolen data", "data theft",
  "vulnerabilit(?:y|ies)", "cve-\\d{4}-\\d{3,7}", "zero[- ]days?", "exploit(?:s|ed|ing|ation)?", "flaws?", "security (?:patch|update|breach|incident|risk|researchers?|systems?|standards?|firm|team)",
  "encryption", "encrypted", "quantum-safe", "passwords?", "passkeys?", "two-factor", "2fa", "mfa", "otp", "ddos", "spoof(?:ing|ed)?",
  "digital arrest", "online (?:fraud|scam)s?", "upi fraud", "sim swap(?:ping)?", "kyc fraud", "fake apk", "apk", "mule accounts?",
  "scam(?:s|mers?)?", "fraudsters?", "deepfakes?", "dark ?web", "darknet", "identity theft", "impersonat(?:e|es|ed|ing|ion)",
  "data protection", "dpdp", "privacy", "personal data", "surveillance", "cert-in", "i4c", "threat actors?", "nation-state", "espionage",
]);

/**
 * @param hint  topic id for stories that come from a single-topic feed
 *
 * A story counts as India news only when its own text says so. Indian
 * publishers cover plenty of foreign incidents, so where the publisher is
 * based proves nothing about the story.
 */
export function classify({ title = "", summary = "", categories = [] }, hint) {
  // Topics come from the story's own words. A publisher's section names are
  // left out: a site that files everything under "Cyber Crime" would otherwise
  // turn every patch notice into a crime story.
  const haystack = `${title} ${summary}`;
  const topics = TOPICS.filter((t) => t.test.test(haystack)).map((t) => t.id);
  if (hint && TOPICS.some((t) => t.id === hint) && !topics.includes(hint)) topics.unshift(hint);
  const india = INDIA.test(`${haystack} ${categories.join(" ")}`);
  const relevant = CYBER_CORE.test(haystack);
  return { topics, india, relevant };
}
