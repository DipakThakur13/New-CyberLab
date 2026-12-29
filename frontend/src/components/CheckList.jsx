import { useState } from "react";
import { Check, ChevronDown, CircleCheck, CircleX, Copy, Info, TriangleAlert } from "lucide-react";
import { cx } from "../lib/format.js";
import { fixSnippetFor } from "../lib/fixes.js";
import { Card } from "./ui/Layout.jsx";

export const STATUS = {
  fail: { Icon: CircleX, color: "text-rose-600 dark:text-rose-400", label: "Problem" },
  warn: { Icon: TriangleAlert, color: "text-amber-500 dark:text-amber-400", label: "Needs attention" },
  pass: { Icon: CircleCheck, color: "text-emerald-600 dark:text-emerald-400", label: "Good" },
  info: { Icon: Info, color: "text-ink-400", label: "Note" },
};

function FixSnippet({ snippet }) {
  const [tabIndex, setTabIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const active = snippet.tabs[tabIndex] || snippet.tabs[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div className="mt-2.5 overflow-hidden rounded-xl border border-ink-200 bg-ink-50 dark:border-white/10 dark:bg-ink-950/70 print:mt-1.5 print:rounded print:border-ink-200 print:bg-ink-50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-200 px-3 py-1.5 dark:border-white/10 print:py-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[0.72rem] font-semibold text-ink-600 dark:text-ink-300" data-print-muted>{snippet.title}</span>
          {snippet.tabs.length > 1 && (
            <div className="ml-1 flex flex-wrap gap-1 print:hidden" role="group" aria-label="Configuration format">
              {snippet.tabs.map((tab, index) => (
                <button
                  key={tab.label}
                  type="button"
                  aria-pressed={index === tabIndex}
                  onClick={() => setTabIndex(index)}
                  className={cx(
                    "rounded px-2 py-0.5 text-[0.7rem] font-semibold transition",
                    index === tabIndex
                      ? "bg-brand-600 text-white"
                      : "bg-white text-ink-600 hover:bg-ink-100 dark:bg-white/10 dark:text-ink-200 dark:hover:bg-white/15",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={copy}
          className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[0.72rem] font-semibold text-brand-700 hover:bg-brand-50 print:hidden dark:text-brand-300 dark:hover:bg-white/10"
        >
          {copied ? <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre className="overflow-x-auto px-3 py-2 font-mono text-[0.75rem] leading-relaxed whitespace-pre-wrap text-ink-800 dark:text-ink-100 print:py-1 print:text-[7pt]">{active.code}</pre>
      {snippet.note && (
        <p data-print-muted className="border-t border-ink-200 px-3 py-2 text-[0.8rem] leading-relaxed text-ink-600 dark:border-white/10 dark:text-ink-300 print:py-1 print:text-[7pt]">
          <strong className="font-semibold text-ink-900 dark:text-ink-100">Before you paste:</strong> {snippet.note}
        </p>
      )}
    </div>
  );
}

/** One finding. Opens to show why it matters, how to fix it, optional copyable snippet and legal ref. */
export function CheckRow({ check, domain, technical }) {
  const { Icon, color, label } = STATUS[check.status] || STATUS.info;
  const tone = STATUS[check.status] ? check.status : "info";
  const snippet = domain ? fixSnippetFor(check, { domain, technical }) : null;
  const hasMore = check.why || check.fix || check.law || snippet;
  return (
    <details data-print-row className="group border-b border-ink-100 last:border-b-0 dark:border-white/10">
      <summary className="flex items-start gap-3 px-5 py-4 sm:px-6">
        <Icon data-print-status={tone} className={cx("mt-0.5 h-5 w-5 shrink-0 print:h-4 print:w-4", color)} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-3">
            <span data-print-title className="font-semibold tracking-tight text-ink-950 dark:text-white">{check.title}</span>
            <span data-print-pill={tone} className="sr-only print:not-sr-only print:inline-block">{label}</span>
          </span>
          <span className="mt-0.5 block text-[0.95rem] leading-relaxed text-ink-600 print:text-[8.4pt] print:leading-snug dark:text-ink-300">{check.summary}</span>
        </span>
        {hasMore && <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition group-open:rotate-180" aria-hidden="true" />}
      </summary>
      {hasMore && (
        <div data-print-row-body className="space-y-2 px-5 pb-5 pl-[3.25rem] text-[0.95rem] leading-relaxed text-ink-600 sm:px-6 sm:pl-[3.5rem] dark:text-ink-300">
          {check.why && <p data-print-muted><strong className="font-semibold text-ink-900 dark:text-ink-100">Why it matters:</strong> {check.why}</p>}
          {check.fix && <p data-print-muted><strong data-print-accent className="font-semibold text-brand-600 dark:text-brand-300">How to fix:</strong> {check.fix}</p>}
          {snippet && <FixSnippet snippet={snippet} />}
          {check.law && <p data-print-muted className="text-sm text-ink-500 print:text-[7.5pt] dark:text-ink-400"><strong className="font-semibold">Reference:</strong> {check.law}</p>}
        </div>
      )}
    </details>
  );
}

/** `note` is one plain sentence shown under the heading, for example which domain the group was checked for. */
export function CheckGroup({ title, icon: Icon, checks, domain, technical, note }) {
  if (!checks.length) return null;
  return (
    <Card data-print-section className="overflow-hidden">
      <h3 className="flex items-center gap-2.5 border-b border-ink-100 bg-ink-50/70 px-5 py-4 text-base font-semibold sm:px-6 dark:border-white/10 dark:bg-white/[0.03]">
        {Icon && <Icon data-print-accent className="h-4 w-4 text-brand-600 dark:text-brand-300" aria-hidden="true" />} {title}
      </h3>
      {note && (
        <p data-print-muted className="border-b border-ink-100 px-5 py-3 text-sm leading-relaxed text-ink-600 sm:px-6 dark:border-white/10 dark:text-ink-300 print:px-2 print:py-1 print:text-[8pt]">
          {note}
        </p>
      )}
      {checks.map((check) => (
        <CheckRow key={check.id} check={check} domain={domain} technical={technical} />
      ))}
    </Card>
  );
}
