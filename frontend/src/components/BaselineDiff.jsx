import { useEffect, useState } from "react";
import { Bookmark, CheckCircle2, Trash2, TrendingUp } from "lucide-react";
import { clearBaseline, diffSnapshots, loadBaseline, saveBaseline } from "../lib/baseline.js";
import { formatDate } from "../lib/format.js";
import { Button } from "./ui/Button.jsx";
import { Badge, Card } from "./ui/Layout.jsx";

/** Explicit opt-in baseline comparison stored strictly in the visitor's browser. */
export function BaselineDiff({ kind, domain, current }) {
  const [saved, setSaved] = useState(null);

  useEffect(() => {
    setSaved(domain ? loadBaseline(kind, domain) : null);
  }, [kind, domain]);

  if (!domain || !current) return null;
  const diff = saved ? diffSnapshots(saved, current) : null;

  const save = () => {
    if (saveBaseline(kind, domain, current)) setSaved(current);
  };
  const remove = () => {
    clearBaseline(kind, domain);
    setSaved(null);
  };

  if (!saved) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-ink-300 px-5 py-3.5 text-sm print:hidden dark:border-white/15">
        <p className="text-ink-600 dark:text-ink-300">
          Planning to fix issues with your team? Save this baseline in your browser to compare after a re-check.
        </p>
        <Button variant="outline" size="sm" onClick={save}>
          <Bookmark className="h-4 w-4" aria-hidden="true" /> Save baseline
        </Button>
      </div>
    );
  }

  return (
    <Card data-print-card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-ink-950 dark:text-white" data-print-title>
            <TrendingUp className="h-4 w-4 text-brand-600 dark:text-brand-300" data-print-accent aria-hidden="true" />
            Progress since {formatDate(saved.checkedAt, "short")}
          </p>
          <p className="mt-1 text-sm text-ink-600 dark:text-ink-300" data-print-muted>
            {saved.label ? `${saved.label} (${saved.score}/${saved.total})` : `${saved.score}/${saved.total}`}
            {" → "}
            <strong className="font-semibold text-ink-950 dark:text-white" data-print-title>
              {current.label ? `${current.label} (${current.score}/${current.total})` : `${current.score}/${current.total}`}
            </strong>
            {diff.scoreDelta !== null && diff.scoreDelta !== 0 && (
              <span className="ml-2 font-semibold">
                ({diff.scoreDelta > 0 ? `+${diff.scoreDelta}` : diff.scoreDelta})
              </span>
            )}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={save}>
            <Bookmark className="h-4 w-4" aria-hidden="true" /> Update baseline
          </Button>
          <Button variant="ghost" size="sm" onClick={remove}>
            <Trash2 className="h-4 w-4" aria-hidden="true" /> Clear
          </Button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Badge tone="emerald" data-print-pill="pass"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> {diff.fixed.length} fixed</Badge>
        <Badge tone="amber" data-print-pill="warn">{diff.stillOpen.length} still open</Badge>
        {diff.newIssues.length > 0 && <Badge tone="rose" data-print-pill="fail">{diff.newIssues.length} new issue{diff.newIssues.length > 1 ? "s" : ""}</Badge>}
      </div>

      {(diff.fixed.length > 0 || diff.newIssues.length > 0) && (
        <div className="mt-3 space-y-1 text-xs leading-relaxed text-ink-600 dark:text-ink-300" data-print-muted>
          {diff.fixed.length > 0 && <p><strong className="text-emerald-700 dark:text-emerald-300">Fixed:</strong> {diff.fixed.join(", ")}</p>}
          {diff.newIssues.length > 0 && <p><strong className="text-rose-700 dark:text-rose-300">New:</strong> {diff.newIssues.join(", ")}</p>}
        </div>
      )}
    </Card>
  );
}
