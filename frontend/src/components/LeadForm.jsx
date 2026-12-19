import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { CircleCheck, LoaderCircle, Mail, Send, TriangleAlert } from "lucide-react";
import { SITE, mailto } from "../config/site.js";
import { activeOffers } from "../content/pricing.js";
import { useNow } from "../hooks/useNow.js";
import { ApiError, postJson } from "../lib/api.js";
import { cx } from "../lib/format.js";
import { Button } from "./ui/Button.jsx";
import { OgBanner } from "./OgBanner.jsx";

const KINDS = {
  "free-check": { fields: ["name", "email", "website", "company", "phone"], required: ["website"], submit: "Request a fix quote", subject: "Website fix & security review enquiry" },
  audit: { fields: ["name", "email", "phone", "company", "website", "teamSize", "offer", "message"], required: ["company"], submit: "Request a quote", subject: "Security audit enquiry" },
  dpdp: { fields: ["name", "email", "phone", "company", "website", "teamSize", "message"], required: [], submit: "Request a DPDP assessment", subject: "DPDP readiness enquiry" },
  "guard-waitlist": { fields: ["name", "email", "company", "website", "teamSize"], required: [], submit: "Join the waitlist", subject: "Boswas Guard waitlist" },
  partner: { fields: ["name", "email", "phone", "company", "sector", "message"], required: ["company"], submit: "Become a partner", subject: "Partner programme enquiry" },
  contact: { fields: ["name", "email", "phone", "company", "message"], required: ["message"], submit: "Send message", subject: "Enquiry from the website" },
};

const LABELS = {
  name: "Your name", email: "Work email", phone: "Phone", company: "Business name", website: "Website or email domain",
  teamSize: "Team size", offer: "Offer", sector: "What kind of firm?", message: "How can we help?",
};
const TEAM_SIZES = [["1-10", "1–10 people"], ["11-50", "11–50 people"], ["51-200", "51–200 people"], ["200+", "More than 200"]];
const SECTORS = ["CA or accounting firm", "IT vendor or MSP", "Software agency", "Consultant", "Other"];
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/;
const MIN_FILL_MS = 2500;

function validate(values, requiredFields) {
  const errors = {};
  if (values.name.trim().length < 2) errors.name = "Please tell us your name.";
  if (!EMAIL.test(values.email.trim())) errors.email = "Enter a valid email address.";
  const phone = values.phone?.trim().replace(/\s+/g, " ") || "";
  if (phone && !PHONE.test(phone)) errors.phone = "Enter a valid phone number, for example +91 98765 43210.";
  for (const field of requiredFields) {
    if (!values[field]?.trim()) {
      errors[field] =
        field === "message"
          ? "Please add a short message."
          : field === "phone"
            ? "Please enter your phone number."
            : field === "website"
              ? "Please enter your website or email domain."
              : "This field is required.";
    }
  }
  if (requiredFields.includes("message") && values.message.trim().length < 10) errors.message = "Please add a short message so we know how to help.";
  if (!values.consent) errors.consent = "Please tick the box so we may contact you.";
  return errors;
}

function emailBody(values, config, meta) {
  return [
    ...config.fields.filter((field) => values[field]).map((field) => `${LABELS[field]}: ${values[field]}`),
    meta?.sourceTool && `Tool: ${meta.sourceTool}`,
    meta?.toolScore && `Result: ${meta.toolScore}`,
    meta?.topIssues && `Top issues: ${meta.topIssues}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function Field({ id, label, error, optional, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-ink-800 dark:text-ink-100">
        <span>{label}</span>
        {optional && <span className="text-xs font-normal text-ink-500 dark:text-ink-400">Optional</span>}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-500 dark:text-ink-400">{hint}</p>}
      {error && (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Every enquiry form on the site. `kind` selects the fields; `defaults`
 * pre-fills them (for example the domain from the instant check).
 */
export function LeadForm({
  kind = "contact",
  defaults = {},
  meta = null,
  compact = false,
  className,
  submitLabel,
  visibleFields = null,
  requiredFields = null,
  fullWidthFields = null,
  hideExpand = false,
  showMetaSummary = true,
  showBanner = true,
  afterSent = null,
  onSent = null,
}) {
  const config = KINDS[kind] || KINDS.contact;
  const requiredList = requiredFields ? [...new Set([...config.required, ...requiredFields])] : config.required;
  const uid = useId();
  const { pathname } = useLocation();
  const now = useNow();
  const startedAt = useRef(0);
  const incomingWebsite = defaults.website || "";
  const incomingMessage = defaults.message || "";
  const incomingCompany = defaults.company || "";
  const incomingEmail = defaults.email || "";
  const lastSynced = useRef({ website: incomingWebsite, message: incomingMessage, company: incomingCompany, email: incomingEmail });
  const [expanded, setExpanded] = useState(false);
  const [values, setValues] = useState({
    name: "", email: "", phone: "", company: "", website: "", teamSize: "", offer: "", sector: "", message: "", cl_hp: "", consent: false,
    ...defaults,
  });
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);
  // Keep pre-filled tool values in sync on re-checks without remounting and wiping what the visitor already typed.
  useEffect(() => {
    setValues((current) => {
      let next = current;
      const incoming = { website: incomingWebsite, message: incomingMessage, company: incomingCompany, email: incomingEmail };
      for (const field of ["website", "message", "company", "email"]) {
        if (incoming[field] !== lastSynced.current[field] && current[field] === lastSynced.current[field]) {
          next = { ...next, [field]: incoming[field] };
        }
      }
      lastSynced.current = incoming;
      return next;
    });
  }, [incomingWebsite, incomingMessage, incomingCompany, incomingEmail]);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle" });

  const id = (field) => `${uid}-${field}`;
  const has = (field) => config.fields.includes(field);
  const show = (field) => has(field) && (!compact || expanded || field === "website" || requiredList.includes(field) || (visibleFields ? visibleFields.includes(field) : false));
  const hasHiddenFields = compact && !hideExpand && !expanded && config.fields.some((field) => !show(field));
  const optional = (field) => !["name", "email", ...requiredList].includes(field);
  const spanFull = (field) => (fullWidthFields ? fullWidthFields.includes(field) : field === "website" && compact && !expanded);
  const set = (field) => (event) => {
    const value = event.target.type === "checkbox" ? event.target.checked : event.target.value;
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };
  const invalid = (field) => (errors[field] ? { "aria-invalid": true, "aria-describedby": `${id(field)}-error` } : {});

  async function onSubmit(event) {
    event.preventDefault();
    const found = validate(values, requiredList);
    setErrors(found);
    if (Object.keys(found).length) {
      document.getElementById(id(Object.keys(found)[0]))?.focus();
      return;
    }
    setStatus({ state: "sending" });
    try {
      // The server ignores anything sent within two seconds of the form appearing (that is how bots behave).
      const wait = MIN_FILL_MS - (Date.now() - startedAt.current);
      if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
      const { consent, ...rest } = values;
      const result = await postJson("/api/lead", {
        ...rest,
        ...(meta?.sourceTool ? { sourceTool: meta.sourceTool } : {}),
        ...(meta?.toolScore ? { toolScore: meta.toolScore } : {}),
        ...(meta?.topIssues ? { topIssues: meta.topIssues } : {}),
        kind,
        consent,
        page: pathname,
        startedAt: startedAt.current,
      });
      setStatus({ state: "sent", ref: result.ref });
      onSent?.(result);
    } catch (err) {
      if (err instanceof ApiError && err.status === 422 && err.body.fields) {
        if (Object.keys(err.body.fields).some((field) => field !== "name" && field !== "email" && !show(field))) setExpanded(true);
        setErrors(err.body.fields);
        setStatus({ state: "idle" });
      } else if (err instanceof ApiError && err.status === 429) {
        const message =
          err.body.error === "too_fast"
            ? "That did not go through. Please press the button once more."
            : "We have received several requests from your network. Please try again in an hour, or email us.";
        setStatus({ state: "error", message });
      } else {
        // Delivery is not available right now. Offer a ready-written email so nothing the person typed is lost.
        setStatus({ state: "fallback" });
      }
    }
  }

  if (status.state === "sent") {
    return (
      <div className={cx("rounded-2xl border border-brand-300 bg-brand-50 p-6 dark:border-brand-500/30 dark:bg-brand-500/10", className)} role="status">
        <CircleCheck className="h-8 w-8 text-brand-600 dark:text-brand-400" aria-hidden="true" />
        <h3 className="mt-3 text-xl font-bold">Thank you, {values.name.trim().split(" ")[0]}. We have your request.</h3>
        <p className="mt-2 leading-relaxed text-ink-700 dark:text-ink-200">
          We reply within {SITE.responseTime}. Your reference is <strong className="font-mono">{status.ref}</strong>.
        </p>
        {afterSent && <div className="mt-5">{afterSent}</div>}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className={cx("space-y-4", className)} aria-busy={status.state === "sending"}>
      {showBanner && <OgBanner className="rounded-xl" />}
      {showMetaSummary && meta?.toolScore && (
        <p className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm leading-relaxed text-brand-950 dark:bg-brand-500/10 dark:text-brand-100">
          <strong className="font-semibold">Included with your request:</strong> {meta.toolScore}
          {meta.topIssues ? <span className="text-ink-600 dark:text-ink-300"> · {meta.topIssues}</span> : null}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={id("name")} label={LABELS.name} error={errors.name}>
          <input id={id("name")} className="field" autoComplete="name" value={values.name} onChange={set("name")} maxLength={80} required {...invalid("name")} />
        </Field>
        <Field id={id("email")} label={LABELS.email} error={errors.email}>
          <input id={id("email")} type="email" className="field" autoComplete="email" inputMode="email" value={values.email} onChange={set("email")} maxLength={254} required {...invalid("email")} />
        </Field>
        {show("company") && (
          <Field id={id("company")} label={LABELS.company} error={errors.company} optional={optional("company")}>
            <input id={id("company")} className="field" autoComplete="organization" value={values.company} onChange={set("company")} maxLength={120} {...invalid("company")} />
          </Field>
        )}
        {show("phone") && (
          <div className={spanFull("phone") ? "sm:col-span-2" : undefined}>
            <Field id={id("phone")} label={LABELS.phone} error={errors.phone} optional={optional("phone")}>
              <input id={id("phone")} type="tel" className="field" autoComplete="tel" inputMode="tel" placeholder="+91 98765 43210" value={values.phone} onChange={set("phone")} maxLength={20} required={requiredList.includes("phone")} {...invalid("phone")} />
            </Field>
          </div>
        )}
        {show("website") && (
          <div className={spanFull("website") ? "sm:col-span-2" : undefined}>
            <Field id={id("website")} label={LABELS.website} error={errors.website} optional={optional("website")}>
              <input id={id("website")} className="field" autoComplete="url" inputMode="url" placeholder="yourbusiness.in" value={values.website} onChange={set("website")} maxLength={253} autoCapitalize="none" spellCheck={false} required={requiredList.includes("website")} {...invalid("website")} />
            </Field>
          </div>
        )}
        {show("teamSize") && (
          <Field id={id("teamSize")} label={LABELS.teamSize} optional>
            <select id={id("teamSize")} className="field" value={values.teamSize} onChange={set("teamSize")}>
              <option value="">Select…</option>
              {TEAM_SIZES.map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </Field>
        )}
        {show("sector") && (
          <Field id={id("sector")} label={LABELS.sector} optional>
            <select id={id("sector")} className="field" value={values.sector} onChange={set("sector")}>
              <option value="">Select…</option>
              {SECTORS.map((sector) => (
                <option key={sector} value={sector}>{sector}</option>
              ))}
            </select>
          </Field>
        )}
        {show("offer") && (
          <Field id={id("offer")} label={LABELS.offer} optional>
            <select id={id("offer")} className="field" value={values.offer} onChange={set("offer")}>
              <option value="">No offer code</option>
              {activeOffers(now).filter((offer) => offer.code && offer.discount).map((offer) => (
                <option key={offer.code} value={offer.code}>{offer.code} — {offer.title}</option>
              ))}
            </select>
          </Field>
        )}
      </div>

      {show("message") && (
        <Field id={id("message")} label={LABELS.message} error={errors.message} optional={optional("message")}>
          <textarea id={id("message")} rows={4} className="field resize-y" value={values.message} onChange={set("message")} maxLength={2000} {...invalid("message")} />
        </Field>
      )}

      {hasHiddenFields && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="text-sm font-semibold text-brand-700 underline decoration-brand-500/35 underline-offset-4 transition hover:decoration-brand-500 dark:text-brand-300"
        >
          Add more details (optional)
        </button>
      )}

      {/* Honeypot: hidden from people, irresistible to form-filling bots. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor={id("cl_hp")}>Leave this field empty</label>
        <input id={id("cl_hp")} name="cl_hp" tabIndex={-1} autoComplete="off" value={values.cl_hp} onChange={set("cl_hp")} />
      </div>

      <div>
        <label htmlFor={id("consent")} className="flex items-start gap-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
          <input
            id={id("consent")}
            type="checkbox"
            className="mt-1 h-4 w-4 shrink-0 rounded border-ink-300 accent-brand-600"
            checked={values.consent}
            onChange={set("consent")}
            {...invalid("consent")}
          />
          <span>
            I agree that CyberLab may use these details to reply to this request, as described in the{" "}
            <Link to="/privacy" className="link">privacy notice</Link>. I can withdraw this at any time.
          </span>
        </label>
        {errors.consent && (
          <p id={`${id("consent")}-error`} role="alert" className="mt-1.5 text-sm text-rose-600 dark:text-rose-400">{errors.consent}</p>
        )}
      </div>

      {status.state === "error" && (
        <p role="alert" className="flex items-start gap-2 rounded-lg bg-rose-50 p-3 text-sm text-rose-800 dark:bg-rose-500/10 dark:text-rose-200">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {status.message}
        </p>
      )}

      {status.state === "fallback" && (
        <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
          <p className="font-semibold">We could not send this automatically.</p>
          <p className="mt-1">Nothing you typed is lost. Send it to us by email instead — it is already written for you.</p>
          <Button href={mailto(config.subject, emailBody(values, config, meta))} variant="dark" size="sm" className="mt-3">
            <Mail className="h-4 w-4" aria-hidden="true" /> Send by email
          </Button>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" size="lg" disabled={status.state === "sending"}>
          {status.state === "sending" ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {status.state === "sending" ? "Sending…" : submitLabel || config.submit}
        </Button>
        <p className="text-sm text-ink-500 dark:text-ink-400">We reply within {SITE.responseTime}.</p>
      </div>
    </form>
  );
}
