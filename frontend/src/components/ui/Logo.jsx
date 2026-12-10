import { cx } from "../../lib/format.js";

export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="logo-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2dd4bf" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="#0a1020" />
      <path d="M32 9 51 16v15c0 12.2-7.6 20.6-19 24.5C20.6 51.6 13 43.2 13 31V16z" fill="url(#logo-gradient)" />
      <path d="m23.5 31.5 6 6L41 26" fill="none" stroke="#0a1020" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className, onDark = false }) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cx("font-display text-xl font-bold tracking-tight", onDark ? "text-white" : "text-ink-900 dark:text-white")}>
        Cyber<span className="text-brand-600 dark:text-brand-400">Lab</span>
      </span>
    </span>
  );
}
