import { useCallback, useEffect, useState } from "react";
import { getJson } from "../lib/api.js";

// Shared between the home page and the news page so the feed loads once.
let cached = null;
let inflight = null;

function load(force) {
  if (cached && !force) return Promise.resolve(cached);
  inflight ??= getJson("/api/news")
    .then((data) => {
      cached = data;
      return data;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export function useNews() {
  const [state, setState] = useState({ status: "loading", data: null });

  const run = useCallback((force = false) => {
    let cancelled = false;
    setState((s) => (s.data && !force ? s : { status: "loading", data: s.data }));
    load(force)
      .then((data) => !cancelled && setState({ status: "ready", data }))
      .catch(() => !cancelled && setState((s) => ({ status: "error", data: s.data })));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => run(false), [run]);

  return { ...state, reload: () => run(true) };
}
