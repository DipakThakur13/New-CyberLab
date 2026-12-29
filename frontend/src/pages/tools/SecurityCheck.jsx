import { CircleCheck, Globe, Mail } from "lucide-react";
import { BaselineDiff } from "../../components/BaselineDiff.jsx";
import { CheckGroup } from "../../components/CheckList.jsx";
import { CheckResultModal, useCheckPopup } from "../../components/CheckResultModal.jsx";
import { LeadForm } from "../../components/LeadForm.jsx";
import { PrintBrandHeader, PrintReportFooter, ReportActions } from "../../components/ReportActions.jsx";
import { SiteCheckControl } from "../../components/SiteCheckControl.jsx";
import { TechnicalDetails } from "../../components/TechnicalDetails.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge, Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { useSiteCheck } from "../../hooks/useSiteCheck.js";
import { buildSnapshot } from "../../lib/baseline.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { emailNote, securityMeta } from "../../lib/reports.js";

const GRADE_TONE = { A: "bg-emerald-500 text-white", B: "bg-emerald-400 text-ink-950", C: "bg-amber-400 text-ink-950", D: "bg-orange-500 text-white", F: "bg-rose-600 text-white" };
const GRADE_TEXT = {
  A: "The basics an outsider can see are in good shape.",
  B: "Mostly solid, with a few things to tidy up.",
  C: "Several protections are missing. Worth fixing soon.",
  D: "Important protections are missing. Fraudsters look for exactly this.",
  F: "Your domain is exposed in ways that are easy to abuse. Fix the items in red first.",
};

function Report({ report, reportRef }) {
  const darkGrade = ["A", "D", "F"].includes(report.grade);
  return (
    <div ref={reportRef} data-print-report className="scroll-mt-24 space-y-6">
      <PrintBrandHeader
        title="Website Security Check Report"
        domain={report.domain}
        checkedAt={report.checkedAt}
        code="SEC"
        scope="Public DNS records (MX, SPF, DMARC, DKIM, MTA-STS, CAA), HTTPS/TLS certificate, front-page HTTP headers and /.well-known/security.txt."
      />
      <Card data-print-card className="flex flex-col items-center gap-6 p-7 text-center sm:flex-row sm:p-9 sm:text-left print:flex-row print:gap-5 print:text-left">
        <div
          data-print-white={darkGrade ? "" : undefined}
          data-print-title={darkGrade ? undefined : ""}
          className={cx("flex h-28 w-28 shrink-0 items-center justify-center rounded-[1.75rem] font-display text-7xl font-semibold print:h-16 print:w-16 print:rounded-xl print:text-4xl", GRADE_TONE[report.grade])}
          aria-hidden="true"
        >
          {report.grade}
        </div>
        <div className="min-w-0">
          <p data-print-muted className="text-sm text-ink-500 print:text-[8pt] dark:text-ink-400">{report.domain}</p>
          <h2 className="mt-1 text-3xl font-semibold print:text-[15pt]">Grade {report.grade} · {report.score} out of 100</h2>
          <p className="mt-2 text-lg leading-relaxed text-ink-600 print:mt-1 print:text-[8.8pt] dark:text-ink-300">{GRADE_TEXT[report.grade]}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start print:mt-2 print:justify-start">
            {report.counts.fail > 0 && <Badge tone="rose" data-print-pill="fail">{report.counts.fail} problem{report.counts.fail > 1 ? "s" : ""}</Badge>}
            {report.counts.warn > 0 && <Badge tone="amber" data-print-pill="warn">{report.counts.warn} to improve</Badge>}
            <Badge tone="emerald" data-print-pill="pass">{report.counts.pass} good</Badge>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start print:hidden">
            <Button href="#security-review" size="sm">
              {report.counts.fail > 0 ? "Get a quote to fix issues" : "Request a security audit"}
            </Button>
            <ReportActions domain={report.domain} reportRef={reportRef} shareText={`Website security report for ${report.domain} (Grade ${report.grade}, ${report.score}/100):`} />
          </div>
        </div>
      </Card>

      <BaselineDiff
        kind="security"
        domain={report.domain}
        current={buildSnapshot({ score: report.score, total: 100, label: `Grade ${report.grade}`, checkedAt: report.checkedAt, checks: report.checks })}
      />

      <CheckGroup title="Website" icon={Globe} checks={report.checks.filter((c) => c.group === "website")} domain={report.domain} technical={report.technical} />
      <CheckGroup title="Email domain" icon={Mail} checks={report.checks.filter((c) => c.group === "email")} domain={report.domain} technical={report.technical} note={emailNote(report)} />
      <TechnicalDetails technical={report.technical} />

      <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between print:hidden">
        <div>
          <h3 className="text-lg font-semibold">Now check the same site for DPDP</h3>
          <p className="mt-1 text-ink-600 dark:text-ink-300">Privacy notice, consent, trackers and forms, against what the Act expects.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Button to={`/tools/dpdp-website-check?domain=${encodeURIComponent(report.domain)}`} variant="dark" size="sm">Run the DPDP check</Button>
          <Button to={`/tools/combined-check?domain=${encodeURIComponent(report.domain)}`} variant="outline" size="sm">Combined PDF report</Button>
        </div>
      </Card>

      <p className="text-sm leading-relaxed text-ink-500 print:hidden dark:text-ink-400">
        This check sees only what is public. It cannot see weak passwords, vulnerable plugins, exposed admin pages, unencrypted laptops or
        anything behind a login — the things a full audit tests. A good grade here is a good start, not a clean bill of health.
      </p>
      <PrintReportFooter />
    </div>
  );
}

export default function SecurityCheck() {
  const tool = toolById("security-check");
  const check = useSiteCheck("/api/check", "security-check-ack");
  const { report } = check;
  const [popupOpen, closePopup] = useCheckPopup(report, check.busy);

  return (
    <>
      <Seo
        title="Free website security check: HTTPS, headers, SPF, DKIM, DMARC"
        description="Check any business domain in seconds: HTTPS and certificate, security headers, SPF, DKIM, DMARC, MTA-STS and more, graded A to F and explained in plain language. Free, no sign-up."
      />
      <ToolShell
        tool={tool}
        title="See your business the way an attacker does."
        lead="Enter your domain. In a few seconds you will know whether fraudsters can send email in your name and whether your website’s basic protections are switched on."
        control={<SiteCheckControl id="security-check" domain={check.domain} setDomain={check.setDomain} ack={check.ack} setAck={check.setAck} onSubmit={check.run} busy={check.busy} error={check.error} button="Run the check" icon={Globe} />}
        note="Passive and safe: we read public DNS records and request your front page once, like any visitor. No scanning, no login attempts. The result is not saved."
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

        <Section id="security-review" className="scroll-mt-24 print:hidden">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="Paid fix service"
                title={report ? (report.counts.fail > 0 ? "Want us to fix what we found? Get a fixed quote." : "Want a person to look deeper? Book an audit.") : "Need a person to review and fix your site?"}
                lead="The automated check is free. Hands-on reviews and fixing issues are paid services with a fixed price agreed in writing before any work starts."
              />
              <ul className="mt-7 space-y-3 text-ink-700 dark:text-ink-200">
                {["Fixed quote in writing before any work starts", "Hands-on remediation for your website and email", "Plain-language report and retest once fixed", "Testing and fixes only with your written approval"].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> {point}
                  </li>
                ))}
              </ul>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm compact kind="free-check" defaults={{ website: report?.domain || "" }} meta={report ? securityMeta(report) : null} submitLabel="Request a fix quote" />
            </Card>
          </Container>
        </Section>
      </ToolShell>

      {report && (
        <CheckResultModal
          open={popupOpen}
          onClose={closePopup}
          kind="free-check"
          defaults={{ website: report.domain }}
          meta={securityMeta(report)}
          eyebrow="Paid fix service"
          title={report.counts.fail > 0 ? "Want us to fix what we found?" : "Want a full security audit?"}
          lead="This automated check is free, and human review or fixing issues is a paid service. Leave your details and we will reply with a fixed quote before any work starts."
          submitLabel="Request a fix quote"
          summary={(
            <div className="rounded-2xl border border-ink-200/80 bg-ink-50/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs font-semibold tracking-[0.06em] text-ink-500 uppercase dark:text-ink-400">Where your website stands</p>
              <div className="mt-3 flex items-center gap-4">
                <div
                  className={cx("flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-4xl font-semibold", GRADE_TONE[report.grade])}
                  aria-hidden="true"
                >
                  {report.grade}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink-500 dark:text-ink-400">{report.domain}</p>
                  <p className="font-display text-xl font-semibold text-ink-950 dark:text-white">Grade {report.grade} · {report.score}/100</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {report.counts.fail > 0 && <Badge tone="rose">{report.counts.fail} problem{report.counts.fail > 1 ? "s" : ""}</Badge>}
                    {report.counts.warn > 0 && <Badge tone="amber">{report.counts.warn} to improve</Badge>}
                    <Badge tone="emerald">{report.counts.pass} good</Badge>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{GRADE_TEXT[report.grade]}</p>
            </div>
          )}
        />
      )}
    </>
  );
}
