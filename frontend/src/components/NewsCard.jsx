import { ArrowUpRight } from "lucide-react";
import { timeAgo } from "../lib/format.js";
import { Badge } from "./ui/Layout.jsx";

export const TOPIC_TONES = { cybercrime: "rose", breach: "amber", ransomware: "violet", vulnerability: "sky", policy: "brand" };
export const TOPIC_LABELS = {
  cybercrime: "Cybercrime & fraud",
  breach: "Data breach",
  ransomware: "Ransomware & malware",
  vulnerability: "Vulnerability",
  policy: "Law & policy",
};

export function NewsCard({ item, now, compact = false }) {
  if (!/^https?:\/\//i.test(item.url || "")) return null; // only ever link out to real web addresses
  return (
    <article className="group relative flex h-full flex-col rounded-2xl border border-ink-200/80 bg-white p-5 shadow-card transition hover:border-brand-400/60 hover:shadow-lift dark:border-ink-800 dark:bg-ink-900">
      <div className="flex min-h-6 flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-500 dark:text-ink-400">
        <span className="font-semibold text-ink-700 dark:text-ink-200">{item.source}</span>
        {item.publishedAt && (
          <>
            <span aria-hidden="true">·</span>
            <time dateTime={item.publishedAt}>{timeAgo(item.publishedAt, now)}</time>
          </>
        )}
        {item.india && <Badge tone="neutral" className="!py-0.5">India</Badge>}
      </div>
      <h3 className="mt-2.5 font-display text-[1.05rem] leading-snug font-semibold">
        <a href={item.url} target="_blank" rel="noopener noreferrer nofollow" className="after:absolute after:inset-0 after:rounded-2xl hover:text-brand-700 dark:hover:text-brand-300">
          {item.title}
          <span className="sr-only"> (opens {item.source} in a new tab)</span>
        </a>
      </h3>
      {!compact && item.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{item.summary}</p>}
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        <div className="flex flex-wrap gap-1.5">
          {item.topics.slice(0, 2).map((topic) => (
            <Badge key={topic} tone={TOPIC_TONES[topic]}>{TOPIC_LABELS[topic]}</Badge>
          ))}
        </div>
        <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:text-brand-600" aria-hidden="true" />
      </div>
    </article>
  );
}

export function NewsSkeleton({ count = 6 }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="h-44 animate-pulse rounded-2xl border border-ink-200/80 bg-white p-5 dark:border-ink-800 dark:bg-ink-900" aria-hidden="true">
      <div className="h-3 w-1/3 rounded bg-ink-100 dark:bg-ink-800" />
      <div className="mt-4 h-4 w-full rounded bg-ink-100 dark:bg-ink-800" />
      <div className="mt-2 h-4 w-4/5 rounded bg-ink-100 dark:bg-ink-800" />
      <div className="mt-5 h-3 w-2/3 rounded bg-ink-100 dark:bg-ink-800" />
    </div>
  ));
}
