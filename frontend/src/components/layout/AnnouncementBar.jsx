import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { DPDP_DEADLINE, DPDP_DEADLINE_LABEL } from "../../config/site.js";
import { useNow } from "../../hooks/useNow.js";
import { daysUntil } from "../../lib/format.js";

export function AnnouncementBar() {
  const now = useNow();
  const days = now ? daysUntil(DPDP_DEADLINE, now) : null;
  const passed = days !== null && days <= 0;
  return (
    <div className="bg-ink-950 text-ink-200">
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-x-3 gap-y-1 px-5 py-2 text-center text-[0.8rem] sm:text-sm">
        <span className="hidden h-2 w-2 shrink-0 animate-pulse-dot rounded-full bg-amber-400 sm:inline-block" aria-hidden="true" />
        <p>
          {passed ? (
            <>The main DPDP duties have applied since <strong className="font-semibold text-white">{DPDP_DEADLINE_LABEL}</strong>.</>
          ) : (
            <>
              The main DPDP duties apply from <strong className="font-semibold text-white">{DPDP_DEADLINE_LABEL}</strong>
              {days !== null && <span className="text-amber-300"> — {days} days left</span>}.
            </>
          )}{" "}
          <Link to="/dpdp/readiness-check" className="inline-flex items-center gap-1 font-semibold whitespace-nowrap text-brand-300 underline-offset-4 hover:underline">
            Check your readiness <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </p>
      </div>
    </div>
  );
}
