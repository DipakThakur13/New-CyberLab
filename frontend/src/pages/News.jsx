import { useMemo, useState } from "react";
import { Link } from "react-router";
import { CircleAlert, PhoneCall, RefreshCw, Search, X } from "lucide-react";
import { NewsCard, NewsSkeleton } from "../components/NewsCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Card, Container, PageHero, Section } from "../components/ui/Layout.jsx";
import { useQueryParams } from "../hooks/useHydrated.js";
import { useNews } from "../hooks/useNews.js";
import { useNow } from "../hooks/useNow.js";
import { cx, timeAgo } from "../lib/format.js";
import { Seo } from "../lib/head.jsx";

const TOPICS = [
  { id: "", label: "All news" },
  { id: "cybercrime", label: "Cybercrime & fraud" },
  { id: "breach", label: "Data breaches" },
  { id: "ransomware", label: "Ransomware & malware" },
  { id: "vulnerability", label: "Vulnerabilities" },
  { id: "policy", label: "Law & policy" },
];
const PAGE_SIZE = 24;

function Chip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cx(
        "rounded-full border px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition",
        active
          ? "border-ink-900 bg-ink-900 text-white dark:border-brand-500 dark:bg-brand-500 dark:text-ink-950"
          : "border-ink-200 bg-white text-ink-700 hover:border-ink-400 dark:border-ink-700 dark:bg-ink-900 dark:text-ink-200 dark:hover:border-ink-500",
      )}
    >
      {children}
    </button>
  );
}

export default function News() {
  const { status, data, reload } = useNews();
  const now = useNow(60_000);
  const [params, setParams] = useQueryParams();
  const [visible, setVisible] = useState(PAGE_SIZE);

  const topic = TOPICS.some((t) => t.id === params.get("topic")) ? params.get("topic") : "";
  const region = params.get("region") === "india" ? "india" : "";
  const source = params.get("source") || "";
  const query = params.get("q") || "";

  const update = (changes) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true, preventScrollReset: true });
    setVisible(PAGE_SIZE);
  };

  const items = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return (data?.items || []).filter((item) => {
      if (topic && !item.topics.includes(topic)) return false;
      if (region === "india" && !item.india) return false;
      if (source && item.sourceId !== source) return false;
      if (words.length) {
        const text = `${item.title} ${item.summary} ${item.source}`.toLowerCase();
        if (!words.every((word) => text.includes(word))) return false;
      }
      return true;
    });
  }, [data, topic, region, source, query]);

  const sources = (data?.sources || []).filter((s) => s.ok && s.count > 0);
  const filtered = Boolean(topic || region || source || query);

  return (
    <>
      <Seo
        title="Cyber news: cybercrime, data breaches and security alerts"
        description="Live cybercrime and cyber security news from India and around the world: fraud and scams, data breaches, ransomware, new vulnerabilities and data protection law. Updated through the day from trusted publishers."
      />
      <PageHero
        eyebrow="Cyber news"
        title="Cybercrime and security news, as it happens"
        lead="Headlines from trusted security publishers in India and worldwide, sorted into topics. Each story opens on the publisher’s own site."
      />

      <Section className="!pt-10">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_18rem]">
            <div className="min-w-0">
              {/* Filters */}
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <label htmlFor="news-search" className="sr-only">Search the news</label>
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-400" aria-hidden="true" />
                    <input
                      id="news-search"
                      type="search"
                      value={query}
                      onChange={(event) => update({ q: event.target.value })}
                      placeholder="Search headlines, e.g. UPI, ransomware, Aadhaar"
                      className="field !pl-10"
                      maxLength={80}
                    />
                  </div>
                  <div>
                    <label htmlFor="news-source" className="sr-only">Publisher</label>
                    <select id="news-source" className="field sm:w-52" value={source} onChange={(event) => update({ source: event.target.value })}>
                      <option value="">All publishers</option>
                      {sources.map((s) => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter by topic">
                  {TOPICS.map((t) => (
                    <Chip key={t.id || "all"} active={topic === t.id} onClick={() => update({ topic: t.id })}>{t.label}</Chip>
                  ))}
                  <span className="mx-1 hidden w-px self-stretch bg-ink-200 sm:block dark:bg-ink-800" aria-hidden="true" />
                  <Chip active={region === "india"} onClick={() => update({ region: region ? "" : "india" })}>India only</Chip>
                </div>
              </div>

              {/* Status line */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-500 dark:text-ink-400" aria-live="polite">
                <p>
                  {status === "loading" && !data && "Loading the latest headlines…"}
                  {data && (
                    <>
                      <span className="font-semibold text-ink-800 dark:text-ink-100">{items.length}</span> {items.length === 1 ? "story" : "stories"}
                      {filtered && " match your filters"}
                      {data.updatedAt && now && <> · updated {timeAgo(data.updatedAt, now)}</>}
                      {data.stale && " (showing the last saved list)"}
                    </>
                  )}
                </p>
                <div className="flex items-center gap-3">
                  {filtered && (
                    <button type="button" onClick={() => { setParams({}, { replace: true, preventScrollReset: true }); setVisible(PAGE_SIZE); }} className="inline-flex items-center gap-1 font-semibold text-ink-700 hover:text-ink-950 dark:text-ink-200 dark:hover:text-white">
                      <X className="h-3.5 w-3.5" aria-hidden="true" /> Clear filters
                    </button>
                  )}
                  <button type="button" onClick={reload} disabled={status === "loading"} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:text-brand-800 disabled:opacity-50 dark:text-brand-300">
                    <RefreshCw className={cx("h-3.5 w-3.5", status === "loading" && "animate-spin")} aria-hidden="true" /> Refresh
                  </button>
                </div>
              </div>

              {/* Results */}
              <div className="mt-5 grid gap-5 sm:grid-cols-2" aria-busy={status === "loading"}>
                {status === "loading" && !data && <NewsSkeleton count={8} />}
                {items.slice(0, visible).map((item) => (
                  <NewsCard key={item.id} item={item} now={now} />
                ))}
              </div>

              {status === "error" && !data && (
                <Card className="mt-2 p-8 text-center">
                  <CircleAlert className="mx-auto h-8 w-8 text-amber-500" aria-hidden="true" />
                  <h2 className="mt-3 text-xl font-bold">The news feed is not available right now</h2>
                  <p className="mx-auto mt-2 max-w-md text-ink-600 dark:text-ink-300">
                    We could not reach the publishers. This usually clears up in a few minutes.
                  </p>
                  <Button variant="outline" className="mt-5" onClick={reload}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
                  </Button>
                </Card>
              )}

              {data && items.length === 0 && (
                <Card className="mt-2 p-8 text-center">
                  <h2 className="text-xl font-bold">No stories match those filters</h2>
                  <p className="mt-2 text-ink-600 dark:text-ink-300">Try a different topic or clear the search.</p>
                </Card>
              )}

              {items.length > visible && (
                <div className="mt-8 text-center">
                  <Button variant="outline" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
                    Show more stories ({items.length - visible} left)
                  </Button>
                </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-5">
              <Card className="border-rose-200 bg-rose-50 p-5 dark:border-rose-500/30 dark:bg-rose-500/10">
                <PhoneCall className="h-5 w-5 text-rose-600 dark:text-rose-300" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-bold">Lost money to online fraud?</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-700 dark:text-ink-200">
                  Call <a href="tel:1930" className="font-bold underline underline-offset-2">1930</a>, India’s national cybercrime helpline, straight away.
                  Then file a complaint at{" "}
                  <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">cybercrime.gov.in</a>.
                  Reporting in the first hours gives the best chance of freezing the money.
                </p>
              </Card>

              <Card className="p-5">
                <h2 className="text-lg font-bold">Could this happen to you?</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                  Most of these stories start with something small: an outdated plugin, a missing email record, a reused password. See what is visible about your business.
                </p>
                <Button to="/free-check" size="sm" className="mt-4 w-full">Run the free check</Button>
              </Card>

              {data?.sources?.length > 0 && (
                <Card className="p-5">
                  <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase dark:text-ink-400">Publishers</h2>
                  <ul className="mt-3 space-y-2 text-sm">
                    {data.sources.map((s) => (
                      <li key={s.id} className="flex items-center justify-between gap-2">
                        <a href={s.site} target="_blank" rel="noopener noreferrer nofollow" className="truncate text-ink-700 hover:text-brand-700 dark:text-ink-200 dark:hover:text-brand-300">
                          {s.name}
                        </a>
                        <span className={cx("shrink-0 text-xs", s.ok ? "text-ink-500 dark:text-ink-400" : "text-amber-700 dark:text-amber-400")}>
                          {s.ok ? `${s.count}` : "unavailable"}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-4 text-xs leading-relaxed text-ink-500 dark:text-ink-400">
                    Headlines and excerpts belong to their publishers and link to the original articles. CyberLab does not write or endorse them.
                  </p>
                </Card>
              )}

              <p className="px-1 text-xs leading-relaxed text-ink-500 dark:text-ink-400">
                Looking for our own guides? Read <Link to="/articles" className="link">CyberLab Insights</Link>.
              </p>
            </aside>
          </div>
        </Container>
      </Section>
    </>
  );
}
