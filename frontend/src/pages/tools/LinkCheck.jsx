import { useState } from "react";
import { Check, CircleCheck, CircleX, Copy, Info, Link2, ShieldAlert, ShieldCheck, ShieldQuestion, TriangleAlert } from "lucide-react";
import { LeadForm } from "../../components/LeadForm.jsx";
import { NeonInput } from "../../components/NeonInput.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { SCAM_EXAMPLES, analyzeLink, whatsappExplanation } from "../../lib/linkcheck.js";

const VERDICTS = {
  danger: { Icon: ShieldAlert, title: "High risk. Do not open this link.", box: "border-rose-300 bg-rose-50 dark:border-rose-500/40 dark:bg-rose-500/10", icon: "text-rose-600 dark:text-rose-400" },
  caution: { Icon: ShieldQuestion, title: "Be careful with this link.", box: "border-amber-300 bg-amber-50 dark:border-amber-400/40 dark:bg-amber-400/10", icon: "text-amber-600 dark:text-amber-400" },
  clear: { Icon: ShieldCheck, title: "No obvious warning signs.", box: "border-emerald-300 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-500/10", icon: "text-emerald-600 dark:text-emerald-400" },
};
const LEVELS = {
  danger: { Icon: CircleX, color: "text-rose-600 dark:text-rose-400" },
  warn: { Icon: TriangleAlert, color: "text-amber-500 dark:text-amber-400" },
  ok: { Icon: CircleCheck, color: "text-emerald-600 dark:text-emerald-400" },
};

const HABITS = [
  "Never open a link to pay a bill, update KYC, claim a refund or track a parcel. Go to the organisation’s app or type its address yourself.",
  "Banks, couriers and government offices do not ask for OTPs, PINs or passwords through a link.",
  "Do not install apps sent as files or links. Use the Play Store or App Store only.",
  "If you already entered details or paid, call 1930 immediately and tell your bank.",
];

export default function LinkCheck() {
  const [value, setValue] = useState("");
  const [state, setState] = useState(null); // null | { invalid: true } | result
  const [copiedReply, setCopiedReply] = useState(false);

  const inspect = (raw) => {
    setValue(raw);
    const result = analyzeLink(raw);
    setState(result || { invalid: true });
    setCopiedReply(false);
  };
  const submit = (event) => {
    event.preventDefault();
    inspect(value);
  };
  async function copyReply() {
    if (!state || state.invalid) return;
    try {
      await navigator.clipboard.writeText(whatsappExplanation(state));
      setCopiedReply(true);
      setTimeout(() => setCopiedReply(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }
  const verdict = state && !state.invalid ? VERDICTS[state.verdict] : null;

  return (
    <>
      <Seo
        title="Suspicious link checker: is this link safe to open?"
        description="Paste a link from an SMS, email or WhatsApp message and see where it really goes, plus the warning signs of phishing: fake bank names, look-alike letters, shortened links, APK downloads. Free; the link is never opened or sent anywhere."
      />
      <ToolShell
        tool={toolById("link-check")}
        title="Got a strange link? Check before you tap."
        lead="Paste a link from an SMS, email or WhatsApp message. See which website it really goes to and whether it shows the signs of a scam."
        control={
          <div>
            <NeonInput id="link-input" label="The link to check" value={value} onChange={setValue} onSubmit={submit} placeholder="Paste the link here" button="Check link" icon={Link2} />
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-300">
              <span>Try an example:</span>
              {SCAM_EXAMPLES.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  onClick={() => inspect(example.url)}
                  className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 font-medium text-ink-100 transition hover:bg-white/15"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
        }
        note="The link is read on your device. We do not open it, follow it or send it anywhere."
      >
        <Section>
          <Container size="narrow" className="space-y-6">
            <div aria-live="polite" className="space-y-6">
              {state?.invalid && (
                <Card className="flex items-start gap-3 p-6">
                  <Info className="mt-0.5 h-5 w-5 shrink-0 text-ink-400" aria-hidden="true" />
                  <p className="text-ink-700 dark:text-ink-200">That does not look like a link. Paste the whole address, for example <span className="font-mono text-sm">https://example.in/page</span>.</p>
                </Card>
              )}

              {verdict && (
                <>
                  <Card className={cx("p-7 sm:p-8", verdict.box)}>
                    <verdict.Icon className={cx("h-10 w-10", verdict.icon)} aria-hidden="true" />
                    <h2 className="mt-4 text-2xl font-semibold sm:text-3xl">{verdict.title}</h2>
                    {state.site && (
                      <p className="mt-3 text-lg leading-relaxed text-ink-700 dark:text-ink-200">
                        This link really goes to{" "}
                        <strong className="rounded-lg bg-ink-950 px-2 py-0.5 font-mono text-base font-semibold break-all text-white dark:bg-white dark:text-ink-950">{state.site}</strong>
                        . Is that who you expected?
                      </p>
                    )}
                    {state.anatomy && (
                      <div className="mt-4 flex flex-wrap items-center gap-1 rounded-xl border border-ink-200/80 bg-white/80 p-3 font-mono text-xs break-all dark:border-white/10 dark:bg-ink-950/60" aria-label="Link anatomy">
                        <span className="rounded bg-ink-100 px-1.5 py-0.5 text-ink-600 dark:bg-white/10 dark:text-ink-300">{state.anatomy.scheme}</span>
                        {state.anatomy.subdomain && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-900 dark:bg-amber-400/20 dark:text-amber-200">{state.anatomy.subdomain}.</span>
                        )}
                        <strong className="rounded bg-ink-950 px-2 py-0.5 font-semibold text-white dark:bg-white dark:text-ink-950">{state.anatomy.site}</strong>
                        {state.anatomy.path && (
                          <span className="rounded bg-ink-100 px-1.5 py-0.5 text-ink-600 dark:bg-white/10 dark:text-ink-300">{state.anatomy.path}</span>
                        )}
                      </div>
                    )}
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      <Button variant="outline" size="sm" onClick={copyReply}>
                        {copiedReply ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                        <span aria-live="polite">{copiedReply ? "Reply copied" : "Copy WhatsApp explanation"}</span>
                      </Button>
                      {state.verdict === "danger" && (
                        <>
                          <Button href="#link-training" size="sm">Train your team against scams</Button>
                          <Button to="/tools/security-check" variant="outline" size="sm">Check your business domain</Button>
                        </>
                      )}
                    </div>
                    {state.verdict === "clear" && (
                      <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">
                        That is not a promise that it is safe. We only read the address; we cannot see the page behind it. If the message was
                        unexpected or urgent, treat it with suspicion anyway.
                      </p>
                    )}
                  </Card>

                  {state.findings.length > 0 && (
                    <Card className="divide-y divide-ink-100 dark:divide-white/10">
                      {state.findings.map((finding) => {
                        const level = LEVELS[finding.level] || LEVELS.warn;
                        return (
                          <div key={finding.title} className="flex items-start gap-3 px-5 py-4 sm:px-6">
                            <level.Icon className={cx("mt-0.5 h-5 w-5 shrink-0", level.color)} aria-hidden="true" />
                            <div>
                              <h3 className="font-semibold tracking-tight text-ink-950 dark:text-white">{finding.title}</h3>
                              <p className="mt-0.5 text-[0.95rem] leading-relaxed text-ink-600 dark:text-ink-300">{finding.text}</p>
                            </div>
                          </div>
                        );
                      })}
                    </Card>
                  )}
                </>
              )}
            </div>

            <Card className="p-6 sm:p-8">
              <h2 className="text-xl font-semibold">Four habits that stop most link scams</h2>
              <ul className="mt-4 space-y-3">
                {HABITS.map((habit) => (
                  <li key={habit} className="flex items-start gap-3 leading-relaxed text-ink-700 dark:text-ink-200">
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> {habit}
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                Report scam messages and fraud at{" "}
                <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="link">cybercrime.gov.in</a> or by calling 1930.
              </p>
            </Card>
          </Container>
        </Section>

        <Section id="link-training" className="scroll-mt-24 border-t border-ink-200/70 dark:border-white/10">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="For teams"
                title="Staff getting messages like this?"
                lead="Most business breaches start with one convincing SMS, email or WhatsApp link. We run a practical 60–90 minute phishing and UPI-scam awareness session tailored to your team."
              />
              <p className="mt-4 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                The link you checked stays on your device and is never included in this form.
              </p>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm
                compact
                kind="contact"
                defaults={{ message: "We would like to arrange a phishing and scam awareness session for our team." }}
                meta={{
                  sourceTool: "link-check",
                  ...(state && !state.invalid ? { toolScore: `Link verdict: ${state.verdict}` } : {}),
                }}
                submitLabel="Ask about team training"
              />
            </Card>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
