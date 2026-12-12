import { useMemo, useState } from "react";
import { Info } from "lucide-react";
import { CopyBox } from "../../components/CopyBox.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Button } from "../../components/ui/Button.jsx";
import { Card, Container, Section } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { useNow } from "../../hooks/useNow.js";
import { formatDate } from "../../lib/format.js";
import { Seo } from "../../lib/head.jsx";
import { DATA_TYPES, EMPTY_NOTICE, PURPOSES, RETENTION, SHARING, buildNotice, noticeToText } from "../../lib/notice.js";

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
  const [form, setForm] = useState(EMPTY_NOTICE);
  const now = useNow();
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggle = (field) => (id) => setForm((current) => ({ ...current, [field]: current[field].includes(id) ? current[field].filter((item) => item !== id) : [...current[field], id] }));

  const notice = useMemo(() => buildNotice({ ...form, date: now ? formatDate(now) : "" }), [form, now]);
  const text = useMemo(() => noticeToText(notice), [notice]);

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
        note="The draft is written on this device as you type. Nothing you enter is sent to us."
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
              <CopyBox title="Your privacy notice draft" text={text} filename="privacy-notice-draft.txt" />
              <p className="text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                This is a starting draft, not legal advice. It must describe what your business actually does: check every line, and have a
                lawyer review it before you publish. Then link it next to every form that collects personal data.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button to="/tools/dpdp-website-check" variant="dark" size="sm">Check your website for DPDP</Button>
                <Button to="/contact?kind=dpdp" variant="outline" size="sm">Get help with DPDP</Button>
              </div>
            </div>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
