import { CircleCheck, Globe, Mail } from "lucide-react";
import { CheckGroup } from "../../components/CheckList.jsx";
import { LeadForm } from "../../components/LeadForm.jsx";
import { SiteCheckControl } from "../../components/SiteCheckControl.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge, Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { useSiteCheck } from "../../hooks/useSiteCheck.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";

const GRADE_TONE = { A: "bg-emerald-500 text-white", B: "bg-emerald-400 text-ink-950", C: "bg-amber-400 text-ink-950", D: "bg-orange-500 text-white", F: "bg-rose-600 text-white" };
const GRADE_TEXT = {
  A: "The basics an outsider can see are in good shape.",
  B: "Mostly solid, with a few things to tidy up.",
  C: "Several protections are missing. Worth fixing soon.",
  D: "Important protections are missing. Fraudsters look for exactly this.",
  F: "Your domain is exposed in ways that are easy to abuse. Fix the items in red first.",
};

function Report({ report }) {
  return (
    <div className="space-y-6">
      <Card className="flex flex-col items-center gap-6 p-7 text-center sm:flex-row sm:p-9 sm:text-left">
        <div className={cx("flex h-28 w-28 shrink-0 items-center justify-center rounded-[1.75rem] font-display text-7xl font-semibold", GRADE_TONE[report.grade])} aria-hidden="true">
          {report.grade}
        </div>
        <div className="min-w-0">
          <p className="text-sm text-ink-500 dark:text-ink-400">{report.domain}</p>
          <h2 className="mt-1 text-3xl font-semibold">Grade {report.grade} · {report.score} out of 100</h2>
          <p className="mt-2 text-lg leading-relaxed text-ink-600 dark:text-ink-300">{GRADE_TEXT[report.grade]}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
            {report.counts.fail > 0 && <Badge tone="rose">{report.counts.fail} problem{report.counts.fail > 1 ? "s" : ""}</Badge>}
            {report.counts.warn > 0 && <Badge tone="amber">{report.counts.warn} to improve</Badge>}
            <Badge tone="emerald">{report.counts.pass} good</Badge>
          </div>
        </div>
      </Card>

      <CheckGroup title="Website" icon={Globe} checks={report.checks.filter((c) => c.group === "website")} />
      <CheckGroup title="Email domain" icon={Mail} checks={report.checks.filter((c) => c.group === "email")} />

      <Card className="flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Now check the same site for DPDP</h3>
          <p className="mt-1 text-ink-600 dark:text-ink-300">Privacy notice, consent, trackers and forms, against what the Act expects.</p>
        </div>
        <Button to={`/tools/dpdp-website-check?domain=${encodeURIComponent(report.domain)}`} variant="dark" className="shrink-0">Run the DPDP check</Button>
      </Card>

      <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">
        This check sees only what is public. It cannot see weak passwords, vulnerable plugins, exposed admin pages, unencrypted laptops or
        anything behind a login — the things a full audit tests. A good grade here is a good start, not a clean bill of health.
      </p>
    </div>
  );
}

export default function SecurityCheck() {
  const tool = toolById("security-check");
  const check = useSiteCheck("/api/check", "security-check-ack");
  const { report } = check;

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
          <Section className="!pb-0">
            <Container size="narrow">
              <div ref={check.resultRef} className="scroll-mt-24" aria-live="polite">
                <Report report={report} />
              </div>
            </Container>
          </Section>
        )}

        <Section>
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="Free human review"
                title={report ? "Want a person to look deeper? Still free." : "Prefer a person to look? That is free too."}
                lead="A CyberLab tester reviews your website and email domain from the outside and sends you a one-page report with the three things to fix first."
              />
              <ul className="mt-7 space-y-3 text-ink-700 dark:text-ink-200">
                {["One page, in plain language", "Sent within a few working days", "No payment and no obligation", "Only what is publicly visible; nothing is attacked"].map((point) => (
                  <li key={point} className="flex items-start gap-3">
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> {point}
                  </li>
                ))}
              </ul>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm key={report?.domain || "blank"} kind="free-check" defaults={{ website: report?.domain || "" }} />
            </Card>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
