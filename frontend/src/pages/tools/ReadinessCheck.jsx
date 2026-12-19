import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, RotateCcw, ShieldCheck } from "lucide-react";
import { LeadForm } from "../../components/LeadForm.jsx";
import { PrintBrandHeader, PrintReportFooter, ReportActions } from "../../components/ReportActions.jsx";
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
const DRAFT_KEY = "cyberlab-dpdp-readiness-v1";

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

  // Resume mid-quiz progress from sessionStorage (cleared on restart or tab close).
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
      if (saved && typeof saved === "object" && !Array.isArray(saved)) setAnswers(saved);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    if (!Object.keys(answers).length) return;
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
    } catch {
      /* storage unavailable */
    }
  }, [answers]);

  const areaScores = useMemo(
    () =>
      areas.map(([area, questions]) => {
        let earned = 0;
        let possible = 0;
        for (const q of questions) {
          const ans = ANSWERS.find((a) => a.id === answers[q.id]);
          if (!ans) continue;
          possible += q.weight;
          earned += q.weight * ans.score;
        }
        return { area, pct: possible ? Math.round((earned / possible) * 100) : 0 };
      }),
    [areas, answers],
  );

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
    try {
      sessionStorage.removeItem(DRAFT_KEY);
    } catch {
      /* storage unavailable */
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  const gapAreas = submitted
    ? result.gaps.slice(0, 5).map((gap) => gap.area).filter((v, i, a) => a.indexOf(v) === i)
    : [];
  const summary = submitted
    ? `DPDP readiness self-check: ${result.score}/100 (${result.band.label}). Gaps: ${gapAreas.join(", ") || "none"}.`
    : "";
  const meta = submitted
    ? {
        sourceTool: "dpdp-readiness",
        toolScore: `${result.score}/100 (${result.band.label})`,
        topIssues: gapAreas.join(", "),
      }
    : null;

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
      <Section className="print:!py-0">
        <Container size="narrow" className="print:max-w-none print:px-0">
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
            <div ref={resultRef} data-print-report tabIndex={-1} className="space-y-6 outline-none" aria-live="polite">
              <PrintBrandHeader
                title="DPDP Readiness Action Plan"
                domain="Self-Assessment"
                code="RDY"
                scope="Thirteen-question DPDP Act, 2023 self-assessment completed locally in the browser with a prioritized 30/60/90-day remediation worksheet."
              />
              <Card data-print-card className="flex flex-col items-center gap-6 p-7 text-center sm:flex-row sm:text-left print:flex-row print:gap-5 print:text-left">
                <div className="print:scale-75 print:origin-left">
                  <ScoreRing score={result.score} tone={result.band.tone} />
                </div>
                <div>
                  <Badge tone={result.band.tone} data-print-pill={result.score >= 85 ? "pass" : result.score >= 60 ? "warn" : "fail"}>{result.band.label}</Badge>
                  <h2 className="mt-3 text-2xl font-bold print:mt-1 print:text-[14pt]">Your DPDP readiness score is {result.score} out of 100</h2>
                  <p className="mt-2 leading-relaxed text-ink-600 print:mt-1 print:text-[8.5pt] dark:text-ink-300">{result.band.text}</p>
                  <div className="mt-5 flex flex-wrap justify-center gap-2.5 sm:justify-start print:hidden">
                    <Button href="#readiness-review" size="sm">Get a 30-day fix plan</Button>
                    <ReportActions reportRef={resultRef} />
                  </div>
                </div>
              </Card>

              <Card data-print-card className="p-6">
                <h2 className="text-lg font-semibold">Score by area</h2>
                <div className="mt-4 space-y-3">
                  {areaScores.map((item) => (
                    <div key={item.area}>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-ink-900 dark:text-white" data-print-title>{item.area}</span>
                        <span className="font-mono text-xs font-semibold text-ink-600 dark:text-ink-300" data-print-muted>{item.pct}%</span>
                      </div>
                      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink-200 dark:bg-white/10">
                        <div className={cx("h-full rounded-full", item.pct >= 80 ? "bg-emerald-500" : item.pct >= 50 ? "bg-amber-400" : "bg-rose-500")} style={{ width: `${item.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {result.gaps.length > 0 ? (
                <>
                  <h2 className="mt-10 text-2xl font-bold print:mt-4 print:text-[11pt]">What to fix first</h2>
                  <p className="mt-1 text-ink-600 print:text-[8pt] dark:text-ink-300">Ordered by how much risk each one removes. Use the owner and target-date columns in print to assign work.</p>
                  <ol className="mt-4 space-y-3 print:mt-2 print:space-y-2">
                    {result.gaps.map((gap, index) => {
                      const service = SERVICES.find((item) => item.id === gap.service);
                      const horizon = index < 3 ? "Days 1–30" : index < 7 ? "Days 31–60" : "Days 61–90";
                      return (
                        <li key={gap.id} data-print-avoid>
                          <Card data-print-card className={cx("p-5 sm:p-6 print:p-2.5", index < 3 && "border-amber-300 dark:border-amber-400/40")}>
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge tone={index < 3 ? "amber" : "neutral"} data-print-pill={index < 3 ? "warn" : "info"}>{horizon}</Badge>
                              <Badge tone="neutral">{gap.area}</Badge>
                              <span className="text-xs text-ink-500 dark:text-ink-400" data-print-muted>You answered: {ANSWERS.find((a) => a.id === gap.answer).label}</span>
                            </div>
                            <p className="mt-2.5 font-display text-lg leading-snug font-semibold text-ink-900 print:mt-1 print:text-[9pt] dark:text-white" data-print-title>{gap.fix}</p>
                            {service && (
                              <p className="mt-1.5 text-sm text-ink-600 print:hidden dark:text-ink-300">
                                We can help with this: <Link to={`/services#${service.id}`} className="link">{service.name}</Link>
                              </p>
                            )}
                            <p className="mt-2 hidden border-t border-ink-200 pt-1.5 text-[7.5pt] text-ink-600 print:block" data-print-muted>
                              Owner: ___________________________ &nbsp;&nbsp; Target date: ______________ &nbsp;&nbsp; Done: ☐
                            </p>
                          </Card>
                        </li>
                      );
                    })}
                  </ol>
                </>
              ) : (
                <Card data-print-card className="mt-8 flex items-start gap-4 p-6">
                  <ShieldCheck className="h-6 w-6 shrink-0 text-brand-600" aria-hidden="true" />
                  <p className="leading-relaxed text-ink-700 dark:text-ink-200">
                    You answered “Yes” to everything. The next step is to have someone independent confirm it, so that you have evidence if you are ever asked.
                  </p>
                </Card>
              )}

              <p className="mt-6 text-sm text-ink-500 print:hidden dark:text-ink-400">
                This is a self-assessment, not a legal opinion or an audit. It covers the security and process basics, not every provision of the Act.
              </p>

              <PrintReportFooter note="Self-assessment scored locally in the browser; no individual quiz answers were transmitted or stored by CyberLab. It covers security and process basics, not every provision of the DPDP Act, and is not legal advice or a compliance certificate." />

              <Card id="readiness-review" className="mt-10 scroll-mt-24 p-6 sm:p-8 print:hidden">
                <h2 className="text-2xl font-bold">Want a second opinion on these results?</h2>
                <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">
                  Send us your score for a fixed quote on reviewing and closing these gaps. Your score and gap areas are included in the message; your individual answers are not.
                </p>
                <LeadForm compact kind="dpdp" className="mt-6" defaults={{ message: summary }} meta={meta} submitLabel="Send my results to CyberLab" />
              </Card>

              <Button variant="ghost" className="mt-6 print:hidden" onClick={restart}>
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
