import { useEffect, useState } from "react";

/**
 * The current time, or null on the very first render.
 *
 * Pages are prerendered at build time, so anything that depends on "now"
 * (countdowns, "3 hours ago", whether an offer has expired) must render a
 * neutral placeholder first and fill in after the page loads. Otherwise the
 * HTML from the build and the browser's first render would disagree.
 */
export function useNow(refreshMs = 0) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    if (!refreshMs) return undefined;
    const timer = setInterval(() => setNow(Date.now()), refreshMs);
    return () => clearInterval(timer);
  }, [refreshMs]);
  return now;
}
