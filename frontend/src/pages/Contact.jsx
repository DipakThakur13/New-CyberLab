import { Clock, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { LeadForm } from "../components/LeadForm.jsx";
import { OfferCard } from "../components/OfferCard.jsx";
import { OgBanner } from "../components/OgBanner.jsx";
import { Card, Container, PageHero, Section } from "../components/ui/Layout.jsx";
import { SITE } from "../config/site.js";
import { AUDIT_PLANS, findOffer, isOfferActive } from "../content/pricing.js";
import { useQueryParams } from "../hooks/useHydrated.js";
import { useNow } from "../hooks/useNow.js";
import { cx } from "../lib/format.js";
import { Seo } from "../lib/head.jsx";

const TABS = [
  { kind: "contact", label: "General question" },
  { kind: "audit", label: "Security audit" },
  { kind: "dpdp", label: "DPDP readiness" },
  { kind: "free-check", label: "Fix my website" },
];

export default function Contact() {
  const [params, setParams] = useQueryParams();
  const kind = TABS.some((tab) => tab.kind === params.get("kind")) ? params.get("kind") : "contact";
  const now = useNow();
  const requested = findOffer(params.get("offer"));
  const offer = requested && isOfferActive(requested, now) ? requested : null;
  const plan = AUDIT_PLANS.find((item) => item.id === params.get("plan"));

  const select = (next) => {
    const updated = new URLSearchParams(params);
    if (next === "contact") updated.delete("kind");
    else updated.set("kind", next);
    setParams(updated, { replace: true, preventScrollReset: true });
  };

  const defaults = {
    offer: offer?.discount ? offer.code : "",
    message: [plan && `I am interested in the ${plan.name}.`, offer && !offer.discount && `Offer: ${offer.title} (${offer.code}).`].filter(Boolean).join(" "),
  };

  return (
    <>
      <Seo
        title="Contact CyberLab"
        description={`Ask a question, request a security audit quote or book a DPDP readiness assessment. CyberLab replies within ${SITE.responseTime}.`}
      />
      <PageHero
        eyebrow="Contact"
        title="Talk to a person who does the testing"
        lead={`Tell us what you need. We reply within ${SITE.responseTime} with a clear next step — never a sales script.`}
      />

      <Section>
        <Container className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <Card className="self-start p-6 sm:p-8">
            <div role="group" aria-label="What is this about?" className="-mx-1 mb-7 flex flex-wrap gap-2">
              {TABS.map((tab) => (
                <button
                  key={tab.kind}
                  type="button"
                  aria-pressed={kind === tab.kind}
                  onClick={() => select(tab.kind)}
                  className={cx(
                    "rounded-full border px-3.5 py-1.5 text-sm font-semibold transition",
                    kind === tab.kind
                      ? "border-ink-950 bg-ink-950 text-white dark:border-white dark:bg-white dark:text-ink-950"
                      : "border-ink-200 text-ink-700 hover:border-ink-400 dark:border-ink-700 dark:text-ink-200",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <LeadForm key={`${kind}-${offer?.code || ""}-${plan?.id || ""}`} kind={kind} defaults={defaults} showBanner={false} />
          </Card>

          <aside className="space-y-5 self-start">
            <OgBanner />
            {offer && (
              <div>
                <OfferCard offer={offer} />
              </div>
            )}
            <Card className="p-6">
              <h2 className="text-lg font-bold">Other ways to reach us</h2>
              <ul className="mt-4 space-y-4 text-[0.95rem]">
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white">Email</p>
                    <a href={`mailto:${SITE.email}`} className="link break-all">{SITE.email}</a>
                  </div>
                </li>
                {SITE.phone && (
                  <li className="flex items-start gap-3">
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink-900 dark:text-white">Phone</p>
                      <a href={`tel:${SITE.phone.replace(/\s+/g, "")}`} className="link">{SITE.phone}</a>
                    </div>
                  </li>
                )}
                {SITE.whatsapp && (
                  <li className="flex items-start gap-3">
                    <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                    <div>
                      <p className="font-semibold text-ink-900 dark:text-white">WhatsApp</p>
                      <a href={`https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="link">Message us</a>
                    </div>
                  </li>
                )}
                <li className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink-900 dark:text-white">Response time</p>
                    <p className="text-ink-600 dark:text-ink-300">Within {SITE.responseTime}.</p>
                  </div>
                </li>
              </ul>
            </Card>
            <Card className="border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-500/10">
              <ShieldCheck className="h-5 w-5 text-rose-600 dark:text-rose-300" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold">Think you are being attacked right now?</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-700 dark:text-ink-200">
                Email us with <strong>URGENT</strong> in the subject line. For money lost to fraud, call the national cybercrime helpline{" "}
                <a href="tel:1930" className="font-bold underline underline-offset-2">1930</a> first — banks can only freeze a transfer if they hear quickly.
              </p>
            </Card>
          </aside>
        </Container>
      </Section>
    </>
  );
}
