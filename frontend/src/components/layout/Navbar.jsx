import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { NAV } from "../../content/nav.js";
import { cx } from "../../lib/format.js";
import { Button } from "../ui/Button.jsx";
import { Logo } from "../ui/Logo.jsx";
import { ThemeToggle } from "./ThemeToggle.jsx";

const linkClass = ({ isActive }) =>
  cx(
    "rounded-md px-3 py-2 text-[0.92rem] font-medium transition",
    isActive ? "text-brand-700 dark:text-brand-300" : "text-ink-700 hover:text-ink-950 dark:text-ink-200 dark:hover:text-white",
  );

export function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/90 backdrop-blur-md dark:border-ink-800 dark:bg-ink-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-6 lg:px-8">
        <Link to="/" aria-label="CyberLab home" className="shrink-0 rounded-lg">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center lg:flex">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClass}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          <div className="hidden sm:block">
            <Button to="/free-check" size="sm">
              Free security check
            </Button>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-700 hover:bg-ink-100 lg:hidden dark:text-ink-200 dark:hover:bg-ink-800"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!open} className="border-t border-ink-200 bg-white lg:hidden dark:border-ink-800 dark:bg-ink-950">
        <nav aria-label="Mobile" className="mx-auto flex max-w-6xl flex-col px-5 py-3 sm:px-6">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx(
                  "rounded-lg px-3 py-3 text-base font-medium",
                  isActive ? "bg-brand-50 text-brand-800 dark:bg-brand-500/10 dark:text-brand-300" : "text-ink-800 dark:text-ink-100",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/contact" className="rounded-lg px-3 py-3 text-base font-medium text-ink-800 dark:text-ink-100">
            Contact
          </NavLink>
          <Button to="/free-check" className="mt-3 mb-2">
            Free security check
          </Button>
        </nav>
      </div>
    </header>
  );
}
