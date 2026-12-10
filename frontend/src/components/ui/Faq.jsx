import { ChevronDown } from "lucide-react";

/** Accessible accordion built on <details>, so it works without JavaScript. */
export function Faq({ items }) {
  return (
    <div className="divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-white dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900">
      {items.map((item) => (
        <details key={item.q} className="group px-5 sm:px-6">
          <summary className="flex items-start justify-between gap-4 py-5 text-left font-display text-lg font-semibold text-ink-900 dark:text-white">
            <span>{item.q}</span>
            <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-ink-400 transition group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="pb-6 leading-relaxed text-ink-600 dark:text-ink-300">{item.a}</div>
        </details>
      ))}
    </div>
  );
}

/** schema.org FAQPage data for search engines. */
export function faqJsonLd(items) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
