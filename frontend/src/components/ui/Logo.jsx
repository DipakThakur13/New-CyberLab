import { cx } from "../../lib/format.js";

/**
 * The CyberLab mark: a "C" ring with a bug inside. It is drawn in the current
 * text colour, so it is black on light surfaces and white on dark ones.
 */
export function LogoMark({ className = "h-8 w-8", title }) {
  return (
    <svg viewBox="8 10 79 79" className={className} fill="none" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
      <path fill="currentColor" d="M32 14.83A37.25 37.25 0 1 0 78.38 70.25H68.53A29.85 29.85 0 1 1 32 23.31Z" />
      <g stroke="currentColor" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M51.5 22.5C47.5 21 44.8 18.8 44.8 15.2" />
        <path d="M62.5 22.5C66.5 21 69.2 18.8 69.2 15.2" />
        <path d="M43 38.5C37.5 33.5 35.5 29.5 35.5 21" />
        <path d="M71 38.5C76.5 33.5 78.5 29.5 78.5 21" />
        <path d="M40.5 47.5C34.5 48.5 32 53 32 60.5" />
        <path d="M73.5 47.5C79.5 48.5 82 53 82 60.5" />
        <path d="M44.5 57.5C40.5 61.5 39.5 64.5 41 68" />
        <path d="M69.5 57.5C73.5 61.5 74.5 64.5 73 68" />
      </g>
      <circle cx="57" cy="27.5" r="8.6" fill="currentColor" />
      <path fill="currentColor" d="M57 30.5c10.5 0 17 7.5 17 17 0 11.5-7.5 25-17 25s-17-13.5-17-25c0-9.5 6.5-17 17-17Z" />
    </svg>
  );
}

export function Logo({ className, onDark = false, markClassName = "h-8 w-8" }) {
  return (
    <span className={cx("inline-flex items-center gap-2", onDark ? "text-white" : "text-ink-950 dark:text-white", className)}>
      <LogoMark className={markClassName} />
      <span className="font-display text-[1.2rem] font-semibold tracking-tight">CyberLab</span>
    </span>
  );
}
