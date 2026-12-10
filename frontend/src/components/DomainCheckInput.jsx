import { useState } from "react";
import { useNavigate } from "react-router";
import { ScanSearch } from "lucide-react";
import { cx } from "../lib/format.js";

/** The "type your domain" box used on the home page. Hands off to /free-check. */
export function DomainCheckInput({ className }) {
  const navigate = useNavigate();
  const [domain, setDomain] = useState("");
  const onSubmit = (event) => {
    event.preventDefault();
    const value = domain.trim();
    navigate(value ? `/free-check?domain=${encodeURIComponent(value)}` : "/free-check");
  };
  return (
    <form onSubmit={onSubmit} className={cx("flex flex-col gap-2 sm:flex-row", className)}>
      <label htmlFor="home-domain" className="sr-only">Your website or email domain</label>
      <input
        id="home-domain"
        value={domain}
        onChange={(event) => setDomain(event.target.value)}
        placeholder="yourbusiness.in"
        autoCapitalize="none"
        autoComplete="url"
        spellCheck={false}
        inputMode="url"
        maxLength={253}
        className="min-w-0 flex-1 rounded-lg border border-white/15 bg-white/10 px-4 py-3.5 text-base text-white placeholder:text-ink-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-400/30 focus:outline-none"
      />
      <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 py-3.5 font-semibold text-ink-950 transition hover:bg-brand-400">
        <ScanSearch className="h-5 w-5" aria-hidden="true" /> Check my domain
      </button>
    </form>
  );
}
