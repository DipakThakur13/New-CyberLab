import { Link } from "react-router";
import { cx } from "../../lib/format.js";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 active:scale-[0.98]";

const VARIANTS = {
  // The main action: solid, with the neon light coming up behind it on hover.
  primary: "neon-hover bg-brand-600 text-white shadow-[0_1px_0_rgb(255_255_255/0.25)_inset] hover:bg-brand-500",
  dark: "neon-hover bg-ink-950 text-white hover:bg-ink-800 dark:bg-white dark:text-ink-950 dark:hover:bg-ink-100",
  light: "neon-hover bg-white text-ink-950 hover:bg-ink-100",
  outline:
    "border border-ink-300 bg-white/70 text-ink-950 hover:border-ink-400 hover:bg-white dark:border-ink-700 dark:bg-white/5 dark:text-white dark:hover:bg-white/10",
  "outline-light": "border border-white/20 bg-white/[0.07] text-white backdrop-blur-md hover:bg-white/[0.14]",
  ghost: "text-ink-700 hover:bg-ink-100 dark:text-ink-200 dark:hover:bg-white/10",
};

const SIZES = {
  sm: "px-4 py-2 text-sm",
  md: "px-5 py-2.5 text-[0.95rem]",
  lg: "px-7 py-3.5 text-base",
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
