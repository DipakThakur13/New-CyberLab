import { cx } from "../../lib/format.js";

export function Container({ className, size = "default", children, ...rest }) {
  const width = size === "narrow" ? "max-w-3xl" : size === "wide" ? "max-w-7xl" : "max-w-6xl";
  return (
    <div className={cx("mx-auto w-full px-5 sm:px-6 lg:px-8", width, className)} {...rest}>
      {children}
    </div>
  );
}

export function Section({ className, tone = "plain", children, ...rest }) {
  const tones = {
    plain: "",
    muted: "bg-white dark:bg-ink-900/60 border-y border-ink-100 dark:border-ink-800",
    dark: "surface-dark",
  };
  return (
    <section className={cx("py-16 sm:py-20", tones[tone], className)} {...rest}>
      {children}
    </section>
  );
}

export function Eyebrow({ children, className }) {
  return (
    <p className={cx("font-mono text-xs font-semibold tracking-[0.14em] text-brand-700 uppercase dark:text-brand-300", className)}>
      {children}
    </p>
  );
}

export function SectionHeading({ eyebrow, title, lead, align = "left", as: Tag = "h2", className, onDark = false }) {
  return (
    <div className={cx("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className={onDark ? "!text-brand-300" : undefined}>{eyebrow}</Eyebrow>}
      <Tag className="mt-3 text-3xl leading-tight font-bold text-balance sm:text-4xl">{title}</Tag>
      {lead && (
        <p className={cx("mt-4 text-lg leading-relaxed text-pretty", onDark ? "text-ink-300" : "text-ink-600 dark:text-ink-300")}>{lead}</p>
      )}
    </div>
  );
}

export function Card({ as: Tag = "div", className, interactive = false, children, ...rest }) {
  return (
    <Tag
      className={cx(
        "rounded-2xl border border-ink-200/80 bg-white shadow-card dark:border-ink-800 dark:bg-ink-900",
        interactive && "transition duration-200 hover:-translate-y-0.5 hover:border-brand-400/60 hover:shadow-lift",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

const BADGE_TONES = {
  neutral: "bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200",
  brand: "bg-brand-100 text-brand-800 dark:bg-brand-500/15 dark:text-brand-300",
  amber: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300",
  rose: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
  sky: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300",
  dark: "bg-white/10 text-white ring-1 ring-white/15",
};

export function Badge({ tone = "neutral", className, children }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", BADGE_TONES[tone], className)}>
      {children}
    </span>
  );
}

/** Dark banner at the top of inner pages. */
export function PageHero({ eyebrow, title, lead, children, className }) {
  return (
    <header className={cx("surface-dark relative overflow-hidden", className)}>
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] h-96 w-96 rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
      <Container className="relative py-14 sm:py-20">
        {eyebrow && <Eyebrow className="!text-brand-300">{eyebrow}</Eyebrow>}
        <h1 className="mt-3 max-w-3xl text-4xl leading-[1.1] font-bold text-balance sm:text-5xl">{title}</h1>
        {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-pretty text-ink-300">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </header>
  );
}
