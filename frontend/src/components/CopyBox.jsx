import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { Button } from "./ui/Button.jsx";
import { Card } from "./ui/Layout.jsx";

/** A block of generated text with Copy and Download buttons. Everything stays on the visitor's device. */
export function CopyBox({ title, text, filename }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the text can still be selected by hand */
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    // Some browsers start the download a moment after the click, so the address must outlive it.
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }

  return (
    <Card data-print-card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink-100 bg-ink-50/70 px-5 py-3.5 print:px-3 print:py-1.5 dark:border-white/10 dark:bg-white/[0.03]">
        <h3 className="text-base font-semibold print:text-[9pt]">{title}</h3>
        <div className="flex gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={copy}>
            {copied ? <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
          </Button>
          <Button variant="outline" size="sm" onClick={download}>
            <Download className="h-4 w-4" aria-hidden="true" /> Download
          </Button>
        </div>
      </div>
      <pre className="max-h-[32rem] overflow-auto px-5 py-5 font-sans text-[0.95rem] leading-relaxed whitespace-pre-wrap text-ink-800 print:max-h-none print:overflow-visible print:px-3 print:py-2 print:text-[7.5pt] print:leading-snug dark:text-ink-200" tabIndex={0}>{text}</pre>
    </Card>
  );
}
