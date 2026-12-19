import { Link } from "react-router";
import { ExternalLink, FileText, Globe, Handshake, Info, ShieldCheck } from "lucide-react";
import { BaselineDiff } from "../../components/BaselineDiff.jsx";
import { CheckGroup } from "../../components/CheckList.jsx";
import { CheckResultModal, useCheckPopup } from "../../components/CheckResultModal.jsx";
import { LeadForm } from "../../components/LeadForm.jsx";
import { PrintBrandHeader, PrintReportFooter, ReportActions } from "../../components/ReportActions.jsx";
import { SiteCheckControl } from "../../components/SiteCheckControl.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge, Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { useSiteCheck } from "../../hooks/useSiteCheck.js";
import { buildSnapshot } from "../../lib/baseline.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { dpdpMeta } from "../../lib/reports.js";

const LEVELS = {
  good: { tone: "emerald", ring: "text-emerald-500", label: "Good signals", text: "Most of what a visitor should be told is there. A person still needs to confirm that the notice is true and that consent really works." },
  partial: { tone: "amber", ring: "text-amber-500", label: "Partly there", text: "The basics exist but several things the Act expects are missing or unclear. The items marked below are where to start." },
  gaps: { tone: "rose", ring: "text-rose-500", label: "Gaps to close", text: "Important pieces are missing. That is common, and fixable: start with the items in red." },
};
const GROUP_ICONS = { notice: FileText, consent: Handshake, safeguards: ShieldCheck };

function Ring({ value, total, className, compact = false }) {
  const circumference = 2 * Math.PI * 52;
  const share = total ? value / total : 0;
  return (
    <div className={cx("relative shrink-0", compact ? "h-20 w-20" : "h-36 w-36")}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-ink-200 dark:stroke-white/10" />
        <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round" stroke="currentColor" className={cx("transition-[stroke-dashoffset] duration-700", className)} strokeDasharray={circumference} strokeDashoffset={circumference * (1 - share)} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={cx("font-display font-semibold text-ink-950 dark:text-white", compact ? "text-xl" : "text-4xl")}>
          {value}
          <span className={cx("text-ink-400", compact ? "text-sm" : "text-xl")}>/{total}</span>
        </span>
        {!compact && <span className="text-xs text-ink-500 dark:text-ink-400">signals in place</span>}
      </div>
    </div>
  );
}

function Report({ report, reportRef }) {
  const level = LEVELS[report.summary.level] || LEVELS.partial;
  const trackers = report.thirdParties.filter((item) => item.tracking);
  const others = report.thirdParties.filter((item) => !item.tracking);
  return (
    <div ref={reportRef} data-print-report className="scroll-mt-24 space-y-6">
      <PrintBrandHeader
        title="DPDP Website Check Report"
        domain={report.domain}
        checkedAt={report.checkedAt}
        code="DPDP"
        scope="Public home page, linked privacy notice (or /privacy-policy and /privacy), third-party script signals, HTML forms and basic transport safeguards."
      />
      <Card data-print-card className="flex flex-col items-center gap-7 p-7 text-center sm:flex-row sm:p-9 sm:text-left print:flex-row print:gap-5 print:text-left">
        <div className="print:scale-75 print:origin-left">
          <Ring value={report.summary.inPlace} total={report.summary.total} className={level.ring} />
        </div>
        <div className="min-w-0">
          <p data-print-muted className="truncate text-sm text-ink-500 print:text-[8pt] dark:text-ink-400">{report.title || report.domain}</p>
          <div className="mt-2 print:mt-1"><Badge tone={level.tone} data-print-pill={report.summary.level === "good" ? "pass" : report.summary.level === "partial" ? "warn" : "fail"}>{level.label}</Badge></div>
          <h2 className="mt-3 text-2xl font-semibold sm:text-3xl print:mt-1.5 print:text-[14pt]">{report.summary.inPlace} of {report.summary.total} DPDP signals found on {report.domain}</h2>
          <p className="mt-2 leading-relaxed text-ink-600 print:mt-1 print:text-[8.6pt] dark:text-ink-300">{level.text}</p>
          {report.notice.contactEmail && (
            <p data-print-muted className="mt-2 text-sm text-ink-600 print:mt-1 print:text-[8pt] dark:text-ink-300">
              <strong data-print-title className="font-semibold text-ink-900 dark:text-white">Listed privacy contact:</strong>{" "}
              <span className="font-mono text-[0.9em]">{report.notice.contactEmail}</span>
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start print:hidden">
            <Button href="#dpdp-review" size="sm">Get the fix list by email</Button>
            <ReportActions domain={report.domain} reportRef={reportRef} shareText={`DPDP website check for ${report.domain} (${report.summary.inPlace}/${report.summary.total} signals):`} />
            {report.notice.url && (
              <a href={report.notice.url} target="_blank" rel="noopener noreferrer nofollow" className="link inline-flex items-center gap-1.5 text-sm">
                The notice we read <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </Card>

      <BaselineDiff
        kind="dpdp"
        domain={report.domain}
        current={buildSnapshot({
          score: report.summary.inPlace,
          total: report.summary.total,
          label: level.label,
          checkedAt: report.checkedAt,
          checks: report.groups.flatMap((g) => g.checks),
        })}
      />

      {report.partial && (
        <Card className="flex items-start gap-3 border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>This page has very little content in its HTML, which usually means it is drawn by JavaScript after loading. We can only read what the server sends, so some results below may be incomplete.</p>
        </Card>
      )}

      {report.groups.map((group) => (
        <CheckGroup key={group.id} title={group.title} icon={GROUP_ICONS[group.id]} checks={group.checks} domain={report.domain} />
      ))}

      {report.cookies?.length > 0 && (
        <Card data-print-card className="p-6 sm:p-7">
          <h3 className="text-lg font-semibold">Cookies set on first page load</h3>
          <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">
            Cookie names only (values are never read or shown). Verify that tracking cookies wait for visitor consent.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {report.cookies.map((cookie) => (
              <Badge key={cookie.name} tone={cookie.tracking ? "rose" : "neutral"}>
                <span className="font-mono">{cookie.name}</span>
                {cookie.tracking ? " · tracking" : ""}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      {report.thirdParties.length > 0 && (
        <Card data-print-card className="p-6 sm:p-7">
          <h3 className="text-lg font-semibold">Third parties on this page</h3>
          <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">
            Each of these receives data about your visitors, at least their IP address. Your notice should name them and say why they are there.
          </p>
          {trackers.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-[0.08em] text-ink-500 uppercase dark:text-ink-400">Tracking and advertising</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {trackers.map((item) => <Badge key={item.name} tone="rose">{item.name} · {item.kind}</Badge>)}
              </div>
            </div>
          )}
          {others.length > 0 && (
            <div className="mt-4">
              <p className="text-xs font-semibold tracking-[0.08em] text-ink-500 uppercase dark:text-ink-400">Other services</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {others.map((item) => <Badge key={item.name} tone="neutral">{item.name} · {item.kind}</Badge>)}
              </div>
            </div>
          )}
        </Card>
      )}

      <Card className="p-6 sm:p-7 print:hidden">
        <h3 className="text-lg font-semibold">What this check cannot see</h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">
          <li>Whether your notice is accurate. It only finds the words, not the truth behind them.</li>
          <li>Whether trackers really wait for consent, or how consent is recorded.</li>
          <li>Pages other than your home page and privacy notice, and anything behind a login.</li>
          <li>What happens inside your business: who can access data, how long it is kept, how a breach would be handled.</li>
        </ul>
        <p className="mt-4 text-sm text-ink-500 dark:text-ink-400">It is an automated reading of public pages, not a legal opinion or a compliance certificate.</p>
        <div className="mt-5 flex flex-wrap gap-3 print:hidden">
          <Button to={`/tools/privacy-notice?website=${encodeURIComponent(report.domain)}`} variant="dark" size="sm">Build a privacy notice</Button>
          <Button to="/tools/dpdp-readiness" variant="outline" size="sm">Take the readiness self-check</Button>
          <Button to={`/tools/combined-check?domain=${encodeURIComponent(report.domain)}`} variant="outline" size="sm">Combined PDF report</Button>
        </div>
      </Card>
      <PrintReportFooter note="Automated reading of public HTML only — it cannot verify whether a privacy notice is accurate, whether trackers wait for consent, or what happens inside your organisation. It is not legal advice or a DPDP compliance certificate." />
    </div>
  );
}

export default function DpdpWebsiteCheck() {
  const tool = toolById("dpdp-website-check");
  const check = useSiteCheck("/api/dpdp-scan", "dpdp-check-ack");
  const { report } = check;
  const [popupOpen, closePopup] = useCheckPopup(report, check.busy);
  const level = report ? LEVELS[report.summary.level] || LEVELS.partial : null;

  return (
    <>
      <Seo
        title="Free DPDP website check: privacy notice, consent, trackers"
        description="Check a website against India's DPDP Act in seconds. Reads your home page and privacy notice and reports on notice content, withdrawal of consent, grievance contact, trackers, forms and basic safeguards. Free, no sign-up."
      />
      <ToolShell
        tool={tool}
        title="Is your website ready for the DPDP Act?"
        lead="Enter your website. We read your home page and privacy notice and tell you which of the things the Act expects are there, and which are missing."
        control={<SiteCheckControl id="dpdp-check" domain={check.domain} setDomain={check.setDomain} ack={check.ack} setAck={check.setAck} onSubmit={check.run} busy={check.busy} error={check.error} button="Check for DPDP" icon={Globe} />}
        note="We open your home page and your privacy notice, as any visitor could. No forms are submitted and nothing is saved."
      >
        {report && (
          <Section className="!pb-0 print:!py-0">
            <Container size="narrow" className="print:max-w-none print:px-0">
              <div aria-live="polite">
                <Report report={report} reportRef={check.resultRef} />
              </div>
            </Container>
          </Section>
        )}

        <Section id="dpdp-review" className="scroll-mt-24 print:hidden">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="DPDP readiness"
                title="The website is the visible part. We check the rest."
                lead="A DPDP readiness assessment covers what no scanner can see: your data map, consent records, security safeguards, vendor contracts and breach plan."
              />
              <p className="mt-6 text-ink-600 dark:text-ink-300">
                New to the Act? Start with the <Link to="/dpdp" className="link">plain-language guide</Link>.
              </p>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm
                compact
                kind="dpdp"
                defaults={{ website: report?.domain || "", message: report ? `DPDP website check: ${report.summary.inPlace} of ${report.summary.total} signals found on ${report.domain}.` : "" }}
                meta={report ? dpdpMeta(report) : null}
              />
            </Card>
          </Container>
        </Section>
      </ToolShell>

      {report && level && (
        <CheckResultModal
          open={popupOpen}
          onClose={closePopup}
          kind="dpdp"
          defaults={{
            website: report.domain,
            message: `DPDP website check: ${report.summary.inPlace} of ${report.summary.total} signals found on ${report.domain}.`,
          }}
          meta={dpdpMeta(report)}
          eyebrow="Paid fix service"
          title={report.summary.level === "good" ? "Looking solid — want a full DPDP review?" : "Want us to fix these DPDP gaps?"}
          lead="This automated check is free, and human review or fixing gaps is a paid service. Leave your details and we will send a fixed quote before any work starts."
          submitLabel="Request a fix quote"
          summary={(
            <div className="rounded-2xl border border-ink-200/80 bg-ink-50/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs font-semibold tracking-[0.06em] text-ink-500 uppercase dark:text-ink-400">Where your website stands</p>
              <div className="mt-3 flex items-center gap-4">
                <Ring value={report.summary.inPlace} total={report.summary.total} className={level.ring} compact />
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{report.domain}</p>
                  <p className="font-display text-xl font-semibold text-ink-950 dark:text-white">
                    {report.summary.inPlace} of {report.summary.total} signals
                  </p>
                  <div className="mt-1.5">
                    <Badge tone={level.tone}>{level.label}</Badge>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{level.text}</p>
            </div>
          )}
        />
      )}
    </>
  );
}
