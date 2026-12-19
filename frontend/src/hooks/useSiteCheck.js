import { useEffect, useRef, useState } from "react";
import { ApiError, getJson } from "../lib/api.js";
import { useQueryParams } from "./useHydrated.js";

/**
 * State for a "type a domain, press check" tool backed by one of our API functions.
 * A domain passed in the address (?domain=…) fills the box but never runs by itself:
 * the visitor still has to confirm and press the button.
 */
export function useSiteCheck(endpoint, ackId) {
  const [params, setParams] = useQueryParams();
  const fromLink = params.get("domain") || "";
  const [domain, setDomain] = useState("");
  const [ack, setAck] = useState(false);
  const [state, setState] = useState({ status: "idle" });
  const resultRef = useRef(null);

  useEffect(() => {
    if (!fromLink) return;
    setDomain((current) => current || fromLink.slice(0, 253));
    document.getElementById(ackId)?.focus({ preventScroll: true });
  }, [fromLink, ackId]);

  async function run(event) {
    event.preventDefault();
    const value = domain.trim();
    if (!value) return setState({ status: "error", message: "Enter your website or email domain, for example yourbusiness.in." });
    if (!ack) return setState({ status: "error", message: "Please confirm that this is your website, or that you have permission to check it." });
    setState({ status: "loading" });
    setParams({ domain: value }, { replace: true, preventScrollReset: true });
    try {
      const report = await getJson(`${endpoint}?ack=1&domain=${encodeURIComponent(value)}`, { timeoutMs: 35_000 });
      setState({ status: "done", report });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "start" }));
    } catch (err) {
      const message = err instanceof ApiError && err.body?.message ? err.body.message : "The check could not be completed. Please try again in a moment.";
      setState({ status: "error", message });
    }
  }

  return {
    domain, setDomain, ack, setAck, run, resultRef,
    busy: state.status === "loading",
    error: state.status === "error" ? state.message : "",
    report: state.status === "done" ? state.report : null,
  };
}

/** Runs both /api/check and /api/dpdp-scan in parallel, keeping whichever succeeds if the other fails. */
export function useCombinedCheck(ackId) {
  const [params, setParams] = useQueryParams();
  const fromLink = params.get("domain") || "";
  const [domain, setDomain] = useState("");
  const [ack, setAck] = useState(false);
  const [state, setState] = useState({ status: "idle" });
  const resultRef = useRef(null);

  useEffect(() => {
    if (!fromLink) return;
    setDomain((current) => current || fromLink.slice(0, 253));
    document.getElementById(ackId)?.focus({ preventScroll: true });
  }, [fromLink, ackId]);

  const errorText = (reason) =>
    reason instanceof ApiError && reason.body?.message
      ? reason.body.message
      : "This part of the check could not be completed. Please try again in a moment.";

  async function run(event) {
    event.preventDefault();
    const value = domain.trim();
    if (!value) return setState({ status: "error", message: "Enter your website or email domain, for example yourbusiness.in." });
    if (!ack) return setState({ status: "error", message: "Please confirm that this is your website, or that you have permission to check it." });
    setState({ status: "loading" });
    setParams({ domain: value }, { replace: true, preventScrollReset: true });
    const qs = `ack=1&domain=${encodeURIComponent(value)}`;
    const [secResult, dpdpResult] = await Promise.allSettled([
      getJson(`/api/check?${qs}`, { timeoutMs: 35_000 }),
      getJson(`/api/dpdp-scan?${qs}`, { timeoutMs: 35_000 }),
    ]);
    const security = secResult.status === "fulfilled" ? secResult.value : null;
    const dpdp = dpdpResult.status === "fulfilled" ? dpdpResult.value : null;
    const errors = {
      security: secResult.status === "rejected" ? errorText(secResult.reason) : "",
      dpdp: dpdpResult.status === "rejected" ? errorText(dpdpResult.reason) : "",
    };
    if (!security && !dpdp) {
      setState({ status: "error", message: errors.security || errors.dpdp });
      return;
    }
    setState({ status: "done", domain: security?.domain || dpdp?.domain || value, security, dpdp, errors });
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ block: "start" }));
  }

  return {
    domain, setDomain, ack, setAck, run, resultRef,
    busy: state.status === "loading",
    error: state.status === "error" ? state.message : "",
    result: state.status === "done" ? state : null,
  };
}
