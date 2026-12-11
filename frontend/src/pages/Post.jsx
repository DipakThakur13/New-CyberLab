import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router";
import { PortableText } from "@portabletext/react";
import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import { CtaBand } from "../components/CtaBand.jsx";
import { blockText, portableComponents } from "../components/portable/components.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Badge, Container } from "../components/ui/Layout.jsx";
import { SITE } from "../config/site.js";
import { useSanityQuery } from "../hooks/usePosts.js";
import { cx, formatDate, slugify } from "../lib/format.js";
import { Seo } from "../lib/head.jsx";
import { QUERIES, imageUrl } from "../lib/sanity.js";
import NotFound from "./NotFound.jsx";

function ReadingProgress() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="fixed inset-x-0 top-0 z-50 h-0.5" aria-hidden="true">
      <div className="h-full origin-left bg-brand-500" style={{ transform: `scaleX(${progress})` }} />
    </div>
  );
}

/** Words in the article, counting code samples too: a tutorial that is mostly commands still takes time to read. */
function wordCount(body) {
  const words = (text) => String(text || "").split(/\s+/).filter(Boolean).length;
  return (body || []).reduce((total, block) => total + (block._type === "block" ? words(blockText(block)) : block._type === "codeBlock" ? words(block.code) : 0), 0);
}

export default function Post() {
  const { slug = "" } = useParams();
  const { status, data: post } = useSanityQuery(QUERIES.post, { slug });

  const toc = useMemo(
    () =>
      (post?.body || [])
        .filter((block) => block._type === "block" && ["h1", "h2", "h3"].includes(block.style))
        .map((block) => ({ id: slugify(blockText(block)), text: blockText(block), level: block.style === "h3" ? 3 : 2 }))
        .filter((item) => item.id),
    [post],
  );

  if (status === "loading") {
    return (
      <Container size="narrow" className="py-20" role="status">
        <div className="h-10 w-3/4 animate-pulse rounded bg-ink-200 dark:bg-ink-800" />
        <div className="mt-8 aspect-[16/8] animate-pulse rounded-2xl bg-ink-200 dark:bg-ink-800" />
        <div className="mt-8 space-y-3">
          {[100, 92, 96, 70].map((width) => (
            <div key={width} className="h-4 animate-pulse rounded bg-ink-200 dark:bg-ink-800" style={{ width: `${width}%` }} />
          ))}
        </div>
        <span className="sr-only">Loading article…</span>
      </Container>
    );
  }

  if (status === "error") {
    return (
      <Container size="narrow" className="py-24 text-center">
        <h1 className="text-3xl font-bold">This article could not be loaded</h1>
        <p className="mt-3 text-ink-600 dark:text-ink-300">Please check your connection and try again.</p>
        <Button className="mt-6" onClick={() => window.location.reload()}>Reload</Button>
      </Container>
    );
  }

  if (!post) return <NotFound />;

  const hero = imageUrl(post.mainImage, 1600, post.externalImageUrl);
  const minutes = post.readTime || Math.max(1, Math.round(wordCount(post.body) / 220));

  return (
    <>
      <Seo
        title={post.seo?.metaTitle || post.title}
        description={post.seo?.metaDescription || post.summary}
        type="article"
        image={hero || undefined}
        publishedAt={post.publishedAt}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: post.title,
          description: post.summary || undefined,
          image: hero || undefined,
          datePublished: post.publishedAt || undefined,
          dateModified: post._updatedAt || undefined,
          author: post.author?.name ? { "@type": "Person", name: post.author.name } : undefined,
          publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
          mainEntityOfPage: `${SITE.url}/post/${post.slug}`,
        }}
      />
      <ReadingProgress />

      <article>
        <header className="border-b border-ink-200 bg-white dark:border-ink-800 dark:bg-ink-900/60">
          <Container size="narrow" className="py-12 sm:py-16">
            <Link to="/articles" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-600 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All articles
            </Link>
            <div className="mt-6 flex flex-wrap gap-2">
              {(post.categories || []).filter(Boolean).map((category) => (
                <Link key={category._id} to={`/category/${category.slug}`}>
                  <Badge tone="brand">{category.title}</Badge>
                </Link>
              ))}
            </div>
            <h1 className="mt-4 text-4xl leading-[1.12] font-bold text-balance sm:text-5xl">{post.title}</h1>
            {post.lead && <p className="mt-5 text-xl leading-relaxed text-ink-600 dark:text-ink-300">{post.lead}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ink-500 dark:text-ink-400">
              {post.author?.name && <span className="font-semibold text-ink-800 dark:text-ink-100">{post.author.name}</span>}
              {post.publishedAt && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </span>
              )}
              <span className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" aria-hidden="true" /> {minutes} min read</span>
            </div>
          </Container>
        </header>

        <Container className="grid gap-12 py-12 lg:grid-cols-[1fr_15rem]">
          <div className="min-w-0">
            {hero && <img src={hero} alt={post.mainImage?.alt || ""} className="mb-10 aspect-[16/8] w-full rounded-2xl object-cover" fetchPriority="high" />}
            <div className="prose prose-lg max-w-none prose-slate dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-a:text-brand-700 prose-code:rounded prose-code:bg-ink-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:font-mono prose-code:text-[0.9em] prose-code:before:content-none prose-code:after:content-none dark:prose-a:text-brand-300 dark:prose-code:bg-ink-800">
              <PortableText value={post.body || []} components={portableComponents} onMissingComponent={false} />
            </div>
            <aside className="mt-12 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-relaxed text-amber-950 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
              <strong className="font-semibold">For learning and authorised testing only.</strong> Use the techniques in our guides only on systems you own or have
              written permission to test. Testing anyone else’s systems without permission is a criminal offence.
            </aside>
          </div>

          {toc.length > 1 && (
            <aside className="hidden lg:block">
              <nav aria-label="On this page" className="sticky top-28">
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-ink-500 uppercase dark:text-ink-400">On this page</p>
                <ul className="mt-4 space-y-1 border-l border-ink-200 dark:border-ink-800">
                  {toc.map((item, index) => (
                    <li key={`${item.id}-${index}`}>
                      <a href={`#${item.id}`} className={cx("-ml-px block border-l border-transparent py-1.5 text-sm text-ink-600 transition hover:border-brand-500 hover:text-ink-900 dark:text-ink-300 dark:hover:text-white", item.level === 3 ? "pl-7" : "pl-4")}>
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            </aside>
          )}
        </Container>
      </article>

      <CtaBand title="Want us to check your systems?" text="The same people who write these guides run our audits. Start with a free outside check of your website and email domain." />
    </>
  );
}
