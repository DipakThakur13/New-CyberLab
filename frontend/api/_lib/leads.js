// Validation for the enquiry forms. The browser validates too, but nothing is
// trusted until it has passed through here.
import { normalizeDomain } from "./domain.js";

export const LEAD_KINDS = ["free-check", "audit", "dpdp", "guard-waitlist", "partner", "contact"];
export const TEAM_SIZES = ["1-10", "11-50", "51-200", "200+"];
export const SOURCE_TOOLS = ["combined-check", "security-check", "dpdp-website-check", "dpdp-readiness", "privacy-notice", "breach-response", "vendor-clauses", "link-check", "password-strength"];
export const CONSENT_VERSION = "2026-12";

const EMAIL = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const PHONE = /^\+?[0-9][0-9 ()-]{6,18}[0-9]$/;

// eslint-disable-next-line no-control-regex
const tidy = (value) => String(value ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "").trim();
const oneLine = (value) => tidy(value).replace(/\s+/g, " ");

/**
 * @returns {{ok:true, lead:object} | {ok:false, errors:Record<string,string>} | {ok:false, bot:true} | {ok:false, tooFast:true}}
 */
export function validateLead(input, { now = Date.now() } = {}) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: { form: "Invalid submission." } };

  // Honeypot: real people never see this field. Bots fill in everything.
  if (tidy(input.cl_hp)) return { ok: false, bot: true };
  // A form sent within two seconds of appearing was not filled in by a person.
  // The site's own form waits out this window, so a genuine visitor never hits it;
  // if one somehow does, they get a clear "try again" rather than a silent loss.
  const startedAt = Number(input.startedAt);
  if (Number.isFinite(startedAt) && startedAt > 0 && now - startedAt < 2000) return { ok: false, tooFast: true };

  const errors = {};
  const kind = LEAD_KINDS.includes(input.kind) ? input.kind : null;
  if (!kind) errors.kind = "Unknown form.";

  const name = oneLine(input.name);
  if (name.length < 2) errors.name = "Please tell us your name.";
  else if (name.length > 80) errors.name = "Name is too long.";

  const email = oneLine(input.email).toLowerCase();
  if (!email) errors.email = "Please enter your email address.";
  else if (email.length > 254 || !EMAIL.test(email)) errors.email = "That email address does not look right.";

  const phone = oneLine(input.phone);
  if (phone && !PHONE.test(phone)) errors.phone = "Enter a phone number with digits only, for example +91 98765 43210.";

  const company = oneLine(input.company);
  if (company.length > 120) errors.company = "Business name is too long.";
  if ((kind === "audit" || kind === "partner") && company.length < 2) errors.company = "Please tell us your business name.";

  let website = oneLine(input.website);
  if (website) {
    const domain = normalizeDomain(website);
    if (!domain) errors.website = "Enter a website like example.in.";
    else website = domain;
  } else if (kind === "free-check") {
    errors.website = "We need your website or email domain to run the check.";
  }

  const teamSize = TEAM_SIZES.includes(input.teamSize) ? input.teamSize : "";
  const sector = oneLine(input.sector).slice(0, 60);
  const offer = /^[A-Z0-9-]{3,24}$/.test(oneLine(input.offer)) ? oneLine(input.offer) : "";
  const page = /^\/[a-z0-9/_-]{0,120}$/i.test(oneLine(input.page)) ? oneLine(input.page) : "";
  const sourceTool = SOURCE_TOOLS.includes(input.sourceTool) ? input.sourceTool : "";
  const toolScore = oneLine(input.toolScore).slice(0, 80);
  const topIssues = tidy(input.topIssues).slice(0, 500);

  const message = tidy(input.message);
  if (message.length > 2000) errors.message = "Please keep your message under 2,000 characters.";
  if (kind === "contact" && message.length < 10) errors.message = "Please add a short message so we know how to help.";

  if (input.consent !== true) errors.consent = "Please tick the box so we may contact you about this request.";

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    lead: { kind, name, email, phone, company, website, teamSize, sector, offer, page, sourceTool, toolScore, topIssues, message, consentVersion: CONSENT_VERSION },
  };
}
