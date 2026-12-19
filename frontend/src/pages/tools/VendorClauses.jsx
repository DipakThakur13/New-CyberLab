import { useMemo, useState } from "react";
import { CheckCircle2, Info } from "lucide-react";
import { CopyBox } from "../../components/CopyBox.jsx";
import { LeadForm } from "../../components/LeadForm.jsx";
import { PrintBrandHeader, PrintReportFooter, ReportActions } from "../../components/ReportActions.jsx";
import { ToolShell } from "../../components/ToolShell.jsx";
import { Badge, Card, Container, Section, SectionHeading } from "../../components/ui/Layout.jsx";
import { toolById } from "../../content/tools.js";
import { Seo } from "../../lib/head.jsx";
import { VENDOR_CLAUSES, VENDOR_TYPES, buildVendorAddendum } from "../../lib/vendorClauses.js";

export default function VendorClauses() {
  const tool = toolById("vendor-clauses");
  const [business, setBusiness] = useState("");
  const [vendor, setVendor] = useState("");
  const [vendorType, setVendorType] = useState("cloud");
  const [covered, setCovered] = useState([]);

  const toggle = (id) => setCovered((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));
  const result = useMemo(() => buildVendorAddendum({ business, vendor, vendorType, coveredIds: covered }), [business, vendor, vendorType, covered]);
  const missingCount = VENDOR_CLAUSES.length - covered.length;

  return (
    <>
      <Seo
        title="DPDP vendor contract clause checklist & addendum builder"
        description="Check whether your cloud, CRM, payroll or IT vendor agreements cover DPDP Act Section 8(2) and Rule 6 duties. Generates copy-paste clauses and an email request to send to vendors. Free, private."
      />
      <ToolShell
        tool={tool}
        title="Check your vendor contracts for DPDP."
        lead="Under Section 8(2) of the DPDP Act, you stay responsible for how your vendors handle customer data. Tick what your contract already covers and get copy-paste clauses for the gaps."
        note="Runs entirely in your browser. Vendor names and contract ticks are never sent or saved."
      >
        <Section className="print:!py-0">
          <Container className="grid items-start gap-10 lg:grid-cols-[1fr_1fr] print:block print:max-w-none print:px-0">
            <Card data-print-card className="space-y-6 p-6 sm:p-8 print:hidden">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vc-business" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Your business name</label>
                  <input id="vc-business" className="field" value={business} onChange={(e) => setBusiness(e.target.value)} maxLength={120} autoComplete="organization" />
                </div>
                <div>
                  <label htmlFor="vc-vendor" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Vendor name</label>
                  <input id="vc-vendor" className="field" value={vendor} onChange={(e) => setVendor(e.target.value)} maxLength={120} placeholder="e.g. CRM or hosting vendor" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="vc-type" className="mb-1.5 block text-sm font-medium text-ink-800 dark:text-ink-100">Type of vendor</label>
                  <select id="vc-type" className="field" value={vendorType} onChange={(e) => setVendorType(e.target.value)}>
                    {VENDOR_TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </select>
                </div>
              </div>

              <fieldset>
                <legend className="text-base font-semibold text-ink-950 dark:text-white">Tick the clauses already in the contract</legend>
                <div className="mt-3 space-y-2.5">
                  {VENDOR_CLAUSES.map((clause) => {
                    const checked = covered.includes(clause.id);
                    return (
                      <label
                        key={clause.id}
                        className="flex cursor-pointer items-start gap-3 rounded-xl border border-ink-200 px-4 py-3 text-sm transition has-[:checked]:border-emerald-500 has-[:checked]:bg-emerald-50 dark:border-white/10 dark:has-[:checked]:border-emerald-400/50 dark:has-[:checked]:bg-emerald-500/10"
                      >
                        <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-emerald-600" checked={checked} onChange={() => toggle(clause.id)} />
                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2 font-semibold text-ink-950 dark:text-white">
                            {clause.title}
                            <Badge tone="neutral" className="!py-0.5 font-mono text-[0.7rem]">{clause.law}</Badge>
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            </Card>

            <div data-print-report className="space-y-5 lg:sticky lg:top-24">
              <PrintBrandHeader
                title="DPDP Vendor-Contract Clause Checklist"
                domain={business.trim() || "Vendor review"}
                code="VND"
                scope="Checklist of DPDP Act Section 8(2) and Rule 6 Data Processor protections plus draft addendum clauses."
              />
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-medium text-ink-700 dark:text-ink-200">
                  {missingCount === 0 ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> All {VENDOR_CLAUSES.length} clauses ticked — full addendum kept below for reference.
                    </>
                  ) : (
                    <>
                      <Info className="h-4 w-4 text-amber-500" aria-hidden="true" /> {missingCount} of {VENDOR_CLAUSES.length} clause{missingCount === 1 ? "" : "s"} missing from your contract.
                    </>
                  )}
                </p>
                <ReportActions />
              </div>

              <CopyBox title="Email to send to your vendor" text={result.email} filename="vendor-dpdp-email.txt" />
              <CopyBox title="Starter DPDP addendum clauses" text={result.addendum} filename="vendor-dpdp-addendum.txt" />

              <p className="text-sm leading-relaxed text-ink-500 print:hidden dark:text-ink-400">
                Starting draft only, not legal advice. Have a lawyer review contract wording before sending or signing.
              </p>
              <PrintReportFooter note="These clauses are general starting drafts aligned to DPDP Act Section 8(2) and Rule 6, not legal advice. Have qualified legal counsel review before signing." />
            </div>
          </Container>
        </Section>

        <Section id="vendor-review" className="scroll-mt-24 border-t border-ink-200/70 print:hidden dark:border-white/10">
          <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <SectionHeading
                eyebrow="DPDP Readiness"
                title="Need help reviewing your vendor stack?"
                lead="Most small businesses use 8–15 cloud, CRM, payment and IT vendors. We map who holds what personal data and help you close security gaps alongside your lawyer."
              />
              <p className="mt-4 text-sm leading-relaxed text-ink-500 dark:text-ink-400">
                Vendor names and checkboxes stay in your browser and are never attached to this form.
              </p>
            </div>
            <Card className="p-6 sm:p-8">
              <LeadForm
                compact
                kind="dpdp"
                defaults={{
                  company: business,
                  message: "We would like help reviewing vendor security and DPDP readiness.",
                }}
                meta={{
                  sourceTool: "vendor-clauses",
                  toolScore: `${missingCount}/${VENDOR_CLAUSES.length} clauses missing`,
                }}
                submitLabel="Ask about vendor review"
              />
            </Card>
          </Container>
        </Section>
      </ToolShell>
    </>
  );
}
