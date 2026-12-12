import { ArrowRight, LoaderCircle } from "lucide-react";
import { cx } from "../lib/format.js";

/**
 * The glowing address box: one field, one button, ringed by the moving neon
 * light. Used wherever a visitor is asked for a website or link.
 */
export function NeonInput({ id, label, value, onChange, onSubmit, placeholder = "yourbusiness.in", button = "Check", busy = false, icon: Icon, className, inputProps = {} }) {
  return (
    <form onSubmit={onSubmit} noValidate className={cx("neon rounded-full", className)}>
      <div className="flex items-center gap-2 rounded-full bg-ink-950 py-2 pr-2 pl-5 sm:pl-6">
        {Icon && <Icon className="hidden h-5 w-5 shrink-0 text-ink-400 sm:block" aria-hidden="true" />}
        <label htmlFor={id} className="sr-only">{label}</label>
        <input
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          inputMode="url"
          maxLength={300}
          className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-white placeholder:text-ink-500 focus:outline-none sm:text-lg"
          {...inputProps}
        />
        <button
          type="submit"
          disabled={busy}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold tracking-tight text-ink-950 transition hover:bg-ink-100 active:scale-[0.98] disabled:opacity-70 sm:px-6 sm:text-base"
        >
          {busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
          <span>{busy ? "Checking…" : button}</span>
          {!busy && <ArrowRight className="hidden h-4 w-4 sm:block" aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
