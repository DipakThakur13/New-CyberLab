// The publishers CyberLab's news page reads from. Each address is a public RSS
// or Atom feed that the publisher offers for exactly this purpose. To add or
// remove a source, edit this list and redeploy.
//
//   urls     one or more feeds from the same publisher. An entry can be a plain
//            address, or { url, topic } when the feed is about a single topic
//            (the topic ids are in classify.js).
//   region   where the publisher is based. Shown in the publisher list only;
//            whether a story is "India news" is decided from its own text.
//   focused  false = the outlet also covers other subjects; only its stories
//            that are clearly about security or privacy are kept.
//   max      optional cap on how many stories one publisher may contribute
//            (default 25), so a busy feed cannot crowd out the others.
//
// Every address below was fetched and parsed successfully on 11 December 2026.

const ETCISO = "https://ciso.economictimes.indiatimes.com/rss";

export const FEEDS = [
  // ---- India -----------------------------------------------------------------
  {
    id: "the420",
    name: "The420.in",
    site: "https://the420.in",
    region: "india",
    focused: true,
    // The cyber-crime section only; the feed holds ten stories a page, so read two pages.
    urls: ["https://the420.in/category/cyber-crime/feed/", "https://the420.in/category/cyber-crime/feed/?paged=2"],
  },
  {
    id: "etciso",
    name: "ETCISO",
    site: "https://ciso.economictimes.indiatimes.com",
    region: "india",
    focused: true,
    max: 30,
    urls: [
      `${ETCISO}/topstories`,
      { url: `${ETCISO}/cybercrime-fraud`, topic: "cybercrime" },
      { url: `${ETCISO}/data-breaches`, topic: "breach" },
      { url: `${ETCISO}/grc`, topic: "policy" },
    ],
  },
  { id: "medianama", name: "MediaNama", site: "https://www.medianama.com", region: "india", focused: false, urls: ["https://www.medianama.com/feed/"] },

  // ---- Global ----------------------------------------------------------------
  { id: "thehackernews", name: "The Hacker News", site: "https://thehackernews.com", region: "global", focused: true, urls: ["https://feeds.feedburner.com/TheHackersNews"] },
  { id: "bleepingcomputer", name: "BleepingComputer", site: "https://www.bleepingcomputer.com", region: "global", focused: true, urls: ["https://www.bleepingcomputer.com/feed/"] },
  { id: "krebs", name: "Krebs on Security", site: "https://krebsonsecurity.com", region: "global", focused: true, urls: ["https://krebsonsecurity.com/feed/"] },
  { id: "therecord", name: "The Record", site: "https://therecord.media", region: "global", focused: true, urls: ["https://therecord.media/feed"] },
  { id: "securityweek", name: "SecurityWeek", site: "https://www.securityweek.com", region: "global", focused: true, urls: ["https://www.securityweek.com/feed/"] },
  { id: "darkreading", name: "Dark Reading", site: "https://www.darkreading.com", region: "global", focused: true, urls: ["https://www.darkreading.com/rss.xml"] },
  { id: "helpnetsecurity", name: "Help Net Security", site: "https://www.helpnetsecurity.com", region: "global", focused: true, urls: ["https://www.helpnetsecurity.com/feed/"] },
  { id: "cisa", name: "CISA Advisories", site: "https://www.cisa.gov", region: "global", focused: true, max: 8, urls: ["https://www.cisa.gov/cybersecurity-advisories/all.xml"] },
];
