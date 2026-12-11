import { Link } from "react-router";
import { ArrowRight, Check, CircleAlert, FileText, Rss, ShieldCheck } from "lucide-react";
import { ArticleCard } from "../components/ArticleCard.jsx";
import { CtaBand } from "../components/CtaBand.jsx";
import { DeadlineCountdown } from "../components/DeadlineCountdown.jsx";
import { DomainCheckInput } from "../components/DomainCheckInput.jsx";
import { NewsCard, NewsSkeleton } from "../components/NewsCard.jsx";
import { OfferCard } from "../components/OfferCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Faq, faqJsonLd } from "../components/ui/Faq.jsx";
import { Badge, Card, Container, Eyebrow, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { DPDP_DEADLINE_LABEL, SITE } from "../config/site.js";
import { DPDP_FACTS } from "../content/dpdp.js";
import { activeOffers } from "../content/pricing.js";
import { INDUSTRIES, PRINCIPLES, PROCESS, SERVICES } from "../content/services.js";
import { useNews } from "../hooks/useNews.js";
import { useNow } from "../hooks/useNow.js";
import { useSanityQuery } from "../hooks/usePosts.js";
import { Seo } from "../lib/head.jsx";
import { QUERIES } from "../lib/sanity.js";

const HOME_FAQ = [
  {
    q: "We are a small business. Would anyone really attack us?",
    a: "Most attacks are not aimed at anyone in particular. Automated tools sweep the internet for an outdated plugin, an open admin page or a reused password, and small businesses are hit because they are easy, not because they are famous.",
  },
  {
    q: "What exactly do I get from an audit?",
    a: "A report written for the owner of the business: each problem, why it matters to you, and how to fix it, ranked by urgency. You also get a DPDP security checklist, a call with the tester, and a free retest once you have fixed things.",
  },
  {
    q: "Will testing disrupt my website or office?",
    a: "No. We agree the scope and the time windows in writing first, and we avoid anything that could take a system down. Nothing is tested without your signed permission.",
  },
  {
    q: "How is this connected to the DPDP Act?",
    a: `From ${DPDP_DEADLINE_LABEL}, every business that handles personal data must take “reasonable security safeguards” and report breaches. An audit shows where you stand on those duties and gives you evidence that you acted.`,
  },
  {
    q: "What does it cost?",
    a: "Audits start at ₹15,000 with a fixed price by company size, paid half at the start and half on delivery. The first outside check is free.",
  },
];

const ORGANISATION_JSON_LD = [
  {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/icon-512.png`,
    image: `${SITE.url}/og-image.png`,
    description: SITE.description,
    email: SITE.email,
    telephone: SITE.phone || undefined,
    founder: { "@type": "Person", name: SITE.founder.name, url: SITE.founder.page },
    areaServed: { "@type": "Country", name: "India" },
    parentOrganization: { "@type": "Organization", name: SITE.parent.name, url: SITE.parent.url },
    sameAs: Object.values(SITE.social).filter(Boolean),
    priceRange: "₹15,000–₹50,000",
    knowsAbout: ["Cybersecurity", "Penetration testing", "Digital Personal Data Protection Act, 2023", "Security audits"],
  },
  { "@context": "https://schema.org", "@type": "WebSite", name: SITE.name, url: SITE.url },
  faqJsonLd(HOME_FAQ),
];

function SampleReport() {
  const findings = [
    { level: "Urgent", tone: "rose", title: "Admin login is open to the whole internet", fix: "Restrict it to your office and add two-step sign-in." },
    { level: "Urgent", tone: "rose", title: "Anyone can send email as your domain", fix: "Publish SPF and DMARC records. 20 minutes." },
    { level: "Important", tone: "amber", title: "Two staff laptops are not encrypted", fix: "Turn on BitLocker. A lost laptop then stays a lost laptop." },
  ];
  return (
    <div className="relative">
      <div className="absolute -inset-4 rounded-[2rem] bg-brand-500/10 blur-2xl" aria-hidden="true" />
      <figure className="relative rounded-2xl border border-white/10 bg-ink-850 shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-ink-200">
            <FileText className="h-4 w-4 text-brand-400" aria-hidden="true" /> Security report
          </div>
          <Badge tone="dark">Sample</Badge>
        </div>
        <div className="space-y-3 p-5">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[["2", "Urgent", "text-rose-300"], ["4", "Important", "text-amber-300"], ["7", "Minor", "text-ink-200"]].map(([count, label, color]) => (
              <div key={label} className="rounded-lg bg-white/5 py-2.5">
                <div className={`font-display text-2xl font-bold ${color}`}>{count}</div>
                <div className="text-[0.7rem] tracking-wide text-ink-300 uppercase">{label}</div>
              </div>
            ))}
          </div>
          {findings.map((finding) => (
            <div key={finding.title} className="rounded-lg border border-white/10 bg-white/[0.03] p-3.5">
              <div className="flex items-start gap-2.5">
                <CircleAlert className={`mt-0.5 h-4 w-4 shrink-0 ${finding.tone === "rose" ? "text-rose-400" : "text-amber-400"}`} aria-hidden="true" />
                <div>
                  <p className="text-sm leading-snug font-semibold text-white">{finding.title}</p>
                  <p className="mt-1 text-[0.82rem] leading-snug text-ink-300">
                    <span className="font-semibold text-brand-300">Fix:</span> {finding.fix}
                  </p>
                </div>
              </div>
            </div>
          ))}
          <div className="rounded-lg bg-white/5 p-3.5">
            <div className="flex items-center justify-between text-[0.82rem]">
              <span className="font-medium text-ink-200">DPDP security checklist</span>
              <span className="font-mono text-ink-300">5 of 12 in place</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
              <div className="h-full w-5/12 rounded-full bg-gradient-to-r from-brand-400 to-brand-500" />
            </div>
          </div>
        </div>
        <figcaption className="border-t border-white/10 px-5 py-2.5 text-center text-xs text-ink-300">
          Illustration of a CyberLab report. Not a real customer.
        </figcaption>
      </figure>
    </div>
  );
}

function LatestNews() {
  const { status, data, reload } = useNews();
  const now = useNow(60_000);
  const items = data?.items?.slice(0, 6) || [];
  return (
    <Section>
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading
            eyebrow="Live cyber news"
            title="What is happening right now"
            lead="Cybercrime, data breaches and new threats from India and around the world, updated through the day."
          />
          <Button to="/news" variant="outline">
            <Rss className="h-4 w-4" aria-hidden="true" /> All cyber news
          </Button>
        </div>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy={status === "loading"}>
          {status === "loading" && !items.length && <NewsSkeleton count={6} />}
          {items.map((item) => (
            <NewsCard key={item.id} item={item} now={now} compact />
          ))}
        </div>
        {status === "error" && !items.length && (
          <Card className="mt-10 p-6 text-center">
            <p className="text-ink-600 dark:text-ink-300">The news feed could not be loaded just now.</p>
            <Button variant="outline" size="sm" className="mt-3" onClick={reload}>Try again</Button>
          </Card>
        )}
      </Container>
    </Section>
  );
}

function LatestArticles() {
  const { status, data } = useSanityQuery(QUERIES.posts, { start: 0, end: 3 });
  if (status !== "ready" || !data?.length) return null;
  return (
    <Section tone="muted">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Insights" title="Guides from our team" lead="Practical security write-ups, tutorials and explainers." />
          <Button to="/articles" variant="outline">All articles</Button>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {data.map((post) => (
            <ArticleCard key={post._id} post={post} />
          ))}
        </div>
      </Container>
    </Section>
  );
}

export default function Home() {
  const now = useNow();
  const offers = activeOffers(now).filter((offer) => ["founding", "split", "free-check"].includes(offer.id));
  const mainServices = SERVICES.slice(0, 3);

  return (
    <>
      <Seo path="/" jsonLd={ORGANISATION_JSON_LD} />

      {/* Hero */}
      <section className="surface-dark relative overflow-hidden">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" aria-hidden="true" />
        <div className="pointer-events-none absolute -top-48 -left-24 h-[32rem] w-[32rem] rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
        <Container className="relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-24">
          <div>
            <Badge tone="dark" className="!px-3 !py-1.5 text-left !whitespace-normal">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-300" aria-hidden="true" /> Security and DPDP compliance for small businesses in India
            </Badge>
            <h1 className="mt-6 text-4xl leading-[1.08] font-bold text-balance sm:text-5xl lg:text-[3.5rem]">
              Get secure and <span className="bg-gradient-to-r from-brand-300 to-brand-500 bg-clip-text text-transparent">DPDP-ready</span> before {DPDP_DEADLINE_LABEL}.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-pretty text-ink-300">
              CyberLab tests your website, email, network and laptops the way an attacker would, fixes what is exposed, and gives you a
              plain-language report you can show your customers and auditors.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/free-check" size="lg">
                Get a free security check <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button to="/pricing" size="lg" variant="outline-light">
                Pricing and offers
              </Button>
            </div>
            <ul className="mt-8 grid max-w-xl gap-x-6 gap-y-2 text-sm text-ink-200 sm:grid-cols-2">
              {[
                "Led by a Certified Ethical Hacker (CEH)",
                "Written permission before every test",
                "Fixed prices from ₹15,000",
                "Reports in plain language",
                "Pay half on delivery",
                "Free retest after you fix",
              ].map((point) => (
                <li key={point} className="flex items-center gap-2">
                  <Check className="h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" /> {point}
                </li>
              ))}
            </ul>
          </div>
          <SampleReport />
        </Container>
      </section>

      {/* Deadline */}
      <section className="border-y border-ink-800 bg-ink-950 text-ink-200">
        <Container className="grid items-center gap-8 py-10 lg:grid-cols-[auto_1fr]">
          <div>
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-amber-300 uppercase">Until the main DPDP duties apply</p>
            <DeadlineCountdown className="mt-3" />
          </div>
          <dl className="grid gap-6 sm:grid-cols-3 lg:pl-8">
            {DPDP_FACTS.map((fact) => (
              <div key={fact.value} className="border-l-2 border-brand-500/60 pl-4">
                <dt className="sr-only">{fact.label}</dt>
                <dd>
                  <span className="block font-display text-2xl font-bold text-white">{fact.value}</span>
                  <span className="mt-1 block text-sm leading-snug text-ink-300">{fact.label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* Services */}
      <Section>
        <Container>
          <SectionHeading
            eyebrow="What we do"
            title="Find the problems. Fix them. Prove it."
            lead="Most breaches start with weak passwords, exposed admin panels, old software or bad cloud settings. We find those gaps, explain them in plain language and help you close them."
          />
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {mainServices.map((service) => (
              <Card key={service.id} interactive className="relative flex flex-col p-6">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300">
                  <service.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl leading-snug font-bold">
                  <Link to={`/services#${service.id}`} className="after:absolute after:inset-0 after:rounded-2xl">{service.name}</Link>
                </h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{service.summary}</p>
                <p className="mt-auto pt-5 text-sm font-semibold text-ink-900 dark:text-white">{service.price}</p>
              </Card>
            ))}
          </div>
          <p className="mt-8 text-ink-600 dark:text-ink-300">
            Also: cloud and configuration reviews, incident readiness, security awareness sessions, fixes and Boswas Guard monitoring.{" "}
            <Link to="/services" className="link">See all services</Link>
          </p>
        </Container>
      </Section>

      {/* Instant check */}
      <section className="surface-dark relative overflow-hidden">
        <div className="pointer-events-none absolute top-0 right-0 h-80 w-80 rounded-full bg-brand-500/15 blur-3xl" aria-hidden="true" />
        <Container className="relative grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <Eyebrow className="!text-brand-300">Free instant check</Eyebrow>
            <h2 className="mt-3 text-3xl leading-tight font-bold text-balance sm:text-4xl">What can an outsider see about your business in 10 seconds?</h2>
            <p className="mt-4 text-lg leading-relaxed text-ink-300">
              Type your domain. We read your public DNS records and the headers your website sends to every visitor, then explain what we
              find in plain words. Nothing is scanned or attacked.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
            <DomainCheckInput />
            <ul className="mt-5 grid gap-2 text-sm text-ink-300 sm:grid-cols-2">
              {["Can fraudsters email as you?", "Is your HTTPS set up correctly?", "Is your certificate about to expire?", "Are basic protections switched on?"].map((point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" aria-hidden="true" /> {point}
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Industries */}
      <Section tone="muted">
        <Container>
          <SectionHeading
            eyebrow="Who we work with"
            title="Businesses that hold personal data and have no security team"
            lead="If you keep customer, patient, student or employee records and nobody on your staff is paid to protect them, this is for you."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((industry) => (
              <div key={industry.name} className="relative rounded-2xl border border-ink-200 bg-ink-50 p-6 dark:border-ink-800 dark:bg-ink-900">
                <industry.icon className="h-6 w-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">
                  {industry.to ? <Link to={industry.to} className="after:absolute after:inset-0 after:rounded-2xl">{industry.name}</Link> : industry.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-ink-700 dark:text-ink-200">{industry.data}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-600 dark:text-ink-400">{industry.risks}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Process */}
      <Section>
        <Container>
          <SectionHeading eyebrow="How it works" title="From first look to fixed, in six steps" />
          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS.map((step, index) => (
              <li key={step.title} className="relative pl-14">
                <span className="absolute top-0 left-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-ink-900 font-mono text-sm font-bold text-brand-300 dark:bg-brand-500/15">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-lg font-bold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{step.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Offers */}
      <Section tone="muted">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Offers" title="Easier on your budget" lead="Launch pricing for our first customers, and payment terms that keep the risk on our side." />
            <Button to="/pricing" variant="outline">All prices and offers</Button>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} showTerms={false} />
            ))}
          </div>
        </Container>
      </Section>

      <LatestNews />

      {/* Principles */}
      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="How we work" title="Security you can understand, from people who tell you the truth" />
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

      {/* FAQ */}
      <Section>
        <Container size="narrow">
          <SectionHeading eyebrow="Questions" title="What owners ask us first" align="center" />
          <div className="mt-10">
            <Faq items={HOME_FAQ} />
          </div>
        </Container>
      </Section>

      <LatestArticles />

      <CtaBand />
    </>
  );
}
