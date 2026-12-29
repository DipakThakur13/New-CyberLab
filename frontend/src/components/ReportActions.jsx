import { useEffect, useState } from "react";
import { Check, Link2, MessageCircle, Printer } from "lucide-react";
import { SITE } from "../config/site.js";
import { useNow } from "../hooks/useNow.js";
import { formatDate } from "../lib/format.js";
import { Button } from "./ui/Button.jsx";
import { Logo } from "./ui/Logo.jsx";

// The day in India, so that the reference number and the "Date issued" line always agree.
const indiaDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });

function reportRefId(code, stamp) {
  return stamp ? `CL-${code}-${indiaDay.format(new Date(stamp)).replace(/-/g, "")}` : `CL-${code}`;
}

/**
 * Formal letterhead masthead + metadata table shown only when saving or printing a PDF report.
 *
 * A report with no date of its own (the vendor checklist, a breach plan before a time is
 * entered) is dated today. "Today" is known only in the browser: the page's HTML is built
 * in advance, so the first render leaves the date out and it is filled in once the page
 * has loaded. Reading the clock during that first render made the two disagree.
 */
export function PrintBrandHeader({ title, domain, checkedAt, code = "RPT", scope = "Passive external check (public DNS & HTTP only)" }) {
  const now = useNow();
  const stamp = checkedAt || now;
  const issued = stamp ? formatDate(stamp) : "";
  const ref = reportRefId(code, stamp);
  return (
    <div className="hidden print:block" data-print-avoid>
      {/* Top letterhead accent bar */}
      <div className="mb-3.5 h-1 w-full bg-brand-600" />

      {/* Brand identity & contact block */}
      <div className="flex items-start justify-between gap-6 border-b-[1.5pt] border-ink-950 pb-3">
        <div data-print-logo>
          <Logo className="text-ink-950" markClassName="h-7 w-7" />
          <p className="mt-1 text-[7.5pt] font-semibold tracking-[0.06em] text-ink-600 uppercase" data-print-muted>
            A {SITE.parent.name} initiative · Security Audits &amp; DPDP Compliance
          </p>
        </div>
        <div className="text-right text-[7.5pt] leading-[1.5] text-ink-600" data-print-muted>
          <p className="font-semibold text-ink-950" data-print-title>{SITE.url.replace("https://", "")}</p>
          <p>{SITE.email}</p>
          {SITE.phone && <p>{SITE.phone}</p>}
        </div>
      </div>

      {/* Document title & metadata grid */}
      <div className="mt-3 flex items-baseline justify-between gap-4">
        {/* Not an <h1>: the page already has one, and this block exists only on paper. */}
        <p className="font-display text-[15pt] leading-tight font-bold tracking-tight text-ink-950" data-print-title>{title}</p>
        <span className="shrink-0 font-mono text-[7.5pt] font-semibold text-brand-700" data-print-accent>Ref: {ref}</span>
      </div>

      <dl className="mt-2.5 grid grid-cols-4 gap-x-4 gap-y-1.5 border border-ink-200 bg-ink-50 px-3 py-2 text-[7.5pt]">
        <div>
          <dt className="font-semibold tracking-[0.05em] text-ink-500 uppercase" data-print-muted>Target Domain</dt>
          <dd className="mt-0.5 font-semibold break-all text-ink-950" data-print-title>{domain || "—"}</dd>
        </div>
        <div>
          <dt className="font-semibold tracking-[0.05em] text-ink-500 uppercase" data-print-muted>Date Issued</dt>
          <dd className="mt-0.5 font-semibold text-ink-950" data-print-title>{issued || "—"}</dd>
        </div>
        <div>
          <dt className="font-semibold tracking-[0.05em] text-ink-500 uppercase" data-print-muted>Assessment Type</dt>
          <dd className="mt-0.5 font-semibold text-ink-950" data-print-title>Automated External</dd>
        </div>
        <div>
          <dt className="font-semibold tracking-[0.05em] text-ink-500 uppercase" data-print-muted>Prepared By</dt>
          <dd className="mt-0.5 font-semibold text-ink-950" data-print-title>{SITE.name}</dd>
        </div>
        <div className="col-span-4 border-t border-ink-200 pt-1.5">
          <dt className="inline font-semibold tracking-[0.05em] text-ink-500 uppercase" data-print-muted>Scope: </dt>
          <dd className="inline text-ink-700">{scope}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Formal closing disclaimer, next-steps CTA, and signature block shown only in print/PDF output. */
export function PrintReportFooter({ note }) {
  return (
    <div className="hidden border-t-[1.5pt] border-ink-950 pt-3 print:block" data-print-avoid>
      <div className="grid grid-cols-[1.25fr_1fr] gap-4">
        <div>
          <p className="text-[7.5pt] font-bold tracking-[0.06em] text-ink-950 uppercase" data-print-title>Scope &amp; Limitations</p>
          <p className="mt-1 text-[7.5pt] leading-[1.45] text-ink-600" data-print-muted>
            {note ||
              "This report reflects only what is publicly visible from outside without authentication. It cannot inspect weak passwords, vulnerable plugins, exposed admin pages, internal devices, backups or logs behind a login. It is not a legal opinion, penetration test or compliance certificate."}
          </p>
        </div>
        <div className="border border-brand-200 bg-brand-50 px-3 py-2">
          <p className="text-[7.5pt] font-bold tracking-[0.06em] text-brand-700 uppercase" data-print-accent>Recommended Next Step</p>
          <p className="mt-1 text-[7.5pt] leading-[1.42] text-ink-800">
            Book a hands-on security audit or DPDP readiness review for a plain-language fix list and free 30-day retest.
          </p>
          <p className="mt-1.5 text-[7.5pt] font-semibold text-ink-950" data-print-title>
            {SITE.email}{SITE.phone ? ` · ${SITE.phone}` : ""}
          </p>
          <p className="text-[7pt] text-brand-700" data-print-accent>{SITE.url}/contact</p>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-ink-200 pt-2 text-[7pt] text-ink-500" data-print-muted>
        <p><strong className="font-semibold text-ink-950" data-print-title>{SITE.name}</strong> · {SITE.parent.name} · Security testing is carried out only with written authorisation.</p>
        <p className="font-medium">No intrusive testing performed</p>
      </div>
    </div>
  );
}

/**
 * Print-to-PDF and share-link actions for scanner reports.
 * Opens all <details> findings inside the nearest [data-print-report] wrapper
 * while printing, then restores their previous open state afterwards.
 */
export function ReportActions({ domain, reportRef, shareText = "" }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let closedBeforePrint = [];
    const expandAll = () => {
      const root = reportRef?.current || document.querySelector("[data-print-report]");
      if (!root) return;
      closedBeforePrint = [...root.querySelectorAll("details:not([open])")];
      for (const el of closedBeforePrint) el.open = true;
    };
    const restore = () => {
      for (const el of closedBeforePrint) el.open = false;
      closedBeforePrint = [];
    };
    window.addEventListener("beforeprint", expandAll);
    window.addEventListener("afterprint", restore);
    return () => {
      window.removeEventListener("beforeprint", expandAll);
      window.removeEventListener("afterprint", restore);
      restore();
    };
  }, [reportRef]);

  function printReport() {
    window.print();
  }

  function shareUrl() {
    if (typeof window === "undefined") return `${SITE.url}`;
    return `${window.location.origin}${window.location.pathname}${domain ? `?domain=${encodeURIComponent(domain)}` : ""}`;
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(shareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: visitor can copy from the address bar */
    }
  }

  function openWhatsApp() {
    const text = shareText
      ? `${shareText} ${shareUrl()}`
      : domain
        ? `Check the security & DPDP report for ${domain}: ${shareUrl()}`
        : `CyberLab report: ${shareUrl()}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={printReport} className="print:hidden">
        <Printer className="h-4 w-4" aria-hidden="true" /> Save as PDF
      </Button>
      {domain && (
        <>
          <Button variant="outline" size="sm" onClick={copyShareLink} className="print:hidden">
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Link2 className="h-4 w-4" aria-hidden="true" />}
            <span aria-live="polite">{copied ? "Link copied" : "Copy share link"}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={openWhatsApp} className="print:hidden">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
          </Button>
        </>
      )}
    </>
  );
}
