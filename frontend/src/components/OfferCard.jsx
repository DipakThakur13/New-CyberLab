import { ArrowRight, Tag } from "lucide-react";
import { Link } from "react-router";
import { formatDate } from "../lib/format.js";
import { Badge, Card } from "./ui/Layout.jsx";

export function OfferCard({ offer, showTerms = true }) {
  return (
    <Card className="relative flex h-full flex-col overflow-hidden p-6">
      <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-400 to-brand-400" aria-hidden="true" />
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone="amber">{offer.badge}</Badge>
        {offer.endsAt && <span className="text-xs text-ink-500 dark:text-ink-400">Ends {formatDate(offer.endsAt, "short")}</span>}
      </div>
      <h3 className="mt-4 text-xl font-bold">{offer.title}</h3>
      <p className="mt-2 leading-relaxed text-ink-600 dark:text-ink-300">{offer.text}</p>
      {offer.saving && <p className="mt-3 text-sm font-semibold text-brand-700 dark:text-brand-300">{offer.saving}</p>}
      {offer.code && (
        <p className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border border-dashed border-ink-300 px-3 py-1.5 font-mono text-sm font-semibold text-ink-800 dark:border-ink-600 dark:text-ink-100">
          <Tag className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" /> {offer.code}
        </p>
      )}
      {showTerms && offer.terms?.length > 0 && (
        <ul className="mt-4 space-y-1 text-xs leading-relaxed text-ink-500 dark:text-ink-400">
          {offer.terms.map((term) => (
            <li key={term}>{term}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto pt-5">
        <Link to={offer.cta.to} className="inline-flex items-center gap-1.5 font-semibold text-brand-700 hover:gap-2.5 dark:text-brand-300">
          {offer.cta.label} <ArrowRight className="h-4 w-4 transition-all" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  );
}
