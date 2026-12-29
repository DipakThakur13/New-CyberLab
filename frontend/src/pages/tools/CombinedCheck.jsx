import { ExternalLink, FileText, Globe, Handshake, Info, Layers, Mail, ShieldCheck, TriangleAlert } from "lucide-react";
import { BaselineDiff } from "../../components/BaselineDiff.jsx";
import { CheckGroup, STATUS } from "../../components/CheckList.jsx";
import { CheckResultModal, useCheckPopup } from "../../components/CheckResultModal.jsx";
import { LeadForm } from "../../components/LeadForm.jsx";
import { PrintBrandHeader, PrintReportFooter, ReportActions } from "../../components/ReportActions.jsx";
import { SiteCheckControl } from "../../components/SiteCheckControl.jsx";
import { TechnicalDetails } from "../../components/TechnicalDetails.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge, Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { useCombinedCheck } from "../../hooks/useSiteCheck.js";
import { buildSnapshot } from "../../lib/baseline.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { combinedMeta, combinedTopFixes, emailNote } from "../../lib/reports.js";

const GRADE_TONE = { A: "bg-emerald-500 text-white", B: "bg-emerald-400 text-ink-950", C: "bg-amber-400 text-ink-950", D: "bg-orange-500 text-white", F: "bg-rose-600 text-white" };
const LEVELS = {
  good: { tone: "emerald", label: "Good signals" },
  partial: { tone: "amber", label: "Partly there" },
  gaps: { tone: "rose", label: "Gaps to close" },
};
const GROUP_ICONS = { notice: FileText, consent: Handshake, safeguards: ShieldCheck };

function CombinedReport({ result, reportRef }) {
  const { domain, security, dpdp, errors } = result;
  const level = dpdp ? LEVELS[dpdp.summary.level] || LEVELS.partial : null;
  const topFixes = combinedTopFixes(security, dpdp, 5);
  const trackers = dpdp ? dpdp.thirdParties.filter((item) => item.tracking) : [];
  const others = dpdp ? dpdp.thirdParties.filter((item) => !item.tracking) : [];
  const checkedAt = security?.checkedAt || dpdp?.checkedAt;
  const darkGrade = security && ["A", "D", "F"].includes(security.grade);

  return (
    <div ref={reportRef} data-print-report className="scroll-mt-24 space-y-6">
      <PrintBrandHeader
        title="Combined Website Security & DPDP Signal Report"
        domain={domain}
        checkedAt={checkedAt}
        code="RPT"
        scope="Combined passive check: public DNS records, HTTPS/TLS certificate, front-page headers, security.txt, home page HTML, privacy notice and third-party script signals."
      />

      <Card data-print-card className="p-6 sm:p-8">
        <p data-print-muted className="text-sm text-ink-500 print:text-[8pt] dark:text-ink-400">{domain}</p>
        <h2 className="mt-1 text-2xl font-semibold sm:text-3xl print:text-[13pt]">Security &amp; DPDP snapshot</h2>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 print:mt-3 print:grid-cols-2 print:gap-3">
          <div className="rounded-2xl border border-ink-200/70 bg-ink-50/70 p-5 dark:border-white/10 dark:bg-white/[0.03] print:rounded print:border-ink-200 print:bg-white print:p-3">
            <p data-print-muted className="text-xs font-semibold tracking-[0.08em] text-ink-500 uppercase print:text-[7pt] dark:text-ink-400">Website &amp; email security</p>
            {security ? (
              <div className="mt-3 flex items-center gap-4 print:mt-2 print:gap-3">
                <div
                  data-print-white={darkGrade ? "" : undefined}
                  data-print-title={darkGrade ? undefined : ""}
                  className={cx("flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-4xl font-semibold print:h-12 print:w-12 print:rounded-lg print:text-2xl", GRADE_TONE[security.grade])}
                  aria-hidden="true"
                >
                  {security.grade}
                </div>
                <div>
                  <p data-print-title className="font-display text-2xl font-semibold text-ink-950 print:text-[12pt] dark:text-white">Grade {security.grade}</p>
                  <p data-print-muted className="text-sm text-ink-600 print:text-[8pt] dark:text-ink-300">{security.score} out of 100</p>
                  <div className="mt-2 flex flex-wrap gap-1.5 print:mt-1">
                    {security.counts.fail > 0 && <Badge tone="rose" data-print-pill="fail">{security.counts.fail} problem{security.counts.fail > 1 ? "s" : ""}</Badge>}
                    {security.counts.warn > 0 && <Badge tone="amber" data-print-pill="warn">{security.counts.warn} to improve</Badge>}
                    <Badge tone="emerald" data-print-pill="pass">{security.counts.pass} good</Badge>
                  </div>
                </div>
              </div>
            ) : (
              <p className="mt-3 flex items-start gap-2 text-sm text-amber-900 dark:text-amber-200">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {errors.security}
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-ink-200/70 bg-ink-50/70 p-5 dark:border-white/10 dark:bg-white/[0.03] print:rounded print:border-ink-200 print:bg-white print:p-3">
            <p data-print-muted className="text-xs font-semibold tracking-[0.08em] text-ink-500 uppercase print:text-[7pt] dark:text-ink-400">DPDP website signals</p>
            {dpdp ? (
              <div className="mt-3 print:mt-2">
                <div className="flex flex-wrap items-baseline gap-2">
                  <span data-print-title className="font-display text-3xl font-semibold text-ink-950 print:text-[18pt] dark:text-white">
                    {dpdp.summary.inPlace}<span data-print-muted className="text-xl text-ink-500 print:text-[11pt] dark:text-ink-400">/{dpdp.summary.total}</span>
                  </span>
                  <Badge tone={level.tone} data-print-pill={dpdp.summary.level === "good" ? "pass" : dpdp.summary.level === "partial" ? "warn" : "fail"}>{level.label}</Badge>
                </div>
                <p data-print-muted className="mt-1 text-sm text-ink-600 print:text-[8pt] dark:text-ink-300">Public notice, consent, tracker and form signals found</p>
                {dpdp.notice.contactEmail && (
                  <p data-print-muted className="mt-1.5 text-xs text-ink-600 print:text-[7.5pt] dark:text-ink-300">
                    <strong data-print-title className="font-semibold text-ink-900 dark:text-white">Contact:</strong>{" "}
                    <span className="font-mono">{dpdp.notice.contactEmail}</span>
                  </p>
                )}
                {dpdp.notice.url && (
                  <a href={dpdp.notice.url} target="_blank" rel="noopener noreferrer nofollow" className="link mt-2 inline-flex items-center gap-1 text-xs">
                    The notice we read <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-3 flex items-start gap-2 text-sm text-amber-900 dark:text-amber-200">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {errors.dpdp}
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2.5 print:hidden">
          <Button href="#combined-review" size="sm">Get a quote to fix issues</Button>
          <ReportActions domain={domain} reportRef={reportRef} shareText={`Combined security & DPDP check for ${domain}:`} />
        </div>
      </Card>

      <BaselineDiff
        kind="combined"
        domain={domain}
        current={buildSnapshot({
          score: (security?.score || 0) + (dpdp ? Math.round((dpdp.summary.inPlace / Math.max(1, dpdp.summary.total)) * 100) : 0),
          total: (security ? 100 : 0) + (dpdp ? 100 : 0),
          label: [security && `Grade ${security.grade}`, dpdp && `${dpdp.summary.inPlace}/${dpdp.summary.total} DPDP`].filter(Boolean).join(" · "),
          checkedAt,
          checks: [...(security?.checks || []), ...(dpdp?.groups || []).flatMap((g) => g.checks)],
        })}
      />

      {dpdp?.partial && (
        <Card className="flex items-start gap-3 border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>The home page HTML has very little content, which usually means it is drawn by JavaScript after loading. Some DPDP checks below may be incomplete.</p>
        </Card>
      )}

      {topFixes.length > 0 && (
        <Card data-print-section className="overflow-hidden">
          <h3 className="flex items-center gap-2.5 border-b border-ink-100 bg-ink-50/70 px-5 py-4 text-base font-semibold sm:px-6 dark:border-white/10 dark:bg-white/[0.03]">
            <Layers data-print-accent className="h-4 w-4 text-brand-600 dark:text-brand-300" aria-hidden="true" /> Top priority fixes across both checks
          </h3>
          <ol className="divide-y divide-ink-100 dark:divide-white/10">
            {topFixes.map((item) => {
              const { Icon, color } = STATUS[item.status] || STATUS.info;
              const tone = STATUS[item.status] ? item.status : "info";
              return (
                <li key={item.id} data-print-row className="flex items-start gap-3 px-5 py-4 sm:px-6 print:px-2 print:py-1.5">
                  <Icon data-print-status={tone} className={cx("mt-0.5 h-5 w-5 shrink-0 print:h-4 print:w-4", color)} aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p data-print-title className="font-semibold tracking-tight text-ink-950 dark:text-white">{item.title}</p>
                      <Badge tone="neutral" data-print-pill="info" className="!py-0.5">{item.source}</Badge>
                    </div>
                    <p data-print-muted className="mt-0.5 text-[0.95rem] leading-relaxed text-ink-600 print:text-[8pt] dark:text-ink-300">{item.fix || item.summary}</p>
                  </div>
                </li>
              );
            })}
          </ol>
        </Card>
      )}

      {security && (
        <>
          <CheckGroup title="Website" icon={Globe} checks={security.checks.filter((c) => c.group === "website")} domain={domain} technical={security.technical} />
          <CheckGroup title="Email domain" icon={Mail} checks={security.checks.filter((c) => c.group === "email")} domain={domain} technical={security.technical} note={emailNote(security)} />
        </>
      )}

      {dpdp && (() => {
        // When the full security check succeeded, avoid repeating overlapping HTTPS/HSTS/cookie rows under DPDP safeguards.
        const securityIds = new Set((security?.checks || []).map((c) => c.id));
        return dpdp.groups.map((group) => {
          const checks = group.id === "safeguards" && security ? group.checks.filter((c) => !securityIds.has(c.id)) : group.checks;
          return <CheckGroup key={group.id} title={group.title} icon={GROUP_ICONS[group.id]} checks={checks} domain={domain} technical={security?.technical} />;
        });
      })()}

      {dpdp?.cookies?.length > 0 && (
        <Card data-print-card className="p-6 sm:p-7">
          <h3 className="text-lg font-semibold">Cookies set on first page load</h3>
          <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">
            Cookie names only (values are never read or shown). Verify that tracking cookies wait for visitor consent.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {dpdp.cookies.map((cookie) => (
              <Badge key={cookie.name} tone={cookie.tracking ? "rose" : "neutral"}>
                <span className="font-mono">{cookie.name}</span>
                {cookie.tracking ? " · tracking" : ""}
              </Badge>
            ))}
          </div>
        </Card>
      )}

      <TechnicalDetails technical={security?.technical} />

      {dpdp?.thirdParties?.length > 0 && (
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
        <h3 className="text-lg font-semibold">What this combined report cannot see</h3>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">
          Both checks are passive readings of public DNS records, HTTP headers, your home page and your privacy notice. They cannot test behind
          a login, confirm whether a notice is accurate, verify whether trackers wait for consent, or inspect internal devices, backups and
          access logs. It is not legal advice or a compliance certificate.
        </p>
        {dpdp && (
          <div className="mt-5 flex flex-wrap gap-3 print:hidden">
            <Button to={`/tools/privacy-notice?website=${encodeURIComponent(domain)}`} variant="dark" size="sm">Build a privacy notice</Button>
            <Button to="/tools/dpdp-readiness" variant="outline" size="sm">Take the readiness self-check</Button>
          </div>
        )}
      </Card>
      <PrintReportFooter note="Both checks are passive readings of public DNS records, HTTP headers, home page HTML and privacy notice. They cannot inspect behind a login, verify notice accuracy, prove whether trackers wait for consent, or audit internal devices, backups and logs. Not legal advice or a compliance certificate." />
    </div>
  );
}

export default function CombinedCheck() {
  const tool = toolById("combined-check");
  const check = useCombinedCheck("combined-check-ack");
  const { result } = check;
  const meta = result ? combinedMeta(result.security, result.dpdp) : null;
  const [popupOpen, closePopup] = useCheckPopup(result, check.busy);
  const dpdpLevel = result?.dpdp ? LEVELS[result.dpdp.summary.level] || LEVELS.partial : null;
  const needsFixes = Boolean(result && (result.security?.counts?.fail > 0 || (result.dpdp && result.dpdp.summary.level !== "good")));

  return (
    <>
      <Seo
        title="Free combined website security & DPDP report (printable PDF)"
        description="Run CyberLab's website security check and DPDP website check together in one pass. Get a unified scorecard, top priority fixes and a printable PDF report. Free, no sign-up."
      />
      <ToolShell
        tool={tool}
        title="One domain. One printable security & DPDP report."
        lead="Run both our security check and DPDP website check together. Share the link with your IT vendor, or save a branded PDF in one click."
        control={<SiteCheckControl id="combined-check" domain={check.domain} setDomain={check.setDomain} ack={check.ack} setAck={check.setAck} onSubmit={check.run} busy={check.busy} error={check.error} button="Run both checks" icon={Globe} />}
        note="Passive and safe: we read public DNS records and open your home page and privacy notice once. Nothing is scanned or saved."
      >
        {result && (
          <Section className="!pb-0 print:!py-0">
            <Container size="narrow" className="print:max-w-none print:px-0">
              <div aria-live="polite">
                <CombinedReport result={result} reportRef={check.resultRef} />
              </div>
            </Container>
          </Section>
        )}

        <Section id="combined-review" className="scroll-mt-24 print:hidden">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="Paid fix & review"
                title={result ? "Want us to fix your top issues?" : "Want a hands-on review of both sides?"}
                lead="The automated report is free. Hands-on reviews and fixing security or DPDP gaps are paid services with a fixed quote before any work starts."
              />
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm
                compact
                kind="dpdp"
                defaults={{
                  website: result?.domain || "",
                  message: result && meta ? `Combined check (${result.domain}): ${meta.toolScore}.` : "",
                }}
                meta={meta}
                submitLabel="Request a fix quote"
              />
            </Card>
          </Container>
        </Section>
      </ToolShell>

      {result && (
        <CheckResultModal
          open={popupOpen}
          onClose={closePopup}
          kind="dpdp"
          defaults={{
            website: result.domain,
            message: meta ? `Combined check (${result.domain}): ${meta.toolScore}.` : "",
          }}
          meta={meta}
          eyebrow="Paid fix service"
          title={needsFixes ? "Want us to fix what we found?" : "Want a hands-on review of your website?"}
          lead="The automated report is free, and fixing issues or doing a manual review is a paid service. Leave your details and we will send a fixed quote before any work starts."
          submitLabel="Request a fix quote"
          summary={(
            <div className="rounded-2xl border border-ink-200/80 bg-ink-50/80 p-4 dark:border-white/10 dark:bg-white/[0.04]">
              <p className="text-xs font-semibold tracking-[0.06em] text-ink-500 uppercase dark:text-ink-400">Where your website stands</p>
              <p className="mt-1 truncate text-xs text-ink-500 dark:text-ink-400">{result.domain}</p>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {result.security && (
                  <div className="flex items-center gap-3 rounded-xl border border-ink-200/70 bg-white p-3 dark:border-white/10 dark:bg-ink-900">
                    <div
                      className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-2xl font-semibold", GRADE_TONE[result.security.grade])}
                      aria-hidden="true"
                    >
                      {result.security.grade}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[0.68rem] font-semibold tracking-[0.06em] text-ink-500 uppercase dark:text-ink-400">Security</p>
                      <p className="font-display text-base font-semibold text-ink-950 dark:text-white">{result.security.score}/100</p>
                    </div>
                  </div>
                )}
                {result.dpdp && dpdpLevel && (
                  <div className="rounded-xl border border-ink-200/70 bg-white p-3 dark:border-white/10 dark:bg-ink-900">
                    <p className="text-[0.68rem] font-semibold tracking-[0.06em] text-ink-500 uppercase dark:text-ink-400">DPDP signals</p>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                      <span className="font-display text-base font-semibold text-ink-950 dark:text-white">
                        {result.dpdp.summary.inPlace}/{result.dpdp.summary.total}
                      </span>
                      <Badge tone={dpdpLevel.tone} className="!px-2 !py-0.5 !text-[0.68rem]">{dpdpLevel.label}</Badge>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        />
      )}
    </>
  );
}
