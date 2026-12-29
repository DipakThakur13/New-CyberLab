// "shop.example.co.in" → "example.co.in": the part of a hostname that someone
// actually registered. Pure JavaScript, shared by the server functions and the
// link checker in the browser.
//
// A complete answer needs the full Public Suffix List (thousands of entries).
// This short list covers the suffixes Indian businesses and their visitors
// meet in practice; anything else falls back to the last two labels.
const TWO_LEVEL = new Set([
  "co.in", "com.in", "net.in", "org.in", "gen.in", "firm.in", "ind.in", "ac.in", "edu.in", "res.in", "gov.in", "nic.in", "mil.in", "bank.in", "fin.in",
  "info.in", "biz.in", "pro.in", "coop.in", "int.in", "internet.in", "io.in", "ai.in", "me.in", "tv.in", "travel.in", "post.in", "ernet.in",
  "co.ae", "com.qa", "com.kw", "com.om", "com.bh",
  "co.uk", "org.uk", "ac.uk", "gov.uk", "me.uk", "ltd.uk", "plc.uk",
  "com.au", "net.au", "org.au", "edu.au", "gov.au",
  "co.nz", "org.nz", "co.za", "org.za", "co.jp", "ne.jp", "or.jp", "co.kr", "or.kr",
  "com.sg", "com.my", "com.hk", "com.cn", "com.tw", "com.br", "com.mx", "com.ar", "com.tr", "com.sa", "com.eg",
  "com.pk", "com.bd", "com.np", "com.lk", "com.ph", "com.vn", "co.id", "co.th", "co.il", "co.ke", "com.ng", "com.gh",
]);

export function registrableDomain(hostname) {
  const labels = String(hostname || "").toLowerCase().replace(/\.$/, "").split(".").filter(Boolean);
  if (labels.length <= 2) return labels.join(".");
  const lastTwo = labels.slice(-2).join(".");
  return TWO_LEVEL.has(lastTwo) ? labels.slice(-3).join(".") : lastTwo;
}

export const sameSite = (a, b) => registrableDomain(a) !== "" && registrableDomain(a) === registrableDomain(b);
