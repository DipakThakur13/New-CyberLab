import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ArrowRight, ArrowUpRight, Check, CircleAlert, Globe, RotateCcw, Rss } from "lucide-react";
import { ArticleCard } from "../components/ArticleCard.jsx";
import { CtaBand } from "../components/CtaBand.jsx";
import { DeadlineChip, DeadlineCountdown } from "../components/DeadlineCountdown.jsx";
import { NeonInput } from "../components/NeonInput.jsx";
import { NewsCard, NewsSkeleton } from "../components/NewsCard.jsx";
import { OfferCard } from "../components/OfferCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Faq, faqJsonLd } from "../components/ui/Faq.jsx";
import { Badge, Card, Container, Eyebrow, Section, SectionHeading, Stage } from "../components/ui/Layout.jsx";
import { DPDP_DEADLINE_LABEL, SITE } from "../config/site.js";
import { DPDP_FACTS } from "../content/dpdp.js";
import { activeOffers } from "../content/pricing.js";
import { INDUSTRIES, PRINCIPLES, PROCESS, SERVICES, serviceLabel } from "../content/services.js";
import { TOOLS } from "../content/tools.js";
import { useNews } from "../hooks/useNews.js";
import { useNow } from "../hooks/useNow.js";
import { useSanityQuery } from "../hooks/usePosts.js";
import { cx } from "../lib/format.js";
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
    q: "Are the free tools really free?",
    a: "Yes. There is no sign-up and no limit beyond fair use. The checks that run in your browser never send what you type anywhere; the two website checks only read what your site already shows to every visitor.",
  },
  {
    q: "What does it cost?",
    a: "Audits start at ₹15,000 with a fixed price by company size, paid half at the start and half on delivery.",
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

const TRUST = ["Led by a Certified Ethical Hacker", "Written permission before every test", "Fixed prices from ₹15,000", "Pay half on delivery"];

function HeroCheck() {
  const navigate = useNavigate();
  const [domain, setDomain] = useState("");
  const submit = (event) => {
    event.preventDefault();
    const value = domain.trim();
    navigate(value ? `/tools/security-check?domain=${encodeURIComponent(value)}` : "/tools/security-check");
  };
  return <NeonInput id="hero-domain" label="Your website or email domain" value={domain} onChange={setDomain} onSubmit={submit} button="Check my site" icon={Globe} />;
}

/** An illustration of what a customer receives. Clearly labelled as a sample. */
function SampleReport() {
  const findings = [
    { tone: "rose", level: "Urgent", title: "Admin login is open to the whole internet", fix: "Restrict it to your office and add two-step sign-in." },
    { tone: "rose", level: "Urgent", title: "Anyone can send email as your domain", fix: "Publish SPF and DMARC records. Twenty minutes." },
    { tone: "amber", level: "Important", title: "Two staff laptops are not encrypted", fix: "Turn on BitLocker. A lost laptop then stays a lost laptop." },
  ];
  return (
    <figure className="glass rise mx-auto max-w-4xl rounded-[2rem] p-2 text-left">
      <div className="rounded-[1.6rem] bg-ink-950/60 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-white">Security report</p>
            <p className="text-xs text-ink-400">Plain language. Ranked by urgency. A fix for every finding.</p>
          </div>
          <Badge tone="dark">Sample</Badge>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-[0.8fr_1.2fr]">
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {[["2", "Urgent", "text-rose-300"], ["4", "Important", "text-amber-300"], ["7", "Minor", "text-ink-100"]].map(([count, label, color]) => (
                <div key={label} className="rounded-2xl bg-white/[0.06] py-3 text-center">
                  <div className={cx("font-display text-3xl font-semibold", color)}>{count}</div>
                  <div className="text-[0.68rem] tracking-wide text-ink-300 uppercase">{label}</div>
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-white/[0.06] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-ink-100">DPDP security checklist</span>
                <span className="text-ink-300">5 of 12</span>
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                <div className="h-full w-5/12 rounded-full bg-gradient-to-r from-neon-cyan via-neon-blue to-neon-violet" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-white/[0.06] p-4 text-sm">
              <span className="inline-flex items-center gap-2 font-medium text-ink-100">
                <RotateCcw className="h-4 w-4 text-emerald-400" aria-hidden="true" /> Free retest
              </span>
              <span className="text-ink-300">within 30 days</span>
            </div>
          </div>
          <ul className="space-y-2.5">
            {findings.map((finding) => (
              <li key={finding.title} className="flex items-start gap-3 rounded-2xl bg-white/[0.06] p-4">
                <CircleAlert className={cx("mt-0.5 h-4 w-4 shrink-0", finding.tone === "rose" ? "text-rose-400" : "text-amber-400")} aria-hidden="true" />
                <div>
                  <p className="text-sm leading-snug font-semibold text-white">{finding.title}</p>
                  <p className="mt-1 text-[0.82rem] leading-snug text-ink-300">
                    <span className="font-semibold text-brand-300">Fix:</span> {finding.fix}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <figcaption className="px-5 py-3 text-center text-xs text-ink-400">Illustration of a CyberLab report. Not a real customer.</figcaption>
    </figure>
  );
}

function ToolsBento() {
  // Featured combined check across the top, then two wide, three narrow, three narrow (9 tools on 6 cols).
  const span = (index) => (index === 0 ? "md:col-span-6" : index < 3 ? "md:col-span-3" : "md:col-span-2");
  return (
    <div className="mt-12 grid gap-5 md:grid-cols-6">
      {TOOLS.map((tool, index) => (
        <Card key={tool.id} interactive className={cx("rise group relative flex flex-col p-7", span(index))}>
          <div className="flex items-center justify-between">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-950 text-white dark:bg-white/10">
              <tool.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <Badge tone={tool.kind === "DPDP" ? "violet" : tool.kind === "Security" ? "sky" : "brand"}>{tool.kind}</Badge>
          </div>
          <h3 className="mt-6 text-xl font-semibold">
            <Link to={tool.to} className="after:absolute after:inset-0 after:rounded-2xl">{tool.name}</Link>
          </h3>
          <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{tool.blurb}</p>
          <p className="mt-auto flex items-center justify-between pt-6 text-sm text-ink-500 dark:text-ink-400">
            <span>{tool.time} · {tool.runs.toLowerCase()}</span>
            <ArrowUpRight className="h-5 w-5 text-ink-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" aria-hidden="true" />
          </p>
        </Card>
      ))}
    </div>
  );
}

function LatestNews() {
  const { status, data, reload } = useNews();
  const now = useNow(60_000);
  const items = data?.items?.slice(0, 6) || [];
  return (
    <Section tone="muted">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Live cyber news" title="What is happening right now." lead="Cybercrime, data breaches and new threats from India and around the world, updated through the day." />
          <Button to="/news" variant="outline">
            <Rss className="h-4 w-4" aria-hidden="true" /> All cyber news
          </Button>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-busy={status === "loading"}>
          {status === "loading" && !items.length && <NewsSkeleton count={6} />}
          {items.map((item) => (
            <NewsCard key={item.id} item={item} now={now} compact />
          ))}
        </div>
        {status === "error" && !items.length && (
          <Card className="mt-12 p-8 text-center">
            <p className="text-ink-600 dark:text-ink-300">The news feed could not be loaded just now.</p>
            <Button variant="outline" size="sm" className="mt-4" onClick={reload}>Try again</Button>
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
          <SectionHeading eyebrow="Insights" title="Guides from our team." lead="Practical security write-ups, tutorials and explainers." />
          <Button to="/articles" variant="outline">All articles</Button>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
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
  const offers = activeOffers(now).filter((offer) => ["founding", "split", "education"].includes(offer.id));
  const [audit, vapt, dpdp, ...others] = SERVICES;

  return (
    <>
      <Seo path="/" jsonLd={ORGANISATION_JSON_LD} />

      {/* Hero */}
      <Stage as="section">
        <Container className="pt-36 pb-20 text-center sm:pt-48 sm:pb-28">
          <Link to="/dpdp" className="glass inline-flex items-center gap-2.5 rounded-full py-1.5 pr-3 pl-3.5 text-sm text-ink-200 transition hover:text-white">
            <span className="h-2 w-2 animate-pulse-dot rounded-full bg-amber-400" aria-hidden="true" />
            <span><DeadlineChip /></span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <h1 className="mx-auto mt-8 max-w-5xl text-[2.9rem] leading-[1.02] font-semibold text-balance sm:text-7xl lg:text-[5.4rem]">
            Secure your business. Be <span className="text-neon">DPDP-ready</span>.
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-pretty text-ink-300 sm:text-xl">
            CyberLab tests your website, email, network and laptops the way an attacker would, fixes what is exposed, and explains it in plain
            language — before the DPDP duties apply on {DPDP_DEADLINE_LABEL}.
          </p>
          <div className="mx-auto mt-10 max-w-2xl">
            <HeroCheck />
            <p className="mt-4 text-sm text-ink-400">Free website security check · 10 seconds · nothing is scanned or attacked</p>
          </div>
          <ul className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-x-7 gap-y-2 text-sm text-ink-200">
            {TRUST.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" /> {point}
              </li>
            ))}
          </ul>
          <div className="mt-16">
            <SampleReport />
          </div>
        </Container>
      </Stage>

      {/* Free tools */}
      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Free tools" title="Check it yourself, right now." lead="Nine tools for security and DPDP compliance. No sign-up, and most of them never send what you type anywhere." />
            <Button to="/tools" variant="outline">All free tools</Button>
          </div>
          <ToolsBento />
        </Container>
      </Section>

      {/* Services */}
      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="What we do" title="Find the problems. Fix them. Prove it." lead="Most breaches start with weak passwords, exposed admin panels, old software or bad cloud settings. We find those gaps, explain them in plain language and help you close them." />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            {[audit, vapt, dpdp].map((service) => (
              <Card key={service.id} interactive className="rise relative flex flex-col bg-ink-50 p-8 dark:bg-ink-850">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white">
                  <service.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-6 text-2xl leading-tight font-semibold">
                  <Link to={`/services#${service.id}`} className="after:absolute after:inset-0 after:rounded-2xl">{service.name}</Link>
                </h3>
                <p className="mt-3 leading-relaxed text-ink-600 dark:text-ink-300">{service.summary}</p>
                <p className="mt-auto pt-6 text-sm font-semibold text-ink-950 dark:text-white">{service.price}</p>
              </Card>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {others.map((service) => (
              <Link
                key={service.id}
                to={service.cta.to || `/services#${service.id}`}
                className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-ink-50 px-4 py-2 text-sm font-medium text-ink-800 transition hover:border-ink-400 dark:border-white/10 dark:bg-white/5 dark:text-ink-100 dark:hover:bg-white/10"
              >
                <service.icon className="h-4 w-4 text-brand-600 dark:text-brand-300" aria-hidden="true" /> {serviceLabel(service)}
              </Link>
            ))}
            <Link to="/services" className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-brand-600 dark:text-brand-300">
              All services <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Container>
      </Section>

      {/* DPDP deadline */}
      <Stage as="section">
        <Container className="grid items-center gap-12 py-24 sm:py-28 lg:grid-cols-2">
          <div className="rise">
            <Eyebrow className="!text-amber-300">India’s data protection law</Eyebrow>
            <h2 className="mt-2 text-4xl leading-[1.06] font-semibold text-balance sm:text-5xl">The main DPDP duties apply from {DPDP_DEADLINE_LABEL}.</h2>
            <p className="mt-5 text-lg leading-relaxed text-ink-300">
              The Act applies to almost every business that keeps customer or employee data in digital form. Its largest penalty is for failing
              to keep that data secure.
            </p>
            <DeadlineCountdown className="mt-8" />
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="/tools/dpdp-website-check" variant="light">Check my website for DPDP</Button>
              <Button to="/dpdp" variant="outline-light">Read the plain-language guide</Button>
            </div>
          </div>
          <dl className="grid gap-4">
            {DPDP_FACTS.map((fact) => (
              <div key={fact.value} className="glass rise flex flex-col gap-2 rounded-3xl p-6 sm:flex-row sm:items-center sm:gap-6">
                <dt className="order-2 leading-snug text-ink-300">{fact.label}</dt>
                <dd className="order-1 shrink-0 font-display text-4xl font-semibold tracking-tight whitespace-nowrap text-white sm:w-56 sm:text-5xl">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </Stage>

      {/* Industries */}
      <Section>
        <Container>
          <SectionHeading eyebrow="Who we work with" title="Businesses that hold personal data and have no security team." lead="If you keep customer, patient, student or employee records and nobody on your staff is paid to protect them, this is for you." />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((industry) => (
              <Card key={industry.name} interactive={Boolean(industry.to)} className="rise relative p-7">
                <industry.icon className="h-7 w-7 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                <h3 className="mt-5 text-xl font-semibold">
                  {industry.to ? <Link to={industry.to} className="after:absolute after:inset-0 after:rounded-2xl">{industry.name}</Link> : industry.name}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-ink-800 dark:text-ink-100">{industry.data}</p>
                <p className="mt-2 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-400">{industry.risks}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      {/* Process */}
      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="How it works" title="From first look to fixed, in six steps." lead="Agreed in writing before any testing starts. You always know what we are testing, what we found and what to fix first." />
          <ol className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {PROCESS.map((step, index) => (
              <li key={step.title} className="rise">
                <span className="text-neon font-display text-5xl font-semibold tracking-tight">{String(index + 1).padStart(2, "0")}</span>
                <h3 className="mt-3 text-xl font-semibold">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{step.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      {/* Offers */}
      <Section>
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="Offers" title="Easier on your budget." lead="Launch pricing for our first customers, and payment terms that keep the risk on our side." />
            <Button to="/pricing" variant="outline">All prices and offers</Button>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} showTerms={false} />
            ))}
          </div>
        </Container>
      </Section>

      <LatestNews />

      {/* Principles */}
      <Section>
        <Container>
          <SectionHeading eyebrow="How we work" title="Security you can understand, from people who tell you the truth." />
          <div className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {PRINCIPLES.map((principle) => (
              <div key={principle.title} className="rise">
                <principle.icon className="h-7 w-7 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-semibold">{principle.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{principle.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <LatestArticles />

      {/* FAQ */}
      <Section>
        <Container size="narrow">
          <SectionHeading eyebrow="Questions" title="What owners ask us first." align="center" />
          <div className="mt-12">
            <Faq items={HOME_FAQ} />
          </div>
        </Container>
      </Section>

      <CtaBand />
    </>
  );
}
