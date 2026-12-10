import { useEffect, useState } from "react";
import { sanityFetch } from "../lib/sanity.js";

/** Runs a CMS query. Returns { status: "loading" | "ready" | "error", data }. */
export function useSanityQuery(query, params) {
  const key = JSON.stringify(params || {});
  const [state, setState] = useState({ status: "loading", data: null });

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading", data: null });
    sanityFetch(query, JSON.parse(key))
      .then((data) => !cancelled && setState({ status: "ready", data }))
      .catch((err) => {
        if (cancelled) return;
        console.error("CMS request failed:", err.message);
        setState({ status: "error", data: null });
      });
    return () => {
      cancelled = true;
    };
  }, [query, key]);

  return state;
}
