import { DPDP_DEADLINE, DPDP_DEADLINE_LABEL } from "../config/site.js";
import { useNow } from "../hooks/useNow.js";
import { cx } from "../lib/format.js";

/** Days, hours and minutes until the DPDP duties apply. Shows dashes until the page has loaded. */
export function DeadlineCountdown({ className }) {
  const now = useNow(60_000);
  const remaining = now ? Date.parse(DPDP_DEADLINE) - now : null;

  if (remaining !== null && remaining <= 0) {
    return <p className={cx("font-display text-2xl font-semibold text-white", className)}>In force since {DPDP_DEADLINE_LABEL}</p>;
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
        <div key={label} className="glass min-w-[5.5rem] rounded-2xl px-4 py-3.5 text-center">
          <div className="font-display text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">{value}</div>
          <div className="mt-1 text-[0.7rem] font-medium tracking-[0.12em] text-ink-300 uppercase">{label}</div>
        </div>
      ))}
    </div>
  );
}

/** A one-line version for hero badges. */
export function DeadlineChip() {
  const now = useNow();
  const left = now ? Date.parse(DPDP_DEADLINE) - now : null;
  if (left !== null && left <= 0) return <>DPDP duties in force since {DPDP_DEADLINE_LABEL}</>;
  // Whole days, rounded down, so the chip never disagrees with the full countdown further down the page.
  const days = left === null ? null : Math.floor(left / 86_400_000);
  const label = days === null ? null : days === 0 ? "Less than a day" : `${days} ${days === 1 ? "day" : "days"}`;
  return (
    <>
      {label ? <strong className="font-semibold text-white">{label}</strong> : "Counting down"} until the DPDP duties apply
    </>
  );
}
