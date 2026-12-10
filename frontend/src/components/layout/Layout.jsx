import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
import { AnnouncementBar } from "./AnnouncementBar.jsx";
import { Footer } from "./Footer.jsx";
import { Navbar } from "./Navbar.jsx";

/** On navigation: jump to the top (or to the #anchor) and move keyboard focus to the new page. */
function useScrollAndFocus(mainRef) {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      if (target) {
        target.scrollIntoView({ block: "start", behavior: "instant" });
        return;
      }
    }
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname, hash, mainRef]);
}

export function Layout({ children }) {
  const mainRef = useRef(null);
  useScrollAndFocus(mainRef);
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-ink-950"
      >
        Skip to content
      </a>
      <AnnouncementBar />
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
