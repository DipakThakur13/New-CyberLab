import { useEffect, useState } from "react";
import { ArticleCard, ArticleSkeleton } from "../components/ArticleCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Card, Container, PageHero, Section } from "../components/ui/Layout.jsx";
import { Seo } from "../lib/head.jsx";
import { QUERIES, sanityFetch } from "../lib/sanity.js";

const PAGE_SIZE = 9;

export default function Articles() {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(0);
  const [state, setState] = useState({ status: "loading", hasMore: false });

  useEffect(() => {
    let cancelled = false;
    setState((current) => ({ ...current, status: "loading" }));
    // Ask for one extra so we know whether there is another page.
    sanityFetch(QUERIES.posts, { start: page * PAGE_SIZE, end: page * PAGE_SIZE + PAGE_SIZE + 1 })
      .then((rows) => {
        if (cancelled) return;
        const batch = (rows || []).slice(0, PAGE_SIZE);
        setPosts((current) => (page === 0 ? batch : [...current, ...batch.filter((p) => !current.some((c) => c._id === p._id))]));
        setState({ status: "ready", hasMore: (rows || []).length > PAGE_SIZE });
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Could not load articles:", err.message);
        setState({ status: "error", hasMore: false });
      });
    return () => {
      cancelled = true;
    };
  }, [page]);

  return (
    <>
      <Seo
        title="Insights: security guides and tutorials"
        description="Practical cybersecurity guides, tutorials and explainers from the CyberLab team: network scanning, TLS, penetration testing, DPDP compliance and more."
      />
      <PageHero
        eyebrow="Insights"
        title="Security guides from the people who do the testing"
        lead="Hands-on tutorials and plain-language explainers. For daily headlines, see the cyber news page."
      />
      <Section>
        <Container>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy={state.status === "loading"}>
            {posts.map((post) => (
              <ArticleCard key={post._id} post={post} />
            ))}
            {state.status === "loading" && <ArticleSkeleton count={posts.length ? 3 : 6} />}
          </div>

          {state.status === "ready" && posts.length === 0 && (
            <Card className="p-10 text-center">
              <h2 className="text-xl font-bold">New guides are on the way</h2>
              <p className="mt-2 text-ink-600 dark:text-ink-300">Until then, the cyber news page is updated through the day.</p>
              <Button to="/news" className="mt-5">Read cyber news</Button>
            </Card>
          )}

          {state.status === "error" && (
            <Card className="mt-6 p-10 text-center">
              <h2 className="text-xl font-bold">The articles could not be loaded</h2>
              <p className="mt-2 text-ink-600 dark:text-ink-300">Please check your connection and try again.</p>
              <Button variant="outline" className="mt-5" onClick={() => window.location.reload()}>Reload the page</Button>
            </Card>
          )}

          {state.status === "ready" && state.hasMore && (
            <div className="mt-10 text-center">
              <Button variant="outline" onClick={() => setPage((current) => current + 1)}>Load more articles</Button>
            </div>
          )}
        </Container>
      </Section>
    </>
  );
}
