import { Link } from "react-router";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { LeadForm } from "../components/LeadForm.jsx";
import { OfferCard } from "../components/OfferCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Faq, faqJsonLd } from "../components/ui/Faq.jsx";
import { Badge, Card, Container, PageHero, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { SITE } from "../config/site.js";
import { AUDIT_PLANS, OFFER_RULES, OTHER_PRICES, PAYMENT_TERMS, PRICING_FAQ, activeOffers } from "../content/pricing.js";
import { useNow } from "../hooks/useNow.js";
import { cx, formatINR } from "../lib/format.js";
import { Seo } from "../lib/head.jsx";

const JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Security Audit",
    provider: { "@type": "Organization", name: SITE.name, url: SITE.url },
    areaServed: "IN",
    offers: AUDIT_PLANS.map((plan) => ({
      "@type": "Offer",
      name: plan.name,
      description: `${plan.audience}. ${plan.blurb}`,
      price: plan.price,
      priceCurrency: "INR",
      url: `${SITE.url}/pricing`,
    })),
  },
  faqJsonLd(PRICING_FAQ),
];

function PlanCard({ plan }) {
  return (
    <Card className={cx("relative flex h-full flex-col p-7", plan.popular && "border-brand-400 ring-2 ring-brand-400/40 dark:border-brand-500")}>
      {plan.popular && (
        <Badge tone="brand" className="absolute -top-3 left-7 !bg-brand-600 !text-white">
          <Sparkles className="h-3 w-3" aria-hidden="true" /> Fits most small offices
        </Badge>
      )}
      <h3 className="text-xl font-bold">{plan.name}</h3>
      <p className="mt-1 text-sm font-medium text-brand-700 dark:text-brand-300">{plan.audience}</p>
      <p className="mt-5 flex items-baseline gap-2">
        <span className="font-display text-4xl font-bold text-ink-900 dark:text-white">{formatINR(plan.price)}</span>
        <span className="text-sm text-ink-500 dark:text-ink-400">one-time</span>
      </p>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{plan.blurb}</p>
      <ul className="mt-6 space-y-2.5 text-[0.95rem]">
        {plan.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2.5 text-ink-700 dark:text-ink-200">
            <Check className="mt-1 h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" /> {feature}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-7">
        <Button to={`/contact?kind=audit&plan=${plan.id}`} variant={plan.popular ? "primary" : "outline"} className="w-full">
          Book {plan.name}
        </Button>
      </div>
    </Card>
  );
}

export default function Pricing() {
  const now = useNow();
  const offers = activeOffers(now);
  return (
    <>
      <Seo
        title="Pricing and offers — security audits from ₹15,000"
        description="Fixed-price security audits for Indian small businesses from ₹15,000. Pay half on delivery. Current offers: 20% off for founding customers, discounts for schools and non-profits, and free automated checking tools."
        jsonLd={JSON_LD}
      />
      <PageHero
        eyebrow="Pricing and offers"
        title="Fixed prices. Half now, half when the report is in your hands."
        lead="You know the cost before we start. No hourly billing, no surprises — our automated tools are free, and human reviews or fixes are fixed-price."
      >
        <div className="flex flex-wrap gap-3">
          <Button href="#offers">See current offers</Button>
          <Button href="#quote" variant="outline-light">Request a quote</Button>
        </div>
      </PageHero>

      <Section>
        <Container>
          <SectionHeading
            eyebrow="Security audit"
            title="Choose by the size of your business"
            lead="Every plan is a hands-on audit by a security tester, with a plain-language report, a DPDP security checklist and a free retest."
          />
          <div className="mt-12 grid gap-6 lg:grid-cols-3">
            {AUDIT_PLANS.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-500 dark:text-ink-400">
            Prices are in Indian rupees. Taxes, if applicable, are shown on your quote. More than 200 staff or an unusual setup?{" "}
            <Link to="/contact?kind=audit" className="link">Ask for a custom quote.</Link>
          </p>
        </Container>
      </Section>

      <Section tone="muted" id="offers" className="scroll-mt-20">
        <Container>
          <SectionHeading
            eyebrow="Current offers"
            title="Ways to pay less, or later"
            lead="Quote the code when you get in touch, or use the link on the offer and we will apply it for you."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
          <p className="mt-6 text-sm text-ink-500 dark:text-ink-400">{OFFER_RULES}</p>
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Other services" title="Everything else, priced up front" />
            <Card className="mt-8 divide-y divide-ink-100 dark:divide-ink-800">
              {OTHER_PRICES.map((row) => (
                <Link key={row.name} to={row.to} className="group flex items-center justify-between gap-4 p-5 transition first:rounded-t-2xl last:rounded-b-2xl hover:bg-ink-50 dark:hover:bg-ink-800/60">
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white">{row.name}</p>
                    <p className="mt-0.5 text-sm text-ink-600 dark:text-ink-400">{row.note}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2 text-right">
                    <span className="text-sm font-semibold text-brand-700 dark:text-brand-300">{row.price}</span>
                    <ArrowRight className="h-4 w-4 text-ink-400 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </div>
                </Link>
              ))}
            </Card>
          </div>
          <div>
            <SectionHeading eyebrow="Payment" title="Terms that keep the risk on our side" />
            <ul className="mt-8 space-y-5">
              {PAYMENT_TERMS.map((term) => (
                <li key={term.title} className="flex gap-4">
                  <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                    <Check className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-semibold">{term.title}</h3>
                    <p className="mt-1 leading-relaxed text-ink-600 dark:text-ink-300">{term.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section tone="muted">
        <Container size="narrow">
          <SectionHeading eyebrow="Questions" title="Pricing questions, answered" align="center" />
          <div className="mt-10">
            <Faq items={PRICING_FAQ} />
          </div>
        </Container>
      </Section>

      <Section id="quote" className="scroll-mt-20">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Request a quote"
              title="Tell us about your business"
              lead="We reply with a fixed price and a draft scope. Nothing is tested and nothing is charged until you sign it."
            />
          </div>
          <Card className="p-6 sm:p-8">
            <LeadForm kind="audit" />
          </Card>
        </Container>
      </Section>
    </>
  );
}
