import { ChevronDown, CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react";
import { cx } from "../lib/format.js";
import { Card } from "./ui/Layout.jsx";

export const STATUS = {
  fail: { Icon: CircleX, color: "text-rose-600 dark:text-rose-400", label: "Problem" },
  warn: { Icon: TriangleAlert, color: "text-amber-500 dark:text-amber-400", label: "Needs attention" },
  pass: { Icon: CircleCheck, color: "text-emerald-600 dark:text-emerald-400", label: "Good" },
  info: { Icon: Info, color: "text-ink-400", label: "Note" },
};

/** One finding. Opens to show why it matters, how to fix it and, where given, the part of the law behind it. */
export function CheckRow({ check }) {
  const { Icon, color, label } = STATUS[check.status] || STATUS.info;
  const hasMore = check.why || check.fix || check.law;
  return (
    <details className="group border-b border-ink-100 last:border-b-0 dark:border-white/10">
      <summary className="flex items-start gap-3 px-5 py-4 sm:px-6">
        <Icon className={cx("mt-0.5 h-5 w-5 shrink-0", color)} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold tracking-tight text-ink-950 dark:text-white">
            {check.title} <span className="sr-only">— {label}</span>
          </span>
          <span className="mt-0.5 block text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{check.summary}</span>
        </span>
        {hasMore && <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition group-open:rotate-180" aria-hidden="true" />}
      </summary>
      {hasMore && (
        <div className="space-y-2 px-5 pb-5 pl-[3.25rem] text-[0.95rem] leading-relaxed text-ink-600 sm:px-6 sm:pl-[3.5rem] dark:text-ink-300">
          {check.why && <p><strong className="font-semibold text-ink-900 dark:text-ink-100">Why it matters:</strong> {check.why}</p>}
          {check.fix && <p><strong className="font-semibold text-brand-600 dark:text-brand-300">How to fix:</strong> {check.fix}</p>}
          {check.law && <p className="text-sm text-ink-500 dark:text-ink-400">Where the law says so: {check.law}</p>}
        </div>
      )}
    </details>
  );
}

export function CheckGroup({ title, icon: Icon, checks }) {
  if (!checks.length) return null;
  return (
    <Card className="overflow-hidden">
      <h3 className="flex items-center gap-2.5 border-b border-ink-100 bg-ink-50/70 px-5 py-4 text-base font-semibold sm:px-6 dark:border-white/10 dark:bg-white/[0.03]">
        {Icon && <Icon className="h-4 w-4 text-brand-600 dark:text-brand-300" aria-hidden="true" />} {title}
      </h3>
      {checks.map((check) => (
        <CheckRow key={check.id} check={check} />
      ))}
    </Card>
  );
}
