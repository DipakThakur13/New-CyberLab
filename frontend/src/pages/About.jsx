import { Link } from "react-router";
import { ArrowUpRight, Ban, CircleCheck } from "lucide-react";
import { CtaBand } from "../components/CtaBand.jsx";
import { GitHubIcon, LinkedInIcon } from "../components/ui/Icons.jsx";
import { Card, Container, PageHero, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { DPDP_DEADLINE_LABEL, SITE } from "../config/site.js";
import { PRINCIPLES } from "../content/services.js";
import { Seo } from "../lib/head.jsx";

const WE_ARE = [
  "A small, hands-on security team, led by a Certified Ethical Hacker, that does the testing ourselves",
  "The people behind Boswas OS, a Debian-based Linux desktop built secure by design, with its source on GitHub",
  "Focused on one kind of customer: small and growing Indian businesses that hold personal data",
  "Priced so that a clinic or a coaching institute can afford us",
];

const GROUP_LINKS = [
  { title: "Boswas Group", href: SITE.parent.url, text: "Security audits, penetration testing and DPDP readiness for small and growing Indian businesses." },
  { title: "Boswas OS", href: SITE.boswasOs.page, text: "A Debian-based Linux desktop, secure by design. Now in alpha; try it from a USB drive." },
  { title: "Source code", href: SITE.boswasOs.source, text: "Boswas OS is developed in the open on GitHub. Read the code before you trust the people." },
  { title: "Client work", href: `${SITE.parent.url}/#clients`, text: "Complete business software the group has designed, built and supports end to end." },
];

const WE_ARE_NOT = [
  "CERT-In empanelled — not yet. If you need an empanelled auditor, we will tell you",
  "A law firm. We handle the security side of DPDP and work alongside your lawyer",
  "A 24×7 security operations centre",
  "Able to promise you will never be breached. Nobody honestly can",
];

export default function About() {
  return (
    <>
      <Seo
        title="About CyberLab"
        description="CyberLab is the cybersecurity practice of Boswas Group, founded by Dipak Kumar, a Certified Ethical Hacker. We make small Indian businesses secure and DPDP-ready, with plain-language reports, fixed prices and written permission before every test."
      />
      <PageHero
        eyebrow="About"
        title="We make small Indian businesses secure and compliant"
        lead="Large companies have security teams. A twelve-person clinic, a coaching institute or an online store does not — and from 2027 the law expects the same care with personal data from all of them. CyberLab exists to close that gap."
      />

      <Section>
        <Container className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <SectionHeading eyebrow="Our story" title="From a security blog to a security company" />
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-700 dark:text-ink-200">
              <p>
                CyberLab began as a place to publish practical security tutorials: how to scan a network, how TLS works, how a penetration test is
                run. Those guides are still here, under <Link to="/articles" className="link">Insights</Link>.
              </p>
              <p>
                Writing about security kept leading to the same conversation. A business owner would ask, “Can you just check ours?” — and then,
                once India’s DPDP Rules were notified, “What do we actually have to do before {DPDP_DEADLINE_LABEL}?”
              </p>
              <p>
                So CyberLab became the answer to those two questions. It is now the cybersecurity practice of{" "}
                <a href={SITE.parent.url} target="_blank" rel="noopener noreferrer" className="link">{SITE.parent.name}</a>: we audit, we test,
                we fix, and we explain what we found in words the owner of the business can act on.
              </p>
            </div>
          </div>
          <Card className="h-fit p-6 sm:p-8">
            <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase dark:text-ink-400">Founder</h2>
            <p className="mt-3 font-display text-2xl font-bold text-ink-900 dark:text-white">{SITE.founder.name}</p>
            <p className="mt-1 text-sm font-semibold text-brand-700 dark:text-brand-300">Founder, {SITE.parent.name} · {SITE.founder.credential}</p>
            <p className="mt-3 leading-relaxed text-ink-600 dark:text-ink-300">
              Dipak comes to company-building from security. He founded Boswas Group in 2024, builds Boswas OS in the open and leads
              CyberLab’s audits.
            </p>
            <dl className="mt-4 space-y-2 text-sm">
              <div>
                <dt className="font-semibold text-ink-900 dark:text-white">Certification</dt>
                <dd className="text-ink-600 dark:text-ink-300">{SITE.founder.credential}, EC-Council</dd>
              </div>
              <div>
                <dt className="font-semibold text-ink-900 dark:text-white">Education</dt>
                <dd className="text-ink-600 dark:text-ink-300">{SITE.founder.education} (2023–2027)</dd>
              </div>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={SITE.founder.page} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-ink-200 px-3.5 py-2 text-sm font-semibold text-ink-800 transition hover:border-ink-400 dark:border-ink-700 dark:text-ink-100">
                Full profile <ArrowUpRight className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
              </a>
              <a href={SITE.founder.linkedin} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-ink-200 px-3.5 py-2 text-sm font-semibold text-ink-800 transition hover:border-ink-400 dark:border-ink-700 dark:text-ink-100">
                <LinkedInIcon className="h-4 w-4" /> LinkedIn <ArrowUpRight className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
              </a>
              <a href={SITE.social.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-ink-200 px-3.5 py-2 text-sm font-semibold text-ink-800 transition hover:border-ink-400 dark:border-ink-700 dark:text-ink-100">
                <GitHubIcon className="h-4 w-4" /> GitHub <ArrowUpRight className="h-3.5 w-3.5 text-ink-400" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-6 border-t border-ink-100 pt-5 text-sm leading-relaxed text-ink-500 dark:border-ink-800 dark:text-ink-400">
              Our code is public so that you can judge our work before you hire us.
            </p>
          </Card>
        </Container>
      </Section>

      <Section tone="muted">
        <Container>
          <SectionHeading
            eyebrow="Straight talk"
            title="What we are, and what we are not"
            lead="Security companies tend to overclaim. We would rather you know exactly what you are getting."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <Card className="border-brand-200 p-6 dark:border-brand-500/30">
              <h3 className="text-lg font-bold">We are</h3>
              <ul className="mt-4 space-y-3">
                {WE_ARE.map((item) => (
                  <li key={item} className="flex items-start gap-3 leading-relaxed text-ink-700 dark:text-ink-200">
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-6">
              <h3 className="text-lg font-bold">We are not</h3>
              <ul className="mt-4 space-y-3">
                {WE_ARE_NOT.map((item) => (
                  <li key={item} className="flex items-start gap-3 leading-relaxed text-ink-700 dark:text-ink-200">
                    <Ban className="mt-0.5 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </Container>
      </Section>

      <Section>
        <Container>
          <SectionHeading eyebrow="Principles" title="How we work" />
          <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title}>
                <principle.icon className="h-6 w-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                <h3 className="mt-3 text-lg font-bold">{principle.title}</h3>
                <p className="mt-1.5 leading-relaxed text-ink-600 dark:text-ink-300">{principle.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="muted">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionHeading
            eyebrow="Part of Boswas Group"
            title="One group, one engineering standard"
            lead="Boswas Group is a cybersecurity company that also builds secure software. CyberLab is where its security work lives."
          />
          <ul className="grid gap-4 sm:grid-cols-2">
            {GROUP_LINKS.map((item) => (
              <li key={item.title}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="group block h-full rounded-2xl border border-ink-200 bg-ink-50 p-5 transition hover:border-brand-400/60 dark:border-ink-800 dark:bg-ink-900">
                  <span className="flex items-center justify-between gap-3 font-display text-lg font-semibold text-ink-900 dark:text-white">
                    {item.title}
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-ink-400 transition group-hover:text-brand-600" aria-hidden="true" />
                  </span>
                  <span className="mt-1.5 block text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{item.text}</span>
                </a>
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <CtaBand title="See how we work before you spend anything" />
    </>
  );
}
