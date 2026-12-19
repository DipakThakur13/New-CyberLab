import { cx } from "../lib/format.js";

/** Branded OG image banner shown on the post-check pop-up and lead-generation forms. */
export function OgBanner({ className }) {
  return (
    <div
      className={cx(
        "overflow-hidden rounded-2xl border border-ink-200/80 bg-black shadow-card print:hidden dark:border-white/10",
        className,
      )}
    >
      <img
        src="/og-image.png"
        alt="CyberLab — Secure your business. Be DPDP-ready."
        width={1200}
        height={630}
        loading="lazy"
        decoding="async"
        className="block aspect-[1200/630] w-full object-cover"
      />
    </div>
  );
}
