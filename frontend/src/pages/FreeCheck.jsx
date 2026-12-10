import { useEffect, useRef, useState } from "react";
import { ChevronDown, CircleCheck, CircleX, Globe, Info, LoaderCircle, Mail, ScanSearch, TriangleAlert } from "lucide-react";
import { LeadForm } from "../components/LeadForm.jsx";
import { Badge, Card, Container, PageHero, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { useQueryParams } from "../hooks/useHydrated.js";
import { ApiError, getJson } from "../lib/api.js";
import { cx } from "../lib/format.js";
import { Seo } from "../lib/head.jsx";

const STATUS = {
  fail: { Icon: CircleX, color: "text-rose-600 dark:text-rose-400", label: "Problem" },
  warn: { Icon: TriangleAlert, color: "text-amber-500 dark:text-amber-400", label: "Needs attention" },
  pass: { Icon: CircleCheck, color: "text-brand-600 dark:text-brand-400", label: "Good" },
  info: { Icon: Info, color: "text-ink-400", label: "Note" },
};
const GRADE_TONE = { A: "bg-brand-500 text-ink-950", B: "bg-brand-400 text-ink-950", C: "bg-amber-400 text-ink-950", D: "bg-orange-500 text-white", F: "bg-rose-600 text-white" };
const GRADE_TEXT = {
  A: "The basics an outsider can see are in good shape.",
  B: "Mostly solid, with a few things to tidy up.",
  C: "Several protections are missing. Worth fixing soon.",
  D: "Important protections are missing. Fraudsters look for exactly this.",
  F: "Your domain is exposed in ways that are easy to abuse. Fix the items in red first.",
};
const GROUPS = [
  { id: "website", label: "Website", Icon: Globe },
  { id: "email", label: "Email domain", Icon: Mail },
];

function CheckRow({ check }) {
  const { Icon, color, label } = STATUS[check.status];
  return (
    <details className="group border-b border-ink-100 last:border-b-0 dark:border-ink-800">
      <summary className="flex items-start gap-3 px-5 py-4">
        <Icon className={cx("mt-0.5 h-5 w-5 shrink-0", color)} aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink-900 dark:text-white">
            {check.title} <span className="sr-only">— {label}</span>
          </span>
          <span className="mt-0.5 block text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{check.summary}</span>
        </span>
        <ChevronDown className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="space-y-2 px-5 pb-5 pl-[3.25rem] text-[0.95rem] leading-relaxed">
        <p className="text-ink-600 dark:text-ink-300"><strong className="font-semibold text-ink-800 dark:text-ink-100">Why it matters:</strong> {check.why}</p>
        {check.fix && <p className="text-ink-600 dark:text-ink-300"><strong className="font-semibold text-brand-700 dark:text-brand-300">How to fix:</strong> {check.fix}</p>}
      </div>
    </details>
  );
}

function Report({ report }) {
  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:p-8 sm:text-left">
        <div className={cx("flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl font-display text-6xl font-bold", GRADE_TONE[report.grade])} aria-hidden="true">
          {report.grade}
        </div>
        <div className="min-w-0">
          <p className="font-mono text-sm text-ink-500 dark:text-ink-400">{report.domain}</p>
          <h2 className="mt-1 text-2xl font-bold">Grade {report.grade} · {report.score} out of 100</h2>
          <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{GRADE_TEXT[report.grade]}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            {report.counts.fail > 0 && <Badge tone="rose">{report.counts.fail} problem{report.counts.fail > 1 ? "s" : ""}</Badge>}
            {report.counts.warn > 0 && <Badge tone="amber">{report.counts.warn} to improve</Badge>}
            <Badge tone="brand">{report.counts.pass} good</Badge>
          </div>
        </div>
      </Card>

      {GROUPS.map(({ id, label, Icon }) => {
        const checks = report.checks.filter((c) => c.group === id);
        if (!checks.length) return null;
        return (
          <Card key={id} className="overflow-hidden">
            <h3 className="flex items-center gap-2.5 border-b border-ink-200 bg-ink-50 px-5 py-3.5 text-base font-bold dark:border-ink-800 dark:bg-ink-850">
              <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" aria-hidden="true" /> {label}
            </h3>
            {checks.map((check) => (
              <CheckRow key={check.id} check={check} />
            ))}
          </Card>
        );
      })}

      <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">
        This check sees only what is public. It cannot see weak passwords, vulnerable plugins, exposed admin pages, unencrypted laptops or
        anything behind a login — the things a full audit tests. A good grade here is a good start, not a clean bill of health.
      </p>
    </div>
  );
}

export default function FreeCheck() {
  const [params, setParams] = useQueryParams();
  const fromLink = params.get("domain") || "";
  const [domain, setDomain] = useState("");
  const [ack, setAck] = useState(false);
  const [state, setState] = useState({ status: "idle" });
  const resultRef = useRef(null);

  // Arriving from the home page with ?domain=…: fill the box, but wait for the visitor to confirm and press the button.
  useEffect(() => {
    if (!fromLink) return;
    setDomain((current) => current || fromLink.slice(0, 253));
    document.getElementById("check-ack")?.focus({ preventScroll: true });
  }, [fromLink]);

  async function run(event) {
    event.preventDefault();
    const value = domain.trim();
    if (!value) return setState({ status: "error", message: "Enter your website or email domain, for example yourbusiness.in." });
    if (!ack) return setState({ status: "error", message: "Please confirm that this is your domain, or that you have permission to check it." });
    setState({ status: "loading" });
    setParams(value ? { domain: value } : {}, { replace: true, preventScrollReset: true });
    try {
      const report = await getJson(`/api/check?ack=1&domain=${encodeURIComponent(value)}`, { timeoutMs: 30_000 });
      setState({ status: "done", report });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "start" }));
    } catch (err) {
      const message = err instanceof ApiError && err.body?.message ? err.body.message : "The check could not be completed. Please try again in a moment.";
      setState({ status: "error", message });
    }
  }

  const report = state.status === "done" ? state.report : null;

  return (
    <>
      <Seo
        title="Free instant security check for your website and email domain"
        description="Check your business domain in seconds: HTTPS, certificate expiry, security headers, SPF and DMARC. Free, no sign-up, explained in plain language. Then get a free one-page review from a CyberLab tester."
      />
      <PageHero
        eyebrow="Free tool"
        title="See your business the way an attacker does"
        lead="Enter your domain. In a few seconds you will know whether fraudsters can send email in your name and whether your website’s basic protections are switched on."
      >
        <form onSubmit={run} className="max-w-2xl rounded-2xl border border-white/10 bg-white/[0.04] p-5 sm:p-6" noValidate>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="check-domain" className="sr-only">Website or email domain</label>
            <input
              id="check-domain"
              value={domain}
              onChange={(event) => setDomain(event.target.value)}
              placeholder="yourbusiness.in"
              autoCapitalize="none"
              autoComplete="url"
              spellCheck={false}
              inputMode="url"
              maxLength={253}
              className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-3.5 text-base text-white placeholder:text-ink-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 focus:outline-none"
            />
            <button type="submit" disabled={state.status === "loading"} className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 py-3.5 font-semibold text-ink-950 transition hover:bg-brand-400 disabled:opacity-70">
              {state.status === "loading" ? <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" /> : <ScanSearch className="h-5 w-5" aria-hidden="true" />}
              {state.status === "loading" ? "Checking…" : "Run the check"}
            </button>
          </div>
          <label htmlFor="check-ack" className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-ink-200">
            <input id="check-ack" type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-brand-500" />
            <span>This is my organisation’s domain, or I have permission to check it.</span>
          </label>
          {state.status === "error" && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-lg bg-rose-500/15 p-3 text-sm text-rose-100">
              <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {state.message}
            </p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-ink-400">
            Passive and safe: we read public DNS records and request your front page once, like any visitor. No scanning, no login attempts.
            The result is not saved.
          </p>
        </form>
      </PageHero>

      {report && (
        <Section className="!pb-0">
          <Container size="narrow">
            <div ref={resultRef} className="scroll-mt-24" aria-live="polite">
              <Report report={report} />
            </div>
          </Container>
        </Section>
      )}

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Free human review"
              title={report ? "Want a person to look deeper? It is still free." : "Prefer a person to look? That is free too."}
              lead="A CyberLab tester reviews your website and email domain from the outside and sends you a one-page report with the three things to fix first."
            />
            <ul className="mt-6 space-y-3 text-ink-700 dark:text-ink-200">
              {["One page, in plain language", "Sent within a few working days", "No payment and no obligation", "Only what is publicly visible; nothing is attacked"].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" /> {point}
                </li>
              ))}
            </ul>
          </div>
          <Card className="p-6 sm:p-8">
            <LeadForm key={report?.domain || "blank"} kind="free-check" defaults={{ website: report?.domain || "" }} />
          </Card>
        </Container>
      </Section>
    </>
  );
}
