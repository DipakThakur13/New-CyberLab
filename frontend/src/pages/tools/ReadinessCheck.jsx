import { useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, RotateCcw, ShieldCheck } from "lucide-react";
import { LeadForm } from "../../components/LeadForm.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Badge, Card, Container, Section } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { DPDP_DEADLINE_LABEL } from "../../config/site.js";
import { ANSWERS, QUESTIONS, scoreAssessment } from "../../content/assessment.js";
import { SERVICES } from "../../content/services.js";
import { cx } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";

const RING = { emerald: "text-emerald-500", sky: "text-sky-500", amber: "text-amber-500", rose: "text-rose-500" };

function ScoreRing({ score, tone }) {
  const circumference = 2 * Math.PI * 52;
  return (
    <div className="relative h-36 w-36 shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-ink-200 dark:stroke-white/10" />
        <circle
          cx="60" cy="60" r="52" fill="none" strokeWidth="10" strokeLinecap="round" stroke="currentColor"
          className={cx("transition-[stroke-dashoffset] duration-700", RING[tone])}
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - score / 100)}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-bold text-ink-900 dark:text-white">{score}</span>
        <span className="text-xs text-ink-500 dark:text-ink-400">out of 100</span>
      </div>
    </div>
  );
}

export default function ReadinessCheck() {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const resultRef = useRef(null);
  const result = useMemo(() => scoreAssessment(answers), [answers]);
  const complete = result.answered === QUESTIONS.length;

  const areas = useMemo(() => {
    const grouped = new Map();
    for (const question of QUESTIONS) grouped.set(question.area, [...(grouped.get(question.area) || []), question]);
    return [...grouped];
  }, []);

  function finish(event) {
    event.preventDefault();
    if (!complete) {
      const missing = QUESTIONS.find((question) => !answers[question.id]);
      document.getElementById(`q-${missing.id}`)?.scrollIntoView({ block: "center" });
      document.querySelector(`input[name="${missing.id}"]`)?.focus({ preventScroll: true });
      return;
    }
    setSubmitted(true);
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  function restart() {
    setAnswers({});
    setSubmitted(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const summary = submitted
    ? `DPDP readiness self-check: ${result.score}/100 (${result.band.label}). Gaps: ${result.gaps.slice(0, 5).map((gap) => gap.area).filter((v, i, a) => a.indexOf(v) === i).join(", ") || "none"}.`
    : "";

  return (
    <>
      <Seo
        title="DPDP readiness self-check: 13 questions, 3 minutes"
        description={`Free DPDP Act readiness check for Indian small businesses. Answer 13 plain-language questions and get a score and your top gaps to close before ${DPDP_DEADLINE_LABEL}. No sign-up; your answers stay in your browser.`}
      />
      <ToolShell
        tool={toolById("dpdp-readiness")}
        title="How ready is your business for the DPDP Act?"
        lead="Thirteen plain-language questions. You get a readiness score and the gaps that matter most."
        note="Your answers are scored on this device. Nothing is saved or sent anywhere unless you choose to share the result at the end."
      >
      <Section>
        <Container size="narrow">
          {!submitted ? (
            <form onSubmit={finish} noValidate>
              <div className="glass sticky top-20 z-20 rounded-2xl px-5 py-3">
                <div className="flex items-center justify-between text-sm font-medium text-ink-600 dark:text-ink-300">
                  <span>{result.answered} of {QUESTIONS.length} answered</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-200 dark:bg-ink-800" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTIONS.length} aria-valuenow={result.answered} aria-label="Questions answered">
                  <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(result.answered / QUESTIONS.length) * 100}%` }} />
                </div>
              </div>

              {areas.map(([area, questions]) => (
                <section key={area} className="mt-10">
                  <h2 className="text-xs font-semibold tracking-[0.08em] text-brand-700 uppercase dark:text-brand-300">{area}</h2>
                  <div className="mt-4 space-y-4">
                    {questions.map((question) => (
                      <Card as="fieldset" key={question.id} id={`q-${question.id}`} className="scroll-mt-32 p-5 sm:p-6">
                        <legend className="float-left w-full font-display text-lg leading-snug font-semibold text-ink-900 dark:text-white">{question.q}</legend>
                        <div className="clear-both grid grid-cols-2 gap-2 pt-4 sm:grid-cols-4">
                          {ANSWERS.map((answer) => {
                            const checked = answers[question.id] === answer.id;
                            return (
                              <label
                                key={answer.id}
                                className={cx(
                                  "cursor-pointer rounded-lg border px-3 py-2.5 text-center text-sm font-semibold transition has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500",
                                  checked
                                    ? "border-brand-600 bg-brand-600 text-white"
                                    : "border-ink-200 text-ink-700 hover:border-ink-400 dark:border-ink-700 dark:text-ink-200 dark:hover:border-ink-500",
                                )}
                              >
                                <input
                                  type="radio"
                                  name={question.id}
                                  value={answer.id}
                                  checked={checked}
                                  onChange={() => setAnswers((current) => ({ ...current, [question.id]: answer.id }))}
                                  className="sr-only"
                                />
                                {answer.label}
                              </label>
                            );
                          })}
                        </div>
                      </Card>
                    ))}
                  </div>
                </section>
              ))}

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Button type="submit" size="lg">
                  See my score <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                {!complete && result.answered > 0 && (
                  <p className="text-sm text-ink-500 dark:text-ink-400">{QUESTIONS.length - result.answered} question(s) left.</p>
                )}
              </div>
            </form>
          ) : (
            <div ref={resultRef} tabIndex={-1} className="outline-none" aria-live="polite">
              <Card className="flex flex-col items-center gap-6 p-7 text-center sm:flex-row sm:text-left">
                <ScoreRing score={result.score} tone={result.band.tone} />
                <div>
                  <Badge tone={result.band.tone}>{result.band.label}</Badge>
                  <h2 className="mt-3 text-2xl font-bold">Your DPDP readiness score is {result.score} out of 100</h2>
                  <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{result.band.text}</p>
                </div>
              </Card>

              {result.gaps.length > 0 ? (
                <>
                  <h2 className="mt-12 text-2xl font-bold">What to fix first</h2>
                  <p className="mt-2 text-ink-600 dark:text-ink-300">Ordered by how much risk each one removes.</p>
                  <ol className="mt-6 space-y-4">
                    {result.gaps.map((gap, index) => {
                      const service = SERVICES.find((item) => item.id === gap.service);
                      return (
                        <li key={gap.id}>
                          <Card className={cx("p-5 sm:p-6", index < 3 && "border-amber-300 dark:border-amber-400/40")}>
                            <div className="flex flex-wrap items-center gap-2">
                              {index < 3 && <Badge tone="amber">Top priority</Badge>}
                              <Badge tone="neutral">{gap.area}</Badge>
                              <span className="text-xs text-ink-500 dark:text-ink-400">You answered: {ANSWERS.find((a) => a.id === gap.answer).label}</span>
                            </div>
                            <p className="mt-3 font-display text-lg leading-snug font-semibold text-ink-900 dark:text-white">{gap.fix}</p>
                            {service && (
                              <p className="mt-2 text-sm text-ink-600 dark:text-ink-300">
                                We can help with this: <Link to={`/services#${service.id}`} className="link">{service.name}</Link>
                              </p>
                            )}
                          </Card>
                        </li>
                      );
                    })}
                  </ol>
                </>
              ) : (
                <Card className="mt-8 flex items-start gap-4 p-6">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
                  <p className="leading-relaxed text-ink-700 dark:text-ink-200">
                    You answered “Yes” to everything. The next step is to have someone independent confirm it, so that you have evidence if you are ever asked.
                  </p>
                </Card>
              )}

              <p className="mt-6 text-sm text-ink-500 dark:text-ink-400">
                This is a self-assessment, not a legal opinion or an audit. It covers the security and process basics, not every provision of the Act.
              </p>

              <Card className="mt-10 p-6 sm:p-8">
                <h2 className="text-2xl font-bold">Want a second opinion on these results?</h2>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">
                  Send us your score and we will reply with what we would do first in your situation. Your score and gap areas are included in the message; your individual answers are not.
                </p>
                <LeadForm kind="dpdp" className="mt-6" defaults={{ message: summary }} submitLabel="Send my results to CyberLab" />
              </Card>

              <Button variant="ghost" className="mt-6" onClick={restart}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start again
              </Button>
            </div>
          )}
        </Container>
      </Section>
      </ToolShell>
    </>
  );
}
