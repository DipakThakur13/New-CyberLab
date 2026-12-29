import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CircleCheck, X } from "lucide-react";
import { LeadForm } from "./LeadForm.jsx";
import { OgBanner } from "./OgBanner.jsx";
import { Button } from "./ui/Button.jsx";

const DEFAULT_POINTS = [
  "Fixed quote in writing before any work starts",
  "We fix the issues or guide your IT team",
  "Retest included once fixes are applied",
  "Changes made only with your written approval",
];

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]):not([tabindex="-1"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Opens the result pop-up shortly after each completed check, and closes it when a new check starts. */
export function useCheckPopup(result, busy, delayMs = 750) {
  const [open, setOpen] = useState(false);
  const promptedRef = useRef(null);

  useEffect(() => {
    if (busy) {
      setOpen(false);
      return undefined;
    }
    if (!result || result === promptedRef.current) return undefined;
    const timer = setTimeout(() => {
      promptedRef.current = result;
      setOpen(true);
    }, delayMs);
    return () => clearTimeout(timer);
  }, [result, busy, delayMs]);

  return [open, () => setOpen(false)];
}

/**
 * Post-check dialog showing where the visitor's website stands and offering
 * paid remediation/review with name, email, phone, domain and DPDP consent.
 */
export function CheckResultModal({
  open,
  onClose,
  eyebrow = "Paid fix service",
  title,
  lead,
  summary,
  points = DEFAULT_POINTS,
  kind = "free-check",
  defaults = {},
  meta = null,
  submitLabel = "Request a fix quote",
}) {
  const titleId = useId();
  const descId = useId();
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) setSubmitted(false);
  }, [open]);

  useEffect(() => {
    if (!open || typeof document === "undefined") return undefined;
    const prevOverflow = document.body.style.overflow;
    const prevFocus = document.activeElement;
    document.body.style.overflow = "hidden";

    const frame = requestAnimationFrame(() => panelRef.current?.focus({ preventScroll: true }));

    function onKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current?.();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const nodes = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === panelRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (prevFocus?.isConnected && typeof prevFocus.focus === "function") {
        prevFocus.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink-950/75 p-4 backdrop-blur-sm sm:p-6 print:hidden"
      style={{ animation: "modal-fade 0.2s ease-out both" }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descId}
        tabIndex={-1}
        className="relative flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-[1.75rem] border border-ink-200/80 bg-white shadow-lift outline-none sm:max-h-[calc(100dvh-3rem)] dark:border-white/10 dark:bg-ink-950"
        style={{ animation: "modal-in 0.28s cubic-bezier(0.16, 1, 0.3, 1) both" }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close pop-up"
          className="absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink-200/80 bg-white/90 text-ink-600 transition hover:bg-ink-100 hover:text-ink-950 dark:border-white/10 dark:bg-ink-900/90 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Only this part scrolls, so the close button above and the "No thanks" bar below never leave the screen. */}
        <div className="grid min-h-0 gap-7 overflow-y-auto p-6 pt-14 sm:p-8 sm:pt-14 lg:grid-cols-[0.94fr_1.06fr] lg:gap-9 lg:px-9 lg:pt-14 lg:pb-9">
          <div className="flex flex-col justify-center">
            <OgBanner className="mb-5 hidden sm:block" />
            {summary && <div className="mb-5">{summary}</div>}
            <p className="text-sm font-semibold tracking-tight text-brand-600 dark:text-brand-300">{eyebrow}</p>
            <h2 id={titleId} className="mt-2 text-2xl leading-[1.1] font-semibold text-balance sm:text-[1.85rem]">
              {title}
            </h2>
            <p id={descId} className="mt-2.5 text-[0.95rem] leading-relaxed text-pretty text-ink-600 dark:text-ink-300">
              {lead}
            </p>
            <ul className="mt-4 space-y-2 text-sm text-ink-700 dark:text-ink-200">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center">
            <div className="rounded-2xl border border-ink-200/80 bg-ink-50/70 p-5 sm:p-6 dark:border-white/10 dark:bg-ink-900">
              <LeadForm
                compact
                hideExpand
                showBanner={false}
                kind={kind}
                defaults={defaults}
                meta={meta}
                submitLabel={submitLabel}
                visibleFields={["name", "email", "phone", "website"]}
                requiredFields={["phone", "website"]}
                fullWidthFields={["phone", "website"]}
                onSent={() => setSubmitted(true)}
                afterSent={(
                  <Button variant="outline" size="sm" onClick={onClose}>
                    Back to full report
                  </Button>
                )}
              />
            </div>
            {!submitted && (
              <div className="mt-3 hidden justify-end lg:flex">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-sm font-medium text-ink-500 transition hover:text-ink-900 dark:text-ink-400 dark:hover:text-white"
                >
                  No thanks, show my full report
                </button>
              </div>
            )}
          </div>
        </div>
        {!submitted && (
          <div className="shrink-0 border-t border-ink-200/80 bg-white px-6 py-3 text-center lg:hidden dark:border-white/10 dark:bg-ink-950">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full px-4 py-2 text-sm font-semibold text-ink-700 transition hover:bg-ink-100 hover:text-ink-950 dark:text-ink-200 dark:hover:bg-white/10 dark:hover:text-white"
            >
              No thanks, show my full report
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}
