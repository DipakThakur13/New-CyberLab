import { Link } from "react-router";
import { ArrowRight, ArrowLeft, Lock } from "lucide-react";
import { TOOLS } from "../content/tools.js";
import { Badge, Card, Container, Section, Stage } from "./ui/Layout.jsx";

const NEXT_TOOLS = {
  "combined-check": ["dpdp-readiness", "privacy-notice", "vendor-clauses"],
  "security-check": ["combined-check", "dpdp-website-check", "dpdp-readiness"],
  "dpdp-website-check": ["combined-check", "privacy-notice", "vendor-clauses"],
  "dpdp-readiness": ["privacy-notice", "breach-response", "vendor-clauses"],
  "privacy-notice": ["vendor-clauses", "dpdp-website-check", "breach-response"],
  "breach-response": ["vendor-clauses", "dpdp-readiness", "security-check"],
  "vendor-clauses": ["dpdp-readiness", "privacy-notice", "combined-check"],
  "link-check": ["security-check", "password-strength", "breach-response"],
  "password-strength": ["security-check", "link-check", "dpdp-readiness"],
};

/** The frame shared by every free tool: a lit stage with the tool's control in it, then results, then other tools. */
export function ToolShell({ tool, title, lead, control, note, children }) {
  const nextIds = NEXT_TOOLS[tool.id];
  const others = nextIds
    ? nextIds.map((id) => TOOLS.find((item) => item.id === id)).filter(Boolean)
    : TOOLS.filter((item) => item.id !== tool.id).slice(0, 3);
  return (
    <>
      <Stage as="header">
        <Container size="narrow" className="pt-36 pb-16 text-center sm:pt-44 sm:pb-20">
          <Link to="/tools" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All free tools
          </Link>
          <div className="mt-6 flex justify-center">
            <span className="glass inline-flex h-16 w-16 items-center justify-center rounded-[1.25rem] text-white">
              <tool.icon className="h-7 w-7" aria-hidden="true" />
            </span>
          </div>
          <h1 className="mt-6 text-4xl leading-[1.06] font-semibold text-balance sm:text-6xl">{title}</h1>
          <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-pretty text-ink-300 sm:text-xl">{lead}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Badge tone="dark">Free</Badge>
            <Badge tone="dark">No sign-up</Badge>
            <Badge tone="dark"><Lock className="h-3 w-3" aria-hidden="true" /> Runs {tool.runs.toLowerCase()}</Badge>
          </div>
          {control && <div className="mx-auto mt-10 max-w-2xl text-left">{control}</div>}
          {note && <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-ink-400">{note}</p>}
        </Container>
      </Stage>

      {children}

      <Section tone="muted" className="!py-16 print:hidden">
        <Container>
          <h2 className="text-2xl font-semibold sm:text-3xl">More free tools</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {others.map((item) => (
              <Card key={item.id} interactive className="relative p-6">
                <item.icon className="h-6 w-6 text-brand-600 dark:text-brand-300" aria-hidden="true" />
                <h3 className="mt-4 text-lg font-semibold">
                  <Link to={item.to} className="after:absolute after:inset-0 after:rounded-2xl">{item.name}</Link>
                </h3>
                <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{item.blurb}</p>
                <p className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600 dark:text-brand-300">
                  Open <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </p>
              </Card>
            ))}
          </div>
        </Container>
      </Section>
    </>
  );
}
