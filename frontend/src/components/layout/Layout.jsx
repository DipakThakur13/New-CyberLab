import { useEffect, useRef } from "react";
import { useLocation } from "react-router";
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

/**
 * Cards marked data-reveal get a soft light that follows the pointer.
 * One listener for the whole page writes the pointer position into CSS variables.
 */
function usePointerReveal() {
  useEffect(() => {
    if (!window.matchMedia("(hover: hover)").matches) return undefined;
    let frame = 0;
    const onMove = (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const card = event.target instanceof Element ? event.target.closest("[data-reveal]") : null;
        if (!card) return;
        const box = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${event.clientX - box.left}px`);
        card.style.setProperty("--my", `${event.clientY - box.top}px`);
      });
    };
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
}

export function Layout({ children }) {
  const mainRef = useRef(null);
  useScrollAndFocus(mainRef);
  usePointerReveal();
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-20 focus:left-4 focus:z-50 focus:rounded-full focus:bg-white focus:px-5 focus:py-2.5 focus:font-semibold focus:text-ink-950 focus:shadow-lift"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" ref={mainRef} tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
