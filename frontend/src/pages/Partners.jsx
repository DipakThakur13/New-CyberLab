import { BadgePercent, FileText, Handshake, UserCheck } from "lucide-react";
import { LeadForm } from "../components/LeadForm.jsx";
import { Card, Container, PageHero, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { DPDP_DEADLINE_LABEL } from "../config/site.js";
import { Seo } from "../lib/head.jsx";

const BENEFITS = [
  { icon: BadgePercent, title: "10–20% of every engagement", text: "You earn a share of each audit or assessment your client books, paid when they pay us." },
  { icon: UserCheck, title: "Your client stays your client", text: "We do the security work and nothing else. We do not sell accounting, IT support or software." },
  { icon: FileText, title: "A report with your name on it too", text: "If you like, the report is co-branded, and you join the walkthrough call." },
  { icon: Handshake, title: "No targets, no fees", text: "Refer one client a year or twenty. There is nothing to sign up for beyond a one-page agreement." },
];

const STEPS = [
  "Tell us about your firm using the form.",
  "We send a one-page referral agreement and a short brief you can forward to clients.",
  "You introduce a client. We agree a scope and fixed quote, and take it from there.",
  "When the client pays, you get your share.",
];

export default function Partners() {
  return (
    <>
      <Seo
        title="Partner programme for CA firms and IT vendors"
        description="Your clients are asking about the DPDP Act. Refer them to CyberLab for security audits and DPDP readiness, and earn 10–20% of every engagement. For chartered accountants, IT vendors and consultants."
      />
      <PageHero
        eyebrow="Partner programme"
        title="Your clients are asking about DPDP. Give them an answer."
        lead={`Chartered accountants and IT vendors are the first people a small business asks about the ${DPDP_DEADLINE_LABEL} deadline. Refer the security work to us and earn 10–20% of each engagement.`}
      />

      <Section>
        <Container>
          <SectionHeading eyebrow="Why partner" title="A security team for your clients, without hiring one" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {BENEFITS.map((benefit) => (
              <Card key={benefit.title} className="p-6">
                <benefit.icon className="h-6 w-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">{benefit.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{benefit.text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="muted">
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading eyebrow="How it works" title="Four steps" />
            <ol className="mt-8 space-y-5">
              {STEPS.map((step, index) => (
                <li key={step} className="flex gap-4">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink-900 font-mono text-sm font-bold text-brand-300 dark:bg-brand-500/15">{index + 1}</span>
                  <p className="pt-1 leading-relaxed text-ink-700 dark:text-ink-200">{step}</p>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
              The exact share depends on the size of the engagement and is fixed in the referral agreement before you introduce anyone.
            </p>
          </div>
          <Card className="p-6 sm:p-8">
            <h2 className="text-2xl font-bold">Become a partner</h2>
            <LeadForm kind="partner" className="mt-6" />
          </Card>
        </Container>
      </Section>
    </>
  );
}
