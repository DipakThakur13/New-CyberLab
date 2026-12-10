import { Link } from "react-router";
import { BookOpen } from "lucide-react";
import { formatDate } from "../lib/format.js";
import { imageUrl } from "../lib/sanity.js";
import { Badge } from "./ui/Layout.jsx";

export function ArticleCard({ post }) {
  const image = imageUrl(post.mainImage, 800, post.externalImageUrl);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-card transition hover:-translate-y-0.5 hover:border-brand-400/60 hover:shadow-lift dark:border-ink-800 dark:bg-ink-900">
      <div className="aspect-[16/9] w-full overflow-hidden bg-ink-900">
        {image ? (
          <img src={image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        ) : (
          <div className="bg-grid flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-800 to-ink-950">
            <BookOpen className="h-10 w-10 text-brand-400/70" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap gap-1.5">
          {(post.categories || []).filter(Boolean).slice(0, 2).map((category) => (
            <Badge key={category._id} tone="brand">{category.title}</Badge>
          ))}
        </div>
        <h3 className="mt-3 font-display text-lg leading-snug font-semibold">
          <Link to={`/post/${post.slug}`} className="after:absolute after:inset-0 hover:text-brand-700 dark:hover:text-brand-300">
            {post.title}
          </Link>
        </h3>
        {post.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">{post.summary}</p>}
        <p className="mt-auto pt-4 text-xs text-ink-500 dark:text-ink-400">
          {[post.author?.name, post.publishedAt && formatDate(post.publishedAt, "short"), post.readTime && `${post.readTime} min read`].filter(Boolean).join(" · ")}
        </p>
      </div>
    </article>
  );
}

export function ArticleSkeleton({ count = 3 }) {
  return Array.from({ length: count }, (_, index) => (
    <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-ink-200/80 bg-white dark:border-ink-800 dark:bg-ink-900" aria-hidden="true">
      <div className="aspect-[16/9] bg-ink-100 dark:bg-ink-800" />
      <div className="space-y-3 p-5">
        <div className="h-3 w-1/4 rounded bg-ink-100 dark:bg-ink-800" />
        <div className="h-4 w-full rounded bg-ink-100 dark:bg-ink-800" />
        <div className="h-4 w-2/3 rounded bg-ink-100 dark:bg-ink-800" />
      </div>
    </div>
  ));
}
