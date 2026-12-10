import { useSyncExternalStore } from "react";
import { useSearchParams } from "react-router";

const subscribe = () => () => {};
const EMPTY = new URLSearchParams();

/**
 * False while the browser is attaching to prerendered HTML, true afterwards
 * (and true straight away on in-app navigation).
 */
export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

/**
 * Like useSearchParams, but reports no parameters until hydration is done.
 * Pages are prerendered without a query string, so the first browser render
 * must also ignore it; the real values arrive in the very next render.
 */
export function useQueryParams() {
  const [params, setParams] = useSearchParams();
  const hydrated = useHydrated();
  return [hydrated ? params : EMPTY, setParams];
}
