import { useState } from "react";
import { CircleCheck, CircleX, Info, Link2, ShieldAlert, ShieldCheck, ShieldQuestion, TriangleAlert } from "lucide-react";
import { NeonInput } from "../../components/NeonInput.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Card, Container, Section } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { analyzeLink } from "../../lib/linkcheck.js";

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

  const submit = (event) => {
    event.preventDefault();
    const result = analyzeLink(value);
    setState(result || { invalid: true });
  };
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
        control={<NeonInput id="link-input" label="The link to check" value={value} onChange={setValue} onSubmit={submit} placeholder="Paste the link here" button="Check link" icon={Link2} />}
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
      </ToolShell>
    </>
  );
}
