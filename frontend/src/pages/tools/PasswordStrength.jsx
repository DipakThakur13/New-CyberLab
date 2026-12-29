import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Check, CircleCheck, Copy, Eye, EyeOff, Globe, RefreshCw, TriangleAlert } from "lucide-react";
import { LeadForm } from "../../components/LeadForm.jsx";
import { NeonInput } from "../../components/NeonInput.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { assessPassword, generatePassphrase, generatePassword, loadWordList, passphraseBits, randomPasswordBits, strengthOfBits } from "../../lib/password.js";

const BAR = ["bg-rose-500", "bg-orange-500", "bg-amber-400", "bg-emerald-400", "bg-emerald-500"];
const TEXT = ["text-rose-600 dark:text-rose-400", "text-orange-600 dark:text-orange-400", "text-amber-600 dark:text-amber-400", "text-emerald-600 dark:text-emerald-400", "text-emerald-600 dark:text-emerald-400"];
// Six random words from a 7,772-word list: about 78 bits, which outlasts the attacker this page assumes by a wide margin.
const PHRASE_WORDS = 6;
const RANDOM_LENGTH = 18;

export default function PasswordStrength() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [domain, setDomain] = useState("");
  const [genMode, setGenMode] = useState("phrase");
  const [generated, setGenerated] = useState("");
  const [copiedGen, setCopiedGen] = useState(false);
  // How the generated secret was made, so its strength can be stated exactly instead of estimated.
  const [recipe, setRecipe] = useState(null);
  const [genFailed, setGenFailed] = useState(false);
  const estimate = useMemo(() => assessPassword(password), [password]);
  const exact = Boolean(generated && recipe && password === generated);
  const result = exact ? { ...estimate, ...strengthOfBits(Math.round(recipe.bits)), problems: [] } : estimate;
  const has = password.length > 0;

  // Fetch the word list in the background, so that the generator also works after the visitor goes offline.
  useEffect(() => {
    const timer = setTimeout(() => loadWordList().catch(() => {}), 1200);
    return () => clearTimeout(timer);
  }, []);

  async function makeOne(mode = genMode) {
    setGenMode(mode);
    setCopiedGen(false);
    setGenFailed(false);
    if (mode === "phrase") {
      try {
        const list = await loadWordList();
        setGenerated(generatePassphrase({ words: PHRASE_WORDS, list }));
        setRecipe({ bits: passphraseBits(PHRASE_WORDS, list.length), made: `${PHRASE_WORDS} random words from a list of ${list.length.toLocaleString("en-IN")}` });
      } catch {
        setGenerated("");
        setRecipe(null);
        setGenFailed(true);
      }
    } else {
      setGenerated(generatePassword({ length: RANDOM_LENGTH }));
      setRecipe({ bits: randomPasswordBits(RANDOM_LENGTH), made: `${RANDOM_LENGTH} random letters, digits and symbols` });
    }
  }
  async function copyGenerated() {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      setCopiedGen(true);
      setTimeout(() => setCopiedGen(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }

  const checkDomain = (event) => {
    event.preventDefault();
    const value = domain.trim();
    navigate(value ? `/tools/security-check?domain=${encodeURIComponent(value)}` : "/tools/security-check");
  };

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
                    Assuming an attacker who has stolen a password file and can try ten billion guesses a second.{" "}
                    {exact ? "Worked out exactly, because we know how this one was generated." : "An estimate, not a guarantee."}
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold">Generate a strong one locally</h2>
                  <p className="mt-1 text-sm text-ink-600 dark:text-ink-300">Created in your browser using Web Crypto randomness. Never sent anywhere.</p>
                </div>
                <div className="flex gap-1.5" role="group" aria-label="Generator style">
                  {[["phrase", "Passphrase"], ["random", "Random"]].map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={genMode === mode}
                      onClick={() => makeOne(mode)}
                      className={cx(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition",
                        genMode === mode
                          ? "border-ink-950 bg-ink-950 text-white dark:border-white dark:bg-white dark:text-ink-950"
                          : "border-ink-200 text-ink-700 hover:border-ink-400 dark:border-white/15 dark:text-ink-200",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              {genFailed && (
                <p role="alert" className="mt-4 rounded-xl bg-amber-50 p-3 text-sm leading-relaxed text-amber-950 dark:bg-amber-400/10 dark:text-amber-100">
                  The word list could not be loaded. Check your connection and try again, or choose Random, which needs no download.
                </p>
              )}
              {generated ? (
                <>
                <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl border border-ink-200 bg-ink-50 p-3 dark:border-white/10 dark:bg-ink-950/70">
                  <code className="min-w-0 flex-1 font-mono text-sm font-semibold break-all text-ink-950 dark:text-white">{generated}</code>
                  <Button variant="outline" size="sm" onClick={copyGenerated}>
                    {copiedGen ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                    <span aria-live="polite">{copiedGen ? "Copied" : "Copy"}</span>
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => makeOne(genMode)}>
                    <RefreshCw className="h-4 w-4" aria-hidden="true" /> New
                  </Button>
                  <Button variant="dark" size="sm" onClick={() => { setPassword(generated); setVisible(true); }}>Test it above</Button>
                </div>
                {recipe && (
                  <p className="mt-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                    {recipe.made}: <strong className="font-semibold text-ink-950 dark:text-white">{Math.round(recipe.bits)} bits</strong>, or about{" "}
                    {strengthOfBits(Math.round(recipe.bits)).crackTime} of guessing at ten billion tries a second.
                    {genMode === "phrase" && " The words come from the Electronic Frontier Foundation’s list for passphrases."}
                  </p>
                )}
                </>
              ) : (
                <Button className="mt-4" size="sm" onClick={() => makeOne(genMode)}>
                  <RefreshCw className="h-4 w-4" aria-hidden="true" /> Generate {genMode === "phrase" ? "passphrase" : "random password"}
                </Button>
              )}
            </Card>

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

            <div className="surface-dark rounded-3xl p-6 sm:p-8">
              <h2 className="text-xl font-semibold text-white">Check your business domain next</h2>
              <p className="mt-2 leading-relaxed text-ink-300">
                Weak passwords are rarely the only gap. See what is publicly exposed on your website and email domain in ten seconds.
              </p>
              <div className="mt-5">
                <NeonInput id="pw-domain-check" label="Your website or email domain" value={domain} onChange={setDomain} onSubmit={checkDomain} button="Check my site" icon={Globe} />
              </div>
            </div>
          </Container>
        </Section>

        <Section id="password-help" className="scroll-mt-24 border-t border-ink-200/70 dark:border-white/10">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="Fix & Harden"
                title="Need MFA and password standards for your team?"
                lead="We help small businesses remove shared logins, switch on multi-factor sign-in and roll out safer habits across email, cloud accounts and laptops."
              />
              <p className="mt-4 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                Nothing you typed into the password box leaves your device or is attached to this form.
              </p>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm
                compact
                kind="contact"
                defaults={{ message: "We would like help rolling out MFA and stronger password practices across our team." }}
                meta={{ sourceTool: "password-strength" }}
                submitLabel="Ask about MFA & hardening"
              />
            </Card>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
