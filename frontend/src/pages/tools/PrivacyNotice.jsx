import { useEffect, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { CopyBox } from "../../components/CopyBox.jsx";
import { LeadForm } from "../../components/LeadForm.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { useQueryParams } from "../../hooks/useHydrated.js";
import { useNow } from "../../hooks/useNow.js";
import { cx, formatDate } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { DATA_TYPES, EMPTY_NOTICE, PURPOSES, RETENTION, SHARING, buildConsentSnippets, buildNotice, noticeToHtml, noticeToMarkdown, noticeToText } from "../../lib/notice.js";

function Checks({ legend, options, selected, onToggle }) {
  return (
    <fieldset>
      <legend className="text-base font-semibold text-ink-950 dark:text-white">{legend}</legend>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option.id} className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-200 px-3.5 py-2.5 text-[0.95rem] text-ink-800 transition has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50 dark:border-white/10 dark:text-ink-100 dark:has-[:checked]:border-brand-400 dark:has-[:checked]:bg-brand-500/15">
            <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-brand-600" checked={selected.includes(option.id)} onChange={() => onToggle(option.id)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function PrivacyNotice() {
  const [params] = useQueryParams();
  const fromLink = params.get("website") || "";
  const [form, setForm] = useState(EMPTY_NOTICE);
  const [lang, setLang] = useState("en");
  const [format, setFormat] = useState("txt");
  const now = useNow();
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggle = (field) => (id) => setForm((current) => ({ ...current, [field]: current[field].includes(id) ? current[field].filter((item) => item !== id) : [...current[field], id] }));

  useEffect(() => {
    if (!fromLink) return;
    setForm((current) => (current.website ? current : { ...current, website: fromLink.slice(0, 120) }));
  }, [fromLink]);

  const notice = useMemo(() => buildNotice({ ...form, date: now ? formatDate(now) : "" }, { lang }), [form, now, lang]);
  const outputText = useMemo(
    () => (format === "html" ? noticeToHtml(notice) : format === "md" ? noticeToMarkdown(notice) : noticeToText(notice)),
    [notice, format],
  );
  const snippets = useMemo(() => buildConsentSnippets(form), [form]);
  const leadMeta = {
    sourceTool: "privacy-notice",
    toolScore: notice.missing.length ? `Draft (${notice.missing.length} missing)` : "Draft complete",
  };

  return (
    <>
      <Seo
        title="Free privacy notice builder for the DPDP Act"
        description="Answer a few questions and get a plain-language privacy notice draft for your business that covers what India's DPDP Rules ask a notice to contain. Free, no sign-up, nothing leaves your browser."
      />
      <ToolShell
        tool={toolById("privacy-notice")}
        title="Write your privacy notice in five minutes."
        lead="Answer a few questions about your business. Get a plain-language draft that covers what the DPDP Rules ask a notice to contain."
        note="The draft is written on this device as you type. Nothing you enter is sent unless you choose to submit the enquiry form below."
      >
        <Section>
          <Container className="grid items-start gap-10 lg:grid-cols-2">
            <Card className="space-y-8 p-6 sm:p-8">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pn-business" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Business name</label>
                  <input id="pn-business" className="field" value={form.business} onChange={set("business")} maxLength={120} autoComplete="organization" />
                </div>
                <div>
                  <label htmlFor="pn-website" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Website</label>
                  <input id="pn-website" className="field" value={form.website} onChange={set("website")} maxLength={120} placeholder="yourbusiness.in" autoCapitalize="none" spellCheck={false} />
                </div>
                <div>
                  <label htmlFor="pn-email" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Email for data questions</label>
                  <input id="pn-email" type="email" className="field" value={form.email} onChange={set("email")} maxLength={254} placeholder="privacy@yourbusiness.in" />
                </div>
                <div>
                  <label htmlFor="pn-officer" className="mb-1.5 flex justify-between text-sm font-medium text-ink-800 dark:text-ink-100"><span>Person who answers them</span><span className="text-xs font-normal text-ink-500 dark:text-ink-400">Optional</span></label>
                  <input id="pn-officer" className="field" value={form.officer} onChange={set("officer")} maxLength={80} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="pn-phone" className="mb-1.5 flex justify-between text-sm font-medium text-ink-800 dark:text-ink-100"><span>Phone number</span><span className="text-xs font-normal text-ink-500 dark:text-ink-400">Optional</span></label>
                  <input id="pn-phone" type="tel" inputMode="tel" className="field" value={form.phone} onChange={set("phone")} maxLength={20} placeholder="+91" />
                </div>
              </div>

              <Checks legend="What personal data do you collect?" options={DATA_TYPES} selected={form.data} onToggle={toggle("data")} />
              <Checks legend="Why do you collect it?" options={PURPOSES} selected={form.purposes} onToggle={toggle("purposes")} />
              <Checks legend="Who do you share it with?" options={SHARING} selected={form.sharing} onToggle={toggle("sharing")} />

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="pn-retention" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">How long do you keep it?</label>
                  <select id="pn-retention" className="field" value={form.retention} onChange={set("retention")}>
                    {RETENTION.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="pn-children" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Do under-18s use your service?</label>
                  <select id="pn-children" className="field" value={form.children} onChange={set("children")}>
                    <option value="no">No</option>
                    <option value="yes">Yes</option>
                  </select>
                </div>
              </div>
            </Card>

            <div className="space-y-5 lg:sticky lg:top-24">
              {notice.missing.length > 0 && (
                <p className="flex items-start gap-2.5 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 dark:bg-amber-400/10 dark:text-amber-100" role="status">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Still needed: {notice.missing.join(", ")}.
                </p>
              )}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-1.5" role="group" aria-label="Notice language">
                  {[["en", "English"], ["hi", "हिन्दी"]].map(([code, label]) => (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={lang === code}
                      onClick={() => setLang(code)}
                      className={cx(
                        "rounded-full border px-3.5 py-1 text-xs font-semibold transition",
                        lang === code
                          ? "border-ink-950 bg-ink-950 text-white dark:border-white dark:bg-white dark:text-ink-950"
                          : "border-ink-200 bg-white text-ink-700 hover:border-ink-400 dark:border-white/15 dark:bg-ink-900 dark:text-ink-200",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5" role="group" aria-label="Output format">
                  {[["txt", "Plain text"], ["md", "Markdown"], ["html", "HTML"]].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={format === id}
                      onClick={() => setFormat(id)}
                      className={cx(
                        "rounded-full border px-3 py-1 text-xs font-semibold transition",
                        format === id
                          ? "border-brand-600 bg-brand-600 text-white"
                          : "border-ink-200 bg-white text-ink-700 hover:border-ink-400 dark:border-white/15 dark:bg-ink-900 dark:text-ink-200",
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <CopyBox title="Your privacy notice draft" text={outputText} filename={`privacy-notice-${lang}.${format}`} />
              <CopyBox title="Website form consent snippet (HTML)" text={snippets.formHtml} filename="form-consent-snippet.html" />
              <CopyBox title="WhatsApp enquiry consent reply" text={snippets.whatsapp} filename="whatsapp-consent.txt" />
              <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                This is a starting draft, not legal advice. It must describe what your business actually does: check every line{lang === "hi" ? " (and have the Hindi wording reviewed)" : ""}, and have a
                lawyer review it before you publish. Then link it next to every form that collects personal data.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button href="#notice-review" size="sm">Have us check your live site</Button>
                <Button to={form.website.trim() ? `/tools/dpdp-website-check?domain=${encodeURIComponent(form.website.trim())}` : "/tools/dpdp-website-check"} variant="dark" size="sm">Check your website for DPDP</Button>
                <Button to="/contact?kind=dpdp" variant="outline" size="sm">Get help with DPDP</Button>
              </div>
            </div>
          </Container>
        </Section>

        <Section id="notice-review" className="scroll-mt-24 border-t border-ink-200/70 dark:border-white/10">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="Paid review"
                title="Does your website actually match this draft?"
                lead="Most small businesses publish a notice that misses live trackers, form links or third-party tools. Send us your domain for a fixed quote to review and align your live website with this draft."
              />
              <p className="mt-4 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                Your generated notice text and checkboxes stay on your device and are not sent.
              </p>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm
                compact
                kind="dpdp"
                defaults={{
                  company: form.business,
                  website: form.website,
                  email: form.email,
                  message: "Please share a review checklist and check whether my live website matches my privacy notice.",
                }}
                meta={leadMeta}
                submitLabel="Request a notice review"
              />
            </Card>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
