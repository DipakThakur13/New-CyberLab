import { BellRing, CalendarClock, FileText, LayoutDashboard, Radar, RefreshCw } from "lucide-react";
import { LeadForm } from "../components/LeadForm.jsx";
import { Badge, Card, Container, PageHero, Section, SectionHeading } from "../components/ui/Layout.jsx";
import { Seo } from "../lib/head.jsx";

const FEATURES = [
  { icon: RefreshCw, title: "Weekly automated checks", text: "The outside checks from our audit — website, email domain, certificates, open ports, outdated software — rerun every week." },
  { icon: BellRing, title: "Alerts you can act on", text: "When something new is exposed, you get a message that says what changed and what to do, in plain language." },
  { icon: LayoutDashboard, title: "One-page dashboard", text: "Your current security posture and your DPDP security checklist, without logging into five tools." },
  { icon: FileText, title: "Monthly report", text: "A dated record of ongoing monitoring that you can show to customers, auditors and insurers." },
];

const STAGES = [
  { when: "Now", title: "Audits, by hand", text: "Every audit we deliver teaches us which checks matter most to small businesses. Guard is built from that." },
  { when: "Mid-2027", title: "Guard, first release", text: "Weekly cloud checks, alerts, dashboard and monthly report." },
  { when: "2028", title: "Office devices", text: "A small agent for Windows and Linux computers that checks disk encryption, updates, firewall and backups." },
];

export default function Guard() {
  return (
    <>
      <Seo
        title="Boswas Guard — weekly security monitoring for small businesses (waitlist)"
        description="Boswas Guard reruns your security checks every week, alerts you when something changes and produces a monthly report for auditors. Planned for mid-2027 at ₹2,000–₹10,000 a month. Join the waitlist."
      />
      <PageHero
        eyebrow="Boswas Guard"
        title="Your security audit, repeated every week"
        lead="An audit is a photograph. Guard is the camera that keeps running: it watches what the internet can see of your business and tells you when something changes."
      >
        <div className="flex flex-wrap items-center gap-3">
          <Badge tone="amber"><CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> In development · first release planned for mid-2027</Badge>
          <Badge tone="dark">Planned ₹2,000–₹10,000 a month</Badge>
        </div>
      </PageHero>

      <Section>
        <Container>
          <SectionHeading eyebrow="What it will do" title="Monitoring that a business owner can read" />
          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {FEATURES.map((feature) => (
              <Card key={feature.title} className="p-6">
                <feature.icon className="h-6 w-6 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-bold">{feature.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{feature.text}</p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="muted">
        <Container>
          <SectionHeading eyebrow="Roadmap" title="Where it stands, honestly" lead="Guard does not exist as a product yet. This is the plan, and we will only take your money when there is something real to use." />
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STAGES.map((stage, index) => (
              <li key={stage.title} className="rounded-2xl border border-ink-200 bg-ink-50 p-6 dark:border-ink-800 dark:bg-ink-900">
                <Badge tone={index === 0 ? "brand" : "neutral"}>{stage.when}</Badge>
                <h3 className="mt-4 text-lg font-bold">{stage.title}</h3>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{stage.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <SectionHeading
              eyebrow="Waitlist"
              title="Be first in, at the launch price"
              lead="Join the waitlist and keep the launch price for your first twelve months. Joining is free and does not commit you to anything."
            />
            <p className="mt-6 flex items-start gap-3 text-ink-600 dark:text-ink-300">
              <Radar className="mt-1 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
              We will write to you when early access opens, and not before. No newsletters.
            </p>
          </div>
          <Card className="p-6 sm:p-8">
            <LeadForm kind="guard-waitlist" defaults={{ offer: "GUARD-EARLY" }} />
          </Card>
        </Container>
      </Section>
    </>
  );
}
