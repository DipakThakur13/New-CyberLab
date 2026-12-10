import { DPDP_DEADLINE, DPDP_DEADLINE_LABEL } from "../config/site.js";
import { useNow } from "../hooks/useNow.js";
import { cx } from "../lib/format.js";

/** Days, hours and minutes until the DPDP duties apply. Shows the date itself until the page has loaded. */
export function DeadlineCountdown({ className }) {
  const now = useNow(60_000);
  const remaining = now ? Date.parse(DPDP_DEADLINE) - now : null;

  if (remaining !== null && remaining <= 0) {
    return (
      <p className={cx("font-display text-2xl font-bold text-white", className)}>
        In force since {DPDP_DEADLINE_LABEL}
      </p>
    );
  }

  const units =
    remaining === null
      ? [["—", "days"], ["—", "hours"], ["—", "minutes"]]
      : [
          [Math.floor(remaining / 86_400_000), "days"],
          [Math.floor((remaining % 86_400_000) / 3_600_000), "hours"],
          [Math.floor((remaining % 3_600_000) / 60_000), "minutes"],
        ];

  return (
    <div className={cx("flex gap-3", className)} role="timer" aria-label={`Time left until ${DPDP_DEADLINE_LABEL}`}>
      {units.map(([value, label]) => (
        <div key={label} className="min-w-[5.25rem] rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-center">
          <div className="font-display text-3xl font-bold text-white tabular-nums sm:text-4xl">{value}</div>
          <div className="mt-1 font-mono text-[0.7rem] tracking-widest text-ink-300 uppercase">{label}</div>
        </div>
      ))}
    </div>
  );
}
