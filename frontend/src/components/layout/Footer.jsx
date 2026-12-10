import { Link } from "react-router";
import { Mail, Phone } from "lucide-react";
import { SITE } from "../../config/site.js";
import { FOOTER } from "../../content/nav.js";
import { GitHubIcon, LinkedInIcon, XIcon } from "../ui/Icons.jsx";
import { Logo } from "../ui/Logo.jsx";

const SOCIAL = [
  { label: "LinkedIn", href: SITE.social.linkedin, Icon: LinkedInIcon },
  { label: "GitHub", href: SITE.social.github, Icon: GitHubIcon },
  { label: "X", href: SITE.social.x, Icon: XIcon },
].filter((item) => item.href);

export function Footer() {
  return (
    <footer className="surface-dark border-t border-ink-800">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Link to="/" aria-label="CyberLab home" className="inline-block rounded-lg">
              <Logo onDark />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ink-300">
              Security audits and DPDP compliance for Indian small businesses, explained in plain language.
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              <li>
                <a href={`mailto:${SITE.email}`} className="inline-flex items-center gap-2 text-ink-200 hover:text-white">
                  <Mail className="h-4 w-4 text-brand-400" aria-hidden="true" /> {SITE.email}
                </a>
              </li>
              {SITE.phone && (
                <li>
                  <a href={`tel:${SITE.phone.replace(/\s+/g, "")}`} className="inline-flex items-center gap-2 text-ink-200 hover:text-white">
                    <Phone className="h-4 w-4 text-brand-400" aria-hidden="true" /> {SITE.phone}
                  </a>
                </li>
              )}
            </ul>
            <div className="mt-5 flex gap-2">
              {SOCIAL.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`CyberLab on ${label}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/5 text-ink-300 transition hover:bg-white/10 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {FOOTER.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-400 uppercase">{column.title}</h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to} className="text-ink-200 transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-ink-300">
          <strong className="font-semibold text-white">Victim of online fraud in India?</strong> Call the national cybercrime helpline{" "}
          <a href="tel:1930" className="font-semibold text-brand-300 hover:underline">1930</a> immediately, or report at{" "}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="font-semibold text-brand-300 hover:underline">
            cybercrime.gov.in
          </a>
          . The sooner a payment fraud is reported, the better the chance of freezing the money.
        </div>

        <div className="mt-8 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span suppressHydrationWarning>{new Date().getFullYear()}</span> {SITE.name}, a{" "}
            <a href={SITE.parent.url} target="_blank" rel="noopener noreferrer" className="text-ink-200 underline underline-offset-2 hover:text-white">
              {SITE.parent.name}
            </a>{" "}
            initiative.
          </p>
          <p>Security testing is carried out only with the owner’s written authorisation.</p>
        </div>
      </div>
    </footer>
  );
}
