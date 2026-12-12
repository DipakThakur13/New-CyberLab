import { TriangleAlert } from "lucide-react";
import { NeonInput } from "./NeonInput.jsx";

/** The address box, the "this is my site" confirmation and the error line shared by both website checks. */
export function SiteCheckControl({ id, domain, setDomain, ack, setAck, onSubmit, busy, error, button, icon }) {
  return (
    <div>
      <NeonInput id={id} label="Website or email domain" value={domain} onChange={setDomain} onSubmit={onSubmit} busy={busy} button={button} icon={icon} />
      <label htmlFor={`${id}-ack`} className="mt-5 flex items-start justify-center gap-3 text-sm leading-relaxed text-ink-200">
        <input id={`${id}-ack`} type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-white" />
        <span>This is my organisation’s website, or I have permission to check it.</span>
      </label>
      {error && (
        <p role="alert" className="mx-auto mt-4 flex max-w-xl items-start gap-2 rounded-2xl bg-rose-500/15 p-3.5 text-left text-sm text-rose-100">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {error}
        </p>
      )}
    </div>
  );
}
