import { Plus } from "lucide-react";

/** Accessible accordion built on <details>, so it works without JavaScript. */
export function Faq({ items }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <details key={item.q} className="group rounded-2xl border border-ink-200/70 bg-white px-5 shadow-card open:shadow-lift sm:px-7 dark:border-white/10 dark:bg-ink-900">
          <summary className="flex items-start justify-between gap-4 py-5 text-left font-display text-lg font-semibold tracking-tight text-ink-950 dark:text-white">
            <span>{item.q}</span>
            <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ink-100 text-ink-600 transition duration-300 group-open:rotate-45 dark:bg-white/10 dark:text-ink-200">
              <Plus className="h-4 w-4" aria-hidden="true" />
            </span>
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
