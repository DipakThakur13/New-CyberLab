import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Light as SyntaxHighlighter } from "react-syntax-highlighter";
import bash from "react-syntax-highlighter/dist/esm/languages/hljs/bash";
import c from "react-syntax-highlighter/dist/esm/languages/hljs/c";
import cpp from "react-syntax-highlighter/dist/esm/languages/hljs/cpp";
import go from "react-syntax-highlighter/dist/esm/languages/hljs/go";
import java from "react-syntax-highlighter/dist/esm/languages/hljs/java";
import javascript from "react-syntax-highlighter/dist/esm/languages/hljs/javascript";
import json from "react-syntax-highlighter/dist/esm/languages/hljs/json";
import python from "react-syntax-highlighter/dist/esm/languages/hljs/python";
import ruby from "react-syntax-highlighter/dist/esm/languages/hljs/ruby";
import sql from "react-syntax-highlighter/dist/esm/languages/hljs/sql";
import typescript from "react-syntax-highlighter/dist/esm/languages/hljs/typescript";
import xml from "react-syntax-highlighter/dist/esm/languages/hljs/xml";
import yaml from "react-syntax-highlighter/dist/esm/languages/hljs/yaml";
import nightOwl from "react-syntax-highlighter/dist/esm/styles/hljs/night-owl";

// The stock theme's comment colour is too faint to read comfortably; lift it.
const theme = { ...nightOwl, "hljs-comment": { ...nightOwl["hljs-comment"], color: "#8fa5b3" } };

const LANGUAGES = { bash, sh: bash, shell: bash, c, cpp, go, java, javascript, js: javascript, json, python, py: python, ruby, sql, typescript, ts: typescript, xml, html: xml, markup: xml, yaml, yml: yaml };
for (const [name, language] of Object.entries(LANGUAGES)) SyntaxHighlighter.registerLanguage(name, language);

export function CodeBlock({ value }) {
  const code = String(value?.code || "").replace(/\s+$/, "");
  const requested = String(value?.language || "").toLowerCase();
  const language = LANGUAGES[requested] ? requested : "text";
  const [copied, setCopied] = useState(false);
  if (!code) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the text can still be selected by hand */
    }
  }

  return (
    <figure className="not-prose my-7 overflow-hidden rounded-xl border border-ink-800 bg-[#011627] shadow-card">
      <figcaption className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2 font-mono text-xs text-ink-300">
        <span className="truncate">{value?.filename || requested || "code"}</span>
        <button type="button" onClick={copy} className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 font-sans font-semibold text-ink-200 transition hover:bg-white/10">
          {copied ? <Check className="h-3.5 w-3.5 text-brand-400" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
          <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
        </button>
      </figcaption>
      <SyntaxHighlighter
        language={language}
        style={theme}
        customStyle={{ margin: 0, padding: "1rem 1.1rem", background: "transparent", fontSize: "0.875rem", lineHeight: 1.65 }}
        codeTagProps={{ style: { fontFamily: "var(--font-mono)" } }}
      >
        {code}
      </SyntaxHighlighter>
    </figure>
  );
}
