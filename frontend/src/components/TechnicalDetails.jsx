import { Terminal } from "lucide-react";
import { formatDate } from "../lib/format.js";
import { Card } from "./ui/Layout.jsx";

const HEADER_LABELS = [
  ["strict-transport-security", "Strict-Transport-Security"],
  ["content-security-policy", "Content-Security-Policy"],
  ["x-frame-options", "X-Frame-Options"],
  ["x-content-type-options", "X-Content-Type-Options"],
  ["referrer-policy", "Referrer-Policy"],
  ["permissions-policy", "Permissions-Policy"],
  ["cross-origin-opener-policy", "Cross-Origin-Opener-Policy"],
  ["server", "Server"],
];

/** Collapsible raw DNS and HTTP header snapshot for developers and IT vendors. */
export function TechnicalDetails({ technical }) {
  if (!technical) return null;
  const headers = technical.headers || {};
  return (
    <Card data-print-section className="overflow-hidden">
      <details data-print-row className="group">
        <summary className="flex cursor-pointer items-center justify-between gap-3 border-b border-ink-100 bg-ink-50/70 px-5 py-4 text-base font-semibold sm:px-6 dark:border-white/10 dark:bg-white/[0.03]">
          <span className="flex items-center gap-2.5">
            <Terminal data-print-accent className="h-4 w-4 text-brand-600 dark:text-brand-300" aria-hidden="true" />
            Technical details (DNS &amp; headers)
          </span>
          <span className="text-xs font-medium text-ink-500 print:hidden dark:text-ink-400">Show raw records</span>
        </summary>
        <div className="space-y-4 px-5 py-4 text-xs sm:px-6 print:px-2 print:py-2 print:text-[7.2pt]">
          <dl className="grid gap-2 sm:grid-cols-[11rem_1fr] print:grid-cols-[10rem_1fr] print:gap-1.5">
            {technical.emailDomain && (
              <>
                <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>Email checked for</dt>
                <dd className="font-mono break-all text-ink-600 dark:text-ink-300" data-print-muted>{technical.emailDomain}</dd>
              </>
            )}
            <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>MX records</dt>
            <dd className="font-mono break-all text-ink-600 dark:text-ink-300" data-print-muted>
              {technical.mx?.length ? technical.mx.map((m) => `${m.priority} ${m.host}`).join(", ") : "None"}
            </dd>
            <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>SPF record</dt>
            <dd className="font-mono break-all text-ink-600 dark:text-ink-300" data-print-muted>
              {technical.spfRecords?.length > 1
                ? technical.spfRecords.join("  |  ")
                : technical.spf ? `${technical.spf} (${technical.spfLookups} lookup${technical.spfLookups === 1 ? "" : "s"})` : "Not found"}
            </dd>
            <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>DMARC record</dt>
            <dd className="font-mono break-all text-ink-600 dark:text-ink-300" data-print-muted>
              {technical.dmarc ? `${technical.dmarc}${technical.dmarcHost && technical.dmarcHost !== technical.emailDomain ? ` (from _dmarc.${technical.dmarcHost})` : ""}` : "Not found"}
            </dd>
            <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>DKIM selector</dt>
            <dd className="font-mono text-ink-600 dark:text-ink-300" data-print-muted>
              {technical.dkimSelector || "None matched"}
            </dd>
            <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>CAA records</dt>
            <dd className="font-mono break-all text-ink-600 dark:text-ink-300" data-print-muted>
              {technical.caa?.length ? technical.caa.join(", ") : "None"}
            </dd>
            <dt className="font-semibold text-ink-700 dark:text-ink-200" data-print-title>TLS / Certificate</dt>
            <dd className="font-mono text-ink-600 dark:text-ink-300" data-print-muted>
              {[technical.tls, technical.certIssuer, technical.certValidTo && `expires ${formatDate(technical.certValidTo, "short")}`].filter(Boolean).join(" · ") || "Unavailable"}
            </dd>
          </dl>

          <div className="border-t border-ink-100 pt-3 dark:border-white/10">
            <p className="mb-2 font-semibold text-ink-900 dark:text-white" data-print-title>Front-page response headers</p>
            <dl className="grid gap-1.5 sm:grid-cols-[11rem_1fr] print:grid-cols-[10rem_1fr]">
              {HEADER_LABELS.map(([key, label]) => (
                <div key={key} className="contents">
                  <dt className="font-medium text-ink-700 dark:text-ink-200" data-print-title>{label}</dt>
                  <dd className="font-mono break-all text-ink-600 dark:text-ink-300" data-print-muted>{headers[key] || "—"}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </details>
    </Card>
  );
}
