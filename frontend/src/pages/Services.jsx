import { ArrowRight, Check, Clock, IndianRupee, Info } from "lucide-react";
import { CtaBand } from "../components/CtaBand.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Badge, Card, Container, PageHero, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { SITE } from "../config/site.js";
import { PROCESS, SERVICES, serviceLabel } from "../content/services.js";
import { Seo } from "../lib/head.jsx";

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: SERVICES.map((service, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: {
      "@type": "Service",
      name: service.name,
      description: service.summary,
      provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
      areaServed: "IN",
      url: `${SITE.url}/services#${service.id}`,
    },
  })),
};

function ServiceBlock({ service, flip, number }) {
  const ctaTo = service.cta.to || `/contact?kind=${service.cta.kind}`;
  return (
    <article id={service.id} className="scroll-mt-28 border-t border-ink-200 py-14 first:border-t-0 first:pt-0 dark:border-ink-800">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
        <div className={flip ? "lg:order-2" : undefined}>
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
              <service.icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold text-ink-500 tabular-nums dark:text-ink-400">{number}</span>
            {service.badge && <Badge tone="amber">{service.badge}</Badge>}
          </div>
          <h2 className="mt-5 text-3xl font-bold">{service.name}</h2>
          <p className="mt-2 font-display text-lg font-medium text-brand-700 dark:text-brand-300">{service.tagline}</p>
          <p className="mt-4 text-lg leading-relaxed text-ink-600 dark:text-ink-300">{service.summary}</p>

          <ul className="mt-6 space-y-3 text-[0.95rem]">
            <li className="flex items-start gap-3">
              <IndianRupee className="mt-0.5 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
              <span className="font-semibold text-ink-900 dark:text-white"><span className="sr-only">Price: </span>{service.price}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
              <span className="text-ink-700 dark:text-ink-200"><span className="sr-only">Timeline: </span>{service.timeline}</span>
            </li>
          </ul>

          {service.note && (
            <p className="mt-6 flex items-start gap-3 rounded-xl bg-ink-100 p-4 text-sm leading-relaxed text-ink-700 dark:bg-ink-900 dark:text-ink-300">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink-500" aria-hidden="true" /> {service.note}
            </p>
          )}

          <div className="mt-7 flex flex-wrap gap-3">
            <Button to={ctaTo}>
              {service.cta.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            {service.id !== "boswas-guard" && <Button to="/pricing" variant="outline">See pricing</Button>}
          </div>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-xs font-semibold tracking-[0.08em] text-ink-500 uppercase dark:text-ink-400">What it covers</h3>
            <dl className="mt-4 divide-y divide-ink-100 dark:divide-ink-800">
              {service.covers.map((item) => (
                <div key={item.title} className="py-3 first:pt-0 last:pb-0">
                  <dt className="font-semibold text-ink-900 dark:text-white">{item.title}</dt>
                  <dd className="mt-0.5 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{item.text}</dd>
                </div>
              ))}
            </dl>
          </Card>
          {service.deliverables.length > 0 && (
            <Card className="border-brand-200 bg-brand-50/60 p-6 dark:border-brand-500/20 dark:bg-brand-500/5">
              <h3 className="text-xs font-semibold tracking-[0.08em] text-brand-800 uppercase dark:text-brand-300">What you receive</h3>
              <ul className="mt-4 space-y-2.5">
                {service.deliverables.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-ink-800 dark:text-ink-100">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </article>
  );
}

export default function Services() {
  return (
    <>
      <Seo
        title="Security audit, VAPT and DPDP readiness services"
        description="Security audits, penetration testing (VAPT), DPDP readiness, cloud reviews, incident readiness and security awareness for Indian small businesses. Fixed prices, plain-language reports, written permission before every test."
        jsonLd={JSON_LD}
      />
      <PageHero
        eyebrow="Services"
        title="Everything a small business needs to be secure and DPDP-ready"
        lead="Practical security for businesses without a security team. Start with an audit to find the gaps, let us close them, and keep watch afterwards. Every service has a fixed price and a written scope."
      >
        <nav aria-label="Services on this page" className="flex flex-wrap gap-2">
          {SERVICES.map((service) => (
            <a key={service.id} href={`#${service.id}`} className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-ink-100 transition hover:bg-white/10">
              {serviceLabel(service)}
            </a>
          ))}
        </nav>
      </PageHero>

      <Section>
        <Container>
          {SERVICES.map((service, index) => (
            <ServiceBlock key={service.id} service={service} flip={index % 2 === 1} number={`${String(index + 1).padStart(2, "0")} / ${String(SERVICES.length).padStart(2, "0")}`} />
          ))}
        </Container>
      </Section>

      <Section tone="muted">
        <Container>
          <SectionHeading
            eyebrow="Rules of engagement"
            title="How every engagement runs"
            lead="Security testing without permission is a criminal offence under India’s IT Act. These steps protect you and us."
          />
          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-ink-200 bg-ink-50 p-6 dark:border-ink-800 dark:bg-ink-900">
                <span className="font-mono text-sm font-bold text-brand-700 dark:text-brand-400">Step {index + 1}</span>
                <h3 className="mt-2 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{step.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <CtaBand />
    </>
  );
}
