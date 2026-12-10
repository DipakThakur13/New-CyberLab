// The publishers CyberLab's news page reads from. Each entry is a public RSS
// or Atom feed. To add or remove a source, edit this list and redeploy.
//
//   region   "india" marks every story from that publisher as India news.
//   focused  false = a general tech/policy outlet; only its stories that look
//            security-related are kept.

export const FEEDS = [
  // ---- India -----------------------------------------------------------------
  { id: "the420", name: "The420.in", site: "https://the420.in", url: "https://the420.in/feed/", region: "india", focused: true },
  { id: "etciso", name: "ETCISO", site: "https://ciso.economictimes.indiatimes.com", url: "https://ciso.economictimes.indiatimes.com/rss/topstories", region: "india", focused: true },
  { id: "medianama", name: "MediaNama", site: "https://www.medianama.com", url: "https://www.medianama.com/feed/", region: "india", focused: false },

  // ---- Global ----------------------------------------------------------------
  { id: "thehackernews", name: "The Hacker News", site: "https://thehackernews.com", url: "https://feeds.feedburner.com/TheHackersNews", region: "global", focused: true },
  { id: "bleepingcomputer", name: "BleepingComputer", site: "https://www.bleepingcomputer.com", url: "https://www.bleepingcomputer.com/feed/", region: "global", focused: true },
  { id: "krebs", name: "Krebs on Security", site: "https://krebsonsecurity.com", url: "https://krebsonsecurity.com/feed/", region: "global", focused: true },
  { id: "therecord", name: "The Record", site: "https://therecord.media", url: "https://therecord.media/feed", region: "global", focused: true },
  { id: "securityweek", name: "SecurityWeek", site: "https://www.securityweek.com", url: "https://www.securityweek.com/feed/", region: "global", focused: true },
  { id: "darkreading", name: "Dark Reading", site: "https://www.darkreading.com", url: "https://www.darkreading.com/rss.xml", region: "global", focused: true },
  { id: "helpnetsecurity", name: "Help Net Security", site: "https://www.helpnetsecurity.com", url: "https://www.helpnetsecurity.com/feed/", region: "global", focused: true },
  { id: "cisa", name: "CISA Advisories", site: "https://www.cisa.gov", url: "https://www.cisa.gov/cybersecurity-advisories/all.xml", region: "global", focused: true },
];
