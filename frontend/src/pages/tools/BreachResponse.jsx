import { useMemo, useState } from "react";
import { AlarmClock, PhoneCall } from "lucide-react";
import { CopyBox } from "../../components/CopyBox.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Badge, Card, Container, Section } from "../../components/ui/Layout.jsx";
import { SITE } from "../../config/site.js";
import { toolById } from "../../content/tools.js";
import { useNow } from "../../hooks/useNow.js";
import { BREACH_DATA, INCIDENTS, PLAN, deadlines, drafts } from "../../lib/breach.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";

const fmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

/** datetime-local value ("2027-06-01T10:00") → timestamp in the visitor's own time zone. */
const toTime = (value) => (value ? new Date(value).getTime() : null);

export default function BreachResponse() {
  const now = useNow(60_000);
  const [form, setForm] = useState({ aware: "", business: "", contact: "", incident: "account", data: ["contact"], people: "" });
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggle = (id) => setForm((current) => ({ ...current, data: current.data.includes(id) ? current.data.filter((item) => item !== id) : [...current.data, id] }));

  const awareAt = toTime(form.aware);
  const clock = awareAt ? deadlines(awareAt, now) : null;
  const texts = useMemo(() => drafts({ ...form, awareAt }), [form, awareAt]);
  const hours = clock?.hoursLeft;

  return (
    <>
      <Seo
        title="Breach response planner: your 72-hour DPDP deadline and draft notices"
        description="Had a data breach? Enter when you found out and get your 72-hour reporting deadline under India's DPDP Rules, a step-by-step response plan and draft notices for affected people and the Data Protection Board. Free, private."
      />
      <ToolShell
        tool={toolById("breach-response")}
        title="A data breach. What now?"
        lead="Tell us when you found out. Get your reporting deadline, a step-by-step plan and draft notices for the people affected and for the Data Protection Board."
        note="Nothing you type here is sent or saved. It is safe to use during a real incident."
      >
        <Section>
          <Container className="grid items-start gap-10 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="space-y-6">
              <Card className="space-y-5 p-6 sm:p-8">
                <div>
                  <label htmlFor="br-aware" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">When did you become aware of the breach?</label>
                  <input id="br-aware" type="datetime-local" className="field" value={form.aware} onChange={set("aware")} />
                </div>
                <div>
                  <label htmlFor="br-incident" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">What happened?</label>
                  <select id="br-incident" className="field" value={form.incident} onChange={set("incident")}>
                    {INCIDENTS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                  </select>
                </div>
                <fieldset>
                  <legend className="text-sm font-medium text-ink-800 dark:text-ink-100">What kind of personal data was involved?</legend>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {BREACH_DATA.map((item) => (
                      <label key={item.id} className="cursor-pointer rounded-full border border-ink-200 px-3.5 py-1.5 text-sm font-medium text-ink-700 transition has-[:checked]:border-ink-950 has-[:checked]:bg-ink-950 has-[:checked]:text-white has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500 dark:border-white/15 dark:text-ink-200 dark:has-[:checked]:border-white dark:has-[:checked]:bg-white dark:has-[:checked]:text-ink-950">
                        <input type="checkbox" className="sr-only" checked={form.data.includes(item.id)} onChange={() => toggle(item.id)} />
                        {item.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="br-people" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">About how many people?</label>
                    <input id="br-people" className="field" inputMode="numeric" value={form.people} onChange={set("people")} maxLength={12} placeholder="e.g. 1,200" />
                  </div>
                  <div>
                    <label htmlFor="br-business" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Business name</label>
                    <input id="br-business" className="field" value={form.business} onChange={set("business")} maxLength={120} />
                  </div>
                </div>
                <div>
                  <label htmlFor="br-contact" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Who should people contact?</label>
                  <input id="br-contact" className="field" value={form.contact} onChange={set("contact")} maxLength={160} placeholder="Name, phone, email" />
                </div>
              </Card>

              <Card className={cx("p-6 sm:p-8", clock?.overdue && "border-rose-300 dark:border-rose-500/40")} aria-live="polite">
                <div className="flex items-center gap-3">
                  <AlarmClock className={cx("h-6 w-6", clock?.overdue ? "text-rose-600" : "text-brand-600 dark:text-brand-300")} aria-hidden="true" />
                  <h2 className="text-xl font-semibold">Your deadline</h2>
                </div>
                {!clock ? (
                  <p className="mt-3 leading-relaxed text-ink-600 dark:text-ink-300">Enter the date and time above. The 72 hours run from the moment you became aware, not from when the breach happened.</p>
                ) : (
                  <>
                    <p className="mt-4 font-display text-4xl font-semibold tracking-tight text-ink-950 sm:text-5xl dark:text-white">
                      {hours === null ? "—" : clock.overdue ? "Overdue" : hours >= 1 ? `${Math.floor(hours)} h ${Math.floor((hours % 1) * 60)} min` : `${Math.max(0, Math.floor(hours * 60))} min`}
                    </p>
                    <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">
                      {clock.overdue ? "The 72 hours have passed. Send the detailed report now and explain the delay; the Board can allow more time on request." : "left to send the Data Protection Board your detailed report."}{" "}
                      Deadline: <strong className="font-semibold text-ink-950 dark:text-white">{fmt.format(new Date(clock.boardDeadline))}</strong>.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Badge tone="rose">Affected people: without delay</Badge>
                      <Badge tone="rose">Board, first notice: without delay</Badge>
                      <Badge tone="amber">Board, detailed report: 72 hours</Badge>
                    </div>
                  </>
                )}
              </Card>

              <Card className="border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
                <PhoneCall className="h-5 w-5 text-rose-600 dark:text-rose-300" aria-hidden="true" />
                <h2 className="mt-3 text-lg font-semibold">Need a person right now?</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink-700 dark:text-ink-200">
                  Email <a href={`mailto:${SITE.email}?subject=URGENT%20breach`} className="font-semibold underline underline-offset-2">{SITE.email}</a> with URGENT in the subject. If money was lost to fraud, call{" "}
                  <a href="tel:1930" className="font-semibold underline underline-offset-2">1930</a> first.
                </p>
                <Button to="/services#incident-readiness" variant="outline" size="sm" className="mt-4">Prepare before it happens</Button>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-semibold">What to do, in order</h2>
                <ol className="mt-5 space-y-6">
                  {PLAN.map((phase) => (
                    <li key={phase.when}>
                      <h3 className="text-sm font-semibold tracking-tight text-brand-600 dark:text-brand-300">{phase.when}</h3>
                      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[0.95rem] leading-relaxed text-ink-700 dark:text-ink-200">
                        {phase.steps.map((step) => <li key={step}>{step}</li>)}
                      </ul>
                    </li>
                  ))}
                </ol>
              </Card>
              <CopyBox title="Notice to affected people" text={texts.toPeople} filename="breach-notice-to-people.txt" />
              <CopyBox title="First notice to the Board" text={texts.toBoardFirst} filename="breach-first-notice-to-board.txt" />
              <CopyBox title="Detailed report to the Board (within 72 hours)" text={texts.toBoardDetailed} filename="breach-detailed-report-to-board.txt" />
              <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                These drafts follow the contents Rule 7 of the DPDP Rules, 2025 asks for. They are a starting point, not legal advice: fill in
                the bracketed parts truthfully and have a lawyer review them if you can. The reporting duties take effect with the rest of the
                Act’s main provisions; other rules, such as CERT-In’s six-hour reporting, may already apply to you.
              </p>
            </div>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
