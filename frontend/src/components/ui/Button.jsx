import { Link } from "react-router";
import { cx } from "../../lib/format.js";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60";

const VARIANTS = {
  primary: "bg-brand-500 text-ink-950 shadow-sm hover:bg-brand-400 active:bg-brand-600",
  dark: "bg-ink-900 text-white hover:bg-ink-800 dark:bg-white dark:text-ink-900 dark:hover:bg-ink-100",
  outline:
    "border border-ink-300 bg-white text-ink-900 hover:border-ink-400 hover:bg-ink-50 dark:border-ink-600 dark:bg-transparent dark:text-white dark:hover:bg-ink-800",
  "outline-light": "border border-white/25 bg-white/5 text-white hover:bg-white/10",
  ghost: "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-ink-800",
};

const SIZES = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-2.5 text-[0.95rem]",
  lg: "px-6 py-3.5 text-base",
};

/** Renders a router link (`to`), a normal link (`href`) or a button. */
export function Button({ to, href, variant = "primary", size = "md", className, children, ...rest }) {
  const classes = cx(BASE, VARIANTS[variant], SIZES[size], className);
  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  }
  if (href) {
    const external = /^https?:\/\//.test(href);
    return (
      <a href={href} className={classes} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" className={classes} {...rest}>
      {children}
    </button>
  );
}
