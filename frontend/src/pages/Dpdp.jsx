import { Link } from "react-router";
import { ArrowRight, CalendarClock, Check, ExternalLink, Scale } from "lucide-react";
import { CtaBand } from "../components/CtaBand.jsx";
import { DeadlineCountdown } from "../components/DeadlineCountdown.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Faq, faqJsonLd } from "../components/ui/Faq.jsx";
import { Badge, Card, Container, PageHero, SectionHeading } from "../components/ui/Layout.jsx";
import { DPDP_DEADLINE_LABEL, SITE } from "../config/site.js";
import { DPDP_CHECKLIST, DPDP_DUTIES, DPDP_FAQ, DPDP_PENALTIES, DPDP_SAFEGUARDS, DPDP_SOURCES, DPDP_TERMS, DPDP_TIMELINE } from "../content/dpdp.js";
import { cx } from "../lib/format.js";
import { Seo } from "../lib/head.jsx";

const SECTIONS = [
  ["summary", "In one minute"],
  ["timeline", "Timeline"],
  ["duties", "What you must do"],
  ["safeguards", "Security safeguards"],
  ["penalties", "Penalties"],
  ["checklist", "12-step checklist"],
  ["terms", "Key terms"],
  ["faq", "Questions"],
  ["sources", "Sources"],
];

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: `The DPDP Act for small businesses: what to do before ${DPDP_DEADLINE_LABEL}`,
    description: "A plain-language guide to India's Digital Personal Data Protection Act, 2023 and the DPDP Rules, 2025 for small businesses.",
    author: { "@type": "Organization", name: SITE.name, url: SITE.url },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    mainEntityOfPage: `${SITE.url}/dpdp`,
    dateModified: "2026-12-11",
  },
  faqJsonLd(DPDP_FAQ),
];

export default function Dpdp() {
  return (
    <>
      <Seo
        title={`DPDP Act guide for small businesses: what to do before ${DPDP_DEADLINE_LABEL}`}
        description={`India's DPDP Act in plain language: who it applies to, the ${DPDP_DEADLINE_LABEL} deadline, security safeguards, 72-hour breach reporting, penalties up to ₹250 crore, and a 12-step checklist for small businesses.`}
        type="article"
        jsonLd={JSON_LD}
      />
      <PageHero
        eyebrow="DPDP Act, 2023 · DPDP Rules, 2025"
        title={`The DPDP Act for small businesses: what to do before ${DPDP_DEADLINE_LABEL}`}
        lead="India’s data protection law applies to every business that handles personal data in digital form — not only large companies. Here is what it asks of you, in plain language."
      >
        <DeadlineCountdown />
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/dpdp/readiness-check">
            Take the 3-minute readiness check <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button to="/contact?kind=dpdp" variant="outline-light">Talk to us about DPDP</Button>
        </div>
      </PageHero>

      <Container className="grid gap-12 py-14 lg:grid-cols-[13rem_1fr]">
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-28">
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase dark:text-ink-400">On this page</p>
            <ul className="mt-4 space-y-1 border-l border-ink-200 dark:border-ink-800">
              {SECTIONS.map(([id, label]) => (
                <li key={id}>
                  <a href={`#${id}`} className="-ml-px block border-l border-transparent py-1.5 pl-4 text-sm text-ink-600 transition hover:border-brand-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0 space-y-20">
          <section id="summary" className="scroll-mt-28">
            <SectionHeading eyebrow="In one minute" title="What the law says, and why it matters to you" />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-700 dark:text-ink-200">
              <p>
                The Digital Personal Data Protection Act, 2023 sets rules for anyone who decides how and why personal data is processed. The law
                calls that business a <strong>Data Fiduciary</strong>. If you keep customer lists, patient files, student records or employee
                details on a computer, phone or cloud service, that is you.
              </p>
              <p>
                The detailed DPDP Rules were notified in November 2025 and the main duties become enforceable on{" "}
                <strong>{DPDP_DEADLINE_LABEL}</strong>. From then, you must tell people what you collect, protect it with reasonable security,
                report breaches quickly, and delete data you no longer need.
              </p>
              <p>
                The largest penalty in the Act — up to ₹250 crore — is for failing to keep personal data secure. That is the part CyberLab helps
                with.
              </p>
            </div>
            <Card className="mt-8 flex items-start gap-4 border-amber-300 bg-amber-50 p-5 dark:border-amber-400/30 dark:bg-amber-400/10">
              <Scale className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-amber-950 dark:text-amber-100">
                This page is general information, not legal advice. It reflects the Act and the Rules as notified; the government can amend
                them. For decisions about your business, read the <a href="#sources" className="font-semibold underline underline-offset-2">official texts</a>{" "}
                or speak to a qualified lawyer. Last reviewed 11 December 2026.
              </p>
            </Card>
          </section>

          <section id="timeline" className="scroll-mt-28">
            <SectionHeading eyebrow="Timeline" title="How we got here, and what comes next" />
            <ol className="mt-8 space-y-0">
              {DPDP_TIMELINE.map((event, index) => (
                <li key={event.date} className="relative flex gap-5 pb-8 last:pb-0">
                  {index < DPDP_TIMELINE.length - 1 && <span className="absolute top-8 left-[0.9rem] h-full w-px bg-ink-200 dark:bg-ink-800" aria-hidden="true" />}
                  <span
                    className={cx(
                      "relative z-10 mt-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                      event.deadline ? "bg-amber-400 text-ink-950" : "bg-brand-500 text-ink-950",
                    )}
                  >
                    {event.deadline ? <CalendarClock className="h-4 w-4" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}
                  </span>
                  <div>
                    <p className="font-mono text-sm font-semibold text-ink-500 dark:text-ink-400">{event.date}</p>
                    <h3 className="mt-0.5 text-lg font-bold">
                      {event.title} {event.deadline && <Badge tone="amber" className="ml-1 align-middle">Deadline</Badge>}
                    </h3>
                    <p className="mt-1 leading-relaxed text-ink-600 dark:text-ink-300">{event.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="duties" className="scroll-mt-28">
            <SectionHeading eyebrow="What you must do" title="Nine duties, in plain words" lead="Section and rule numbers are shown so that you can check each one against the source." />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {DPDP_DUTIES.map((duty, index) => (
                <Card key={duty.title} className="p-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-2xl font-bold text-brand-600 dark:text-brand-400">{index + 1}</span>
                    <span className="font-mono text-xs text-ink-500 dark:text-ink-400">{duty.ref}</span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold">{duty.title}</h3>
                  <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{duty.text}</p>
                </Card>
              ))}
            </div>
          </section>

          <section id="safeguards" className="scroll-mt-28">
            <SectionHeading
              eyebrow="Rule 6 · Reasonable security safeguards"
              title="What “reasonable security” means in practice"
              lead="The Rules list the minimum safeguards every business must have. This is what each one means, and what we check in an audit."
            />
            <div className="mt-8 overflow-hidden rounded-2xl border border-ink-200 dark:border-ink-800">
              <table className="w-full text-left text-[0.95rem]">
                <thead className="bg-ink-100 text-ink-700 dark:bg-ink-900 dark:text-ink-200">
                  <tr>
                    <th scope="col" className="w-1/2 px-5 py-3 font-semibold">The Rules expect you to…</th>
                    <th scope="col" className="px-5 py-3 font-semibold">In an audit, we check…</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-200 bg-white dark:divide-ink-800 dark:bg-ink-950">
                  {DPDP_SAFEGUARDS.map((row) => (
                    <tr key={row.rule} className="align-top">
                      <td className="px-5 py-4 font-medium text-ink-900 dark:text-white">{row.rule}</td>
                      <td className="px-5 py-4 leading-relaxed text-ink-600 dark:text-ink-300">{row.check}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-5 text-ink-600 dark:text-ink-300">
              Our <Link to="/services#security-audit" className="link">Security Audit</Link> tests these safeguards, and{" "}
              <Link to="/services#fix-and-harden" className="link">Fix &amp; Harden</Link> puts the missing ones in place.
            </p>
          </section>

          <section id="penalties" className="scroll-mt-28">
            <SectionHeading eyebrow="Penalties" title="What it can cost to get it wrong" lead="These are the maximum amounts in the Schedule to the Act. The Board considers how serious the breach was, how long it lasted and what you did to limit the damage." />
            <div className="mt-8 overflow-hidden rounded-2xl border border-ink-200 dark:border-ink-800">
              <table className="w-full text-left text-[0.95rem]">
                <thead className="bg-ink-100 text-ink-700 dark:bg-ink-900 dark:text-ink-200">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Failure</th>
                    <th scope="col" className="px-5 py-3 text-right font-semibold whitespace-nowrap">Penalty up to</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink-200 bg-white dark:divide-ink-800 dark:bg-ink-950">
                  {DPDP_PENALTIES.map((row) => (
                    <tr key={row.failure} className={cx("align-top", row.highlight && "bg-amber-50 dark:bg-amber-400/5")}>
                      <td className="px-5 py-4">
                        <span className="font-medium text-ink-900 dark:text-white">{row.failure}</span>
                        <span className="mt-0.5 block font-mono text-xs text-ink-500 dark:text-ink-400">{row.ref}</span>
                      </td>
                      <td className="px-5 py-4 text-right font-display text-lg font-bold whitespace-nowrap text-ink-900 dark:text-white">{row.amount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="checklist" className="scroll-mt-28">
            <SectionHeading eyebrow="Checklist" title="Twelve steps to take before the deadline" lead="In rough order. The first six can be done in a month by most small businesses." />
            <ol className="mt-8 grid gap-4 sm:grid-cols-2">
              {DPDP_CHECKLIST.map((step, index) => (
                <li key={step.title} className="flex gap-4 rounded-2xl border border-ink-200 bg-white p-5 dark:border-ink-800 dark:bg-ink-900">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-900 font-mono text-sm font-bold text-brand-300 dark:bg-brand-500/15">
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="font-display font-semibold">{step.title}</h3>
                    <p className="mt-1 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/dpdp/readiness-check">See how many you already do</Button>
              <Button to="/contact?kind=dpdp" variant="outline">Get help with the list</Button>
            </div>
          </section>

          <section id="terms" className="scroll-mt-28">
            <SectionHeading eyebrow="Key terms" title="The words the law uses" />
            <dl className="mt-8 divide-y divide-ink-200 rounded-2xl border border-ink-200 bg-white dark:divide-ink-800 dark:border-ink-800 dark:bg-ink-900">
              {DPDP_TERMS.map((item) => (
                <div key={item.term} className="grid gap-1 px-5 py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
                  <dt className="font-display font-semibold text-ink-900 dark:text-white">{item.term}</dt>
                  <dd className="leading-relaxed text-ink-600 dark:text-ink-300">{item.meaning}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section id="faq" className="scroll-mt-28">
            <SectionHeading eyebrow="Questions" title="What small businesses ask about DPDP" />
            <div className="mt-8">
              <Faq items={DPDP_FAQ} />
            </div>
          </section>

          <section id="sources" className="scroll-mt-28">
            <SectionHeading eyebrow="Sources" title="Read the official texts" lead="This guide is based on the Act, the Rules and the Government’s own summaries. The DPDP Rules, 2025 were published in the Gazette of India as G.S.R. 846(E) on 13 November 2025." />
            <ul className="mt-8 space-y-3">
              {DPDP_SOURCES.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer" className="group flex items-start justify-between gap-4 rounded-xl border border-ink-200 bg-white px-5 py-4 transition hover:border-brand-400/60 dark:border-ink-800 dark:bg-ink-900">
                    <span>
                      <span className="block font-semibold text-ink-900 dark:text-white">{source.label}</span>
                      <span className="mt-0.5 block text-sm text-ink-500 dark:text-ink-400">{source.publisher}</span>
                    </span>
                    <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-ink-400 transition group-hover:text-brand-600" aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </Container>

      <CtaBand
        title="Find out where you stand in three minutes"
        text="Thirteen questions, no sign-up. You get a readiness score and your top three gaps."
        primary={{ label: "Start the readiness check", to: "/dpdp/readiness-check" }}
        secondary={{ label: "Book a DPDP assessment", to: "/contact?kind=dpdp" }}
      />
    </>
  );
}
