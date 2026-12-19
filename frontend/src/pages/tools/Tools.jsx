import { Link } from "react-router";
import { ArrowUpRight, EyeOff, Lock, ServerOff } from "lucide-react";
import { CtaBand } from "../../components/CtaBand.jsx";
import { Badge, Card, Container, PageHero, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { SITE } from "../../config/site.js";
import { TOOLS } from "../../content/tools.js";
import { Seo } from "../../lib/head.jsx";

const GROUPS = [
  { title: "Check a website", lead: "Type a domain. See what the internet can already see.", ids: ["combined-check", "security-check", "dpdp-website-check"] },
  { title: "Get DPDP-ready", lead: "Find your gaps, write your notice, review vendor contracts, prepare for a breach.", ids: ["dpdp-readiness", "privacy-notice", "vendor-clauses", "breach-response"] },
  { title: "Everyday security", lead: "Quick answers for you and your staff.", ids: ["link-check", "password-strength"] },
];

const PROMISES = [
  { icon: EyeOff, title: "No sign-up, no tracking", text: "Open a tool and use it. There are no accounts, no analytics and no advertising scripts on this site." },
  { icon: Lock, title: "Browser tools stay in your browser", text: "The self-check, the builders, the link checker and the password tool do all their work on your device. Nothing you type is sent to us." },
  { icon: ServerOff, title: "Website checks only read what is public", text: "The two website checks look at public DNS records and pages your site shows to every visitor. Nothing is scanned or attacked, and results are not saved." },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  itemListElement: TOOLS.map((tool, index) => ({
    "@type": "ListItem",
    position: index + 1,
    item: { "@type": "WebApplication", name: tool.name, description: tool.blurb, url: `${SITE.url}${tool.to}`, applicationCategory: "SecurityApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: 0, priceCurrency: "INR" } },
  })),
};

export default function Tools() {
  return (
    <>
      <Seo
        title="Free security and DPDP compliance tools"
        description="Nine free tools for Indian businesses: combined security and DPDP report, website security check, DPDP website check, DPDP readiness self-check, privacy notice builder, vendor contract checklist, breach response planner, suspicious link checker and password strength. No sign-up."
        jsonLd={JSON_LD}
      />
      <PageHero
        align="center"
        eyebrow="Free tools"
        title={<>Nine tools. <span className="text-neon">Zero sign-ups.</span></>}
        lead="Check a website, test your DPDP readiness, write a privacy notice, plan for a breach. Built by the people who do the audits, free for everyone."
      />

      <Section>
        <Container className="space-y-20">
          {GROUPS.map((group) => (
            <div key={group.title}>
              <SectionHeading title={group.title} lead={group.lead} />
              <div className={`mt-10 grid gap-5 ${group.ids.length === 2 || group.ids.length === 4 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
                {TOOLS.filter((tool) => group.ids.includes(tool.id)).map((tool) => (
                  <Card key={tool.id} interactive className="rise group relative flex flex-col p-8">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-950 text-white dark:bg-white/10">
                        <tool.icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <ArrowUpRight className="h-5 w-5 text-ink-400 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" aria-hidden="true" />
                    </div>
                    <h3 className="mt-6 text-2xl font-semibold">
                      <Link to={tool.to} className="after:absolute after:inset-0 after:rounded-2xl">{tool.name}</Link>
                    </h3>
                    <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{tool.blurb}</p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-6">
                      <Badge tone="neutral">{tool.time}</Badge>
                      <Badge tone="neutral">Runs {tool.runs.toLowerCase()}</Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </Container>
      </Section>

      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="Your data" title="A privacy company’s tools should not collect your data." />
          <div className="mt-12 grid gap-x-10 gap-y-10 md:grid-cols-3">
            {PROMISES.map((item) => (
              <div key={item.title} className="rise">
                <item.icon className="h-7 w-7 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-semibold">{item.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{item.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <CtaBand
        title="Tools find the obvious. An audit finds the rest."
        text="Weak passwords, vulnerable plugins, exposed admin pages and unencrypted laptops are invisible from outside. A person has to look."
        primary={{ label: "See what an audit covers", to: "/services#security-audit" }}
        secondary={{ label: "Pricing and offers", to: "/pricing" }}
      />
    </>
  );
}
