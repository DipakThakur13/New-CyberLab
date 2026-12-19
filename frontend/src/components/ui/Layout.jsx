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
    muted: "bg-white dark:bg-ink-900/70",
    dark: "surface-dark",
  };
  return (
    <section className={cx("py-20 sm:py-28", tones[tone], className)} {...rest}>
      {children}
    </section>
  );
}

export function Eyebrow({ children, className }) {
  return <p className={cx("text-sm font-semibold tracking-tight text-brand-600 dark:text-brand-300", className)}>{children}</p>;
}

export function SectionHeading({ eyebrow, title, lead, align = "left", as: Tag = "h2", className, onDark = false }) {
  return (
    <div className={cx("rise max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className={onDark ? "!text-brand-300" : undefined}>{eyebrow}</Eyebrow>}
      <Tag className="mt-2 text-4xl leading-[1.08] font-semibold text-balance sm:text-5xl">{title}</Tag>
      {lead && (
        <p className={cx("mt-5 text-lg leading-relaxed text-pretty sm:text-xl", onDark ? "text-ink-300" : "text-ink-600 dark:text-ink-300")}>{lead}</p>
      )}
    </div>
  );
}

/** A panel. `interactive` adds the lift and the light that follows the pointer. */
export function Card({ as: Tag = "div", className, interactive = false, glass = false, children, ...rest }) {
  return (
    <Tag
      {...(interactive ? { "data-reveal": "" } : {})}
      className={cx(
        "rounded-2xl",
        glass ? "glass" : "border border-ink-200/70 bg-white shadow-card dark:border-white/10 dark:bg-ink-900 print:border-ink-200 print:bg-white print:shadow-none",
        interactive && "transition duration-300 hover:-translate-y-1 hover:shadow-lift",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}

const BADGE_TONES = {
  neutral: "bg-ink-100 text-ink-700 dark:bg-white/10 dark:text-ink-200 print:border print:border-ink-300 print:bg-ink-100",
  brand: "bg-brand-100 text-brand-800 dark:bg-brand-500/20 dark:text-brand-200 print:border print:border-brand-200 print:bg-brand-50",
  emerald: "bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300 print:border print:border-emerald-300 print:bg-emerald-50",
  amber: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-300 print:border print:border-amber-300 print:bg-amber-50",
  rose: "bg-rose-100 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300 print:border print:border-rose-300 print:bg-rose-50",
  sky: "bg-sky-100 text-sky-800 dark:bg-sky-500/15 dark:text-sky-300 print:border print:border-sky-300 print:bg-sky-50",
  violet: "bg-violet-100 text-violet-800 dark:bg-violet-500/15 dark:text-violet-300 print:border print:border-violet-300 print:bg-violet-50",
  dark: "bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-md",
};

export function Badge({ tone = "neutral", className, children, ...rest }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap", BADGE_TONES[tone], className)} {...rest}>
      {children}
    </span>
  );
}

/** The dark, softly lit stage at the top of every page. */
export function Stage({ className, children, glow = true, as: Tag = "div" }) {
  return (
    <Tag className={cx("surface-dark relative isolate overflow-hidden", className)}>
      {glow && (
        <>
          <div className="aurora aurora-drift pointer-events-none absolute -inset-[10%] -z-10" aria-hidden="true" />
          <div className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]" aria-hidden="true" />
        </>
      )}
      {children}
    </Tag>
  );
}

export function PageHero({ eyebrow, title, lead, children, className, align = "left" }) {
  return (
    <Stage as="header" className={className}>
      <Container className={cx("pt-36 pb-16 sm:pt-44 sm:pb-24", align === "center" && "text-center")}>
        {eyebrow && <Eyebrow className="!text-brand-300">{eyebrow}</Eyebrow>}
        <h1 className={cx("mt-3 max-w-4xl text-5xl leading-[1.04] font-semibold text-balance sm:text-6xl", align === "center" && "mx-auto")}>{title}</h1>
        {lead && <p className={cx("mt-6 max-w-2xl text-lg leading-relaxed text-pretty text-ink-300 sm:text-xl", align === "center" && "mx-auto")}>{lead}</p>}
        {children && <div className="mt-9">{children}</div>}
      </Container>
    </Stage>
  );
}
