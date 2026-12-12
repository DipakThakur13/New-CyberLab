import { useMemo, useState } from "react";
import { CircleCheck, Eye, EyeOff, TriangleAlert } from "lucide-react";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Card, Container, Section } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { assessPassword } from "../../lib/password.js";

const BAR = ["bg-rose-500", "bg-orange-500", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"];
const TEXT = ["text-rose-600 dark:text-rose-400", "text-orange-600 dark:text-orange-400", "text-amber-600 dark:text-amber-400", "text-emerald-600 dark:text-emerald-400", "text-emerald-600 dark:text-emerald-400"];

export default function PasswordStrength() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const result = useMemo(() => assessPassword(password), [password]);
  const has = password.length > 0;

  return (
    <>
      <Seo
        title="Password strength checker that keeps your password on your device"
        description="See how long a password would resist guessing and what makes it weak: common words, keyboard patterns, years, short length. Checked entirely in your browser; nothing is sent or stored."
      />
      <ToolShell
        tool={toolById("password-strength")}
        title="How strong is that password, really?"
        lead="See how long it would survive a determined guesser, and what gives it away."
        control={
          <div className="neon rounded-full">
            <div className="flex items-center gap-2 rounded-full bg-ink-950 py-2 pr-2 pl-5 sm:pl-6">
              <label htmlFor="password-input" className="sr-only">Password to test</label>
              <input
                id="password-input"
                type={visible ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Type a password to test"
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={128}
                className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-white placeholder:text-ink-500 focus:outline-none sm:text-lg"
              />
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                aria-pressed={visible}
                aria-label={visible ? "Hide the password" : "Show the password"}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-ink-200 transition hover:bg-white/10 hover:text-white"
              >
                {visible ? <EyeOff className="h-5 w-5" aria-hidden="true" /> : <Eye className="h-5 w-5" aria-hidden="true" />}
              </button>
            </div>
          </div>
        }
        note="Checked on this device as you type. The password is never sent, stored or logged; you can confirm it by switching off your internet connection first."
      >
        <Section>
          <Container size="narrow" className="space-y-6">
            <Card className="p-7 sm:p-9" aria-live="polite">
              <div className="flex gap-1.5" aria-hidden="true">
                {BAR.map((color, index) => (
                  <span key={color + index} className={cx("h-2 flex-1 rounded-full transition-colors duration-300", has && index <= result.score ? BAR[result.score] : "bg-ink-200 dark:bg-white/10")} />
                ))}
              </div>
              {has ? (
                <>
                  <h2 className={cx("mt-6 text-3xl font-semibold sm:text-4xl", TEXT[result.score])}>{result.label}</h2>
                  <p className="mt-2 text-lg leading-relaxed text-ink-700 dark:text-ink-200">
                    Time to guess it: <strong className="font-semibold text-ink-950 dark:text-white">{result.crackTime}</strong>
                  </p>
                  <p className="mt-1 text-sm text-ink-500 dark:text-ink-400">
                    Assuming an attacker who has stolen a password file and can try ten billion guesses a second. An estimate, not a guarantee.
                  </p>
                </>
              ) : (
                <p className="mt-6 text-lg leading-relaxed text-ink-600 dark:text-ink-300">Start typing above. Try a password like the ones you use, rather than a real one, if you prefer.</p>
              )}
            </Card>

            {has && result.problems.length > 0 && (
              <Card className="p-6 sm:p-8">
                <h2 className="text-xl font-semibold">What gives it away</h2>
                <ul className="mt-4 space-y-3">
                  {result.problems.map((problem) => (
                    <li key={problem} className="flex items-start gap-3 leading-relaxed text-ink-700 dark:text-ink-200">
                      <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden="true" /> {problem}
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card className="p-6 sm:p-8">
              <h2 className="text-xl font-semibold">What actually keeps accounts safe</h2>
              <ul className="mt-4 space-y-3">
                {(has ? result.tips : assessPassword("x").tips).map((tip) => (
                  <li key={tip} className="flex items-start gap-3 leading-relaxed text-ink-700 dark:text-ink-200">
                    <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> {tip}
                  </li>
                ))}
                <li className="flex items-start gap-3 leading-relaxed text-ink-700 dark:text-ink-200">
                  <CircleCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" /> Never reuse a password. When one site is breached, attackers try the same email and password everywhere else.
                </li>
              </ul>
            </Card>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
