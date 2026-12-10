// How rich text from the CMS is turned into HTML. Anything an author can type
// passes through here, so links and embeds are checked before they render.
import { useState } from "react";
import { Info, Lightbulb, Play, TriangleAlert } from "lucide-react";
import { cx, safeHref, slugify } from "../../lib/format.js";
import { imageUrl } from "../../lib/sanity.js";
import { CodeBlock } from "./CodeBlock.jsx";

export function blockText(block) {
  return (block?.children || []).map((child) => child.text || "").join("");
}

function heading(Tag) {
  return function Heading({ children, value }) {
    return (
      <Tag id={slugify(blockText(value))} className="scroll-mt-28">
        {children}
      </Tag>
    );
  };
}

function PortableImage({ value }) {
  const src = imageUrl(value, 1400, value?.externalUrl);
  if (!src) return null;
  return (
    <figure className="my-8">
      <img src={src} alt={value?.alt || ""} loading="lazy" decoding="async" className="w-full rounded-xl border border-ink-200 dark:border-ink-800" />
      {value?.caption && <figcaption className="mt-2 text-center text-sm text-ink-500 dark:text-ink-400">{value.caption}</figcaption>}
    </figure>
  );
}

function Table({ value }) {
  const rows = Array.isArray(value?.rows) ? value.rows : [];
  if (!rows.length) return null;
  const [head, ...body] = rows;
  return (
    <div className="not-prose my-7 overflow-x-auto rounded-xl border border-ink-200 dark:border-ink-800">
      <table className="w-full text-left text-[0.95rem]">
        <thead className="bg-ink-100 dark:bg-ink-900">
          <tr>
            {(head.cells || []).map((cell, index) => (
              <th key={index} scope="col" className="px-4 py-2.5 font-semibold text-ink-900 dark:text-white">{cell}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-ink-200 dark:divide-ink-800">
          {body.map((row, rowIndex) => (
            <tr key={row._key || rowIndex}>
              {(row.cells || []).map((cell, index) => (
                <td key={index} className="px-4 py-2.5 align-top text-ink-700 dark:text-ink-200">{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const CALLOUTS = {
  note: { Icon: Info, label: "Note", classes: "border-sky-300 bg-sky-50 text-sky-950 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-100" },
  tip: { Icon: Lightbulb, label: "Tip", classes: "border-brand-300 bg-brand-50 text-brand-950 dark:border-brand-500/30 dark:bg-brand-500/10 dark:text-brand-100" },
  warning: { Icon: TriangleAlert, label: "Warning", classes: "border-amber-300 bg-amber-50 text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100" },
};

function Callout({ value }) {
  if (!value?.text) return null;
  const { Icon, label, classes } = CALLOUTS[value.style] || CALLOUTS.note;
  return (
    <aside className={cx("not-prose my-7 flex gap-3 rounded-xl border p-4 leading-relaxed", classes)}>
      <Icon className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="whitespace-pre-line"><strong className="font-semibold">{label}: </strong>{value.text}</p>
    </aside>
  );
}

function youtubeId(url) {
  const match = String(url || "").match(/^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

/** Videos load only after a click, so reading an article does not contact YouTube. */
function Embed({ value }) {
  const [loaded, setLoaded] = useState(false);
  const id = youtubeId(value?.url);
  const href = safeHref(value?.url);
  if (!id) {
    return href ? (
      <p><a href={href} target="_blank" rel="noopener noreferrer">{value.caption || href}</a></p>
    ) : null;
  }
  return (
    <figure className="not-prose my-8">
      <div className="relative aspect-video overflow-hidden rounded-xl border border-ink-800 bg-ink-900">
        {loaded ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
            title={value.caption || "Video"}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setLoaded(true)} className="bg-grid absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
            <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-ink-950">
              <Play className="h-6 w-6 translate-x-0.5" aria-hidden="true" />
            </span>
            <span className="font-semibold">Play video</span>
            <span className="text-xs text-ink-400">Loads from YouTube when you press play</span>
          </button>
        )}
      </div>
      {value.caption && <figcaption className="mt-2 text-center text-sm text-ink-500 dark:text-ink-400">{value.caption}</figcaption>}
    </figure>
  );
}

export const portableComponents = {
  types: {
    image: PortableImage,
    codeBlock: CodeBlock,
    table: Table,
    callout: Callout,
    embed: Embed,
    divider: () => <hr />,
  },
  block: {
    h1: heading("h2"), // the page already has its <h1>
    h2: heading("h2"),
    h3: heading("h3"),
    h4: heading("h4"),
  },
  marks: {
    link: ({ children, value }) => {
      const href = safeHref(value?.href);
      if (!href) return <>{children}</>;
      const external = /^https?:\/\//i.test(href);
      return (
        <a href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {children}
        </a>
      );
    },
    highlight: ({ children }) => <mark className="rounded bg-amber-200 px-1 text-ink-950 dark:bg-amber-300">{children}</mark>,
    underline: ({ children }) => <span className="underline underline-offset-4">{children}</span>,
    sup: ({ children }) => <sup>{children}</sup>,
    sub: ({ children }) => <sub>{children}</sub>,
  },
  unknownType: () => null,
};
