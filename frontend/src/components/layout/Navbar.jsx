import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { NAV } from "../../content/nav.js";
import { cx } from "../../lib/format.js";
import { Button } from "../ui/Button.jsx";
import { Logo } from "../ui/Logo.jsx";
import { ThemeToggle } from "./ThemeToggle.jsx";

const GLASS = "border border-white/10 bg-ink-950/75 shadow-lift backdrop-blur-xl backdrop-saturate-150";

/** A floating glass capsule. It is dark in both themes, so it reads over any section. */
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
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3">
      <div className={cx("mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 rounded-full pr-2 pl-4 text-white", GLASS)}>
        <Link to="/" aria-label="CyberLab home" className="shrink-0 rounded-full">
          <Logo onDark markClassName="h-7 w-7" />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-0.5 lg:flex">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx(
                  "rounded-full px-3.5 py-1.5 text-[0.9rem] font-medium tracking-tight transition",
                  isActive ? "bg-white/15 text-white" : "text-ink-200 hover:bg-white/10 hover:text-white",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1">
          <ThemeToggle />
          <div className="hidden sm:block">
            <Button to="/tools/security-check" variant="light" size="sm">
              Check my site
            </Button>
          </div>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-100 hover:bg-white/10 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" hidden={!open} className={cx("mx-auto mt-2 max-w-6xl rounded-3xl p-3 lg:hidden", GLASS)}>
        <nav aria-label="Mobile" className="flex flex-col">
          {[...NAV, { label: "Contact", to: "/contact" }].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                cx("rounded-2xl px-4 py-3 text-base font-medium tracking-tight", isActive ? "bg-white/15 text-white" : "text-ink-100 hover:bg-white/10")
              }
            >
              {item.label}
            </NavLink>
          ))}
          <Button to="/tools/security-check" variant="light" className="mt-2">
            Check my site
          </Button>
        </nav>
      </div>
    </header>
  );
}
