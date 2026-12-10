import { useParams } from "react-router";
import { ArticleCard, ArticleSkeleton } from "../components/ArticleCard.jsx";
import { Button } from "../components/ui/Button.jsx";
import { Card, Container, PageHero, Section } from "../components/ui/Layout.jsx";
import { useSanityQuery } from "../hooks/usePosts.js";
import { Seo } from "../lib/head.jsx";
import { QUERIES } from "../lib/sanity.js";

export default function Category() {
  const { slug = "" } = useParams();
  const category = useSanityQuery(QUERIES.category, { slug });
  const posts = useSanityQuery(QUERIES.postsByCategory, { slug });
  const name = category.data?.title || slug.replace(/-/g, " ");

  return (
    <>
      <Seo title={`${name} — Insights`} description={category.data?.description || `CyberLab guides and tutorials on ${name}.`} />
      <PageHero eyebrow="Insights · Topic" title={<span className="capitalize">{name}</span>} lead={category.data?.description} />
      <Section>
        <Container>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-busy={posts.status === "loading"}>
            {posts.status === "loading" && <ArticleSkeleton count={3} />}
            {(posts.data || []).map((post) => (
              <ArticleCard key={post._id} post={post} />
            ))}
          </div>
          {posts.status !== "loading" && !(posts.data || []).length && (
            <Card className="p-10 text-center">
              <h2 className="text-xl font-bold">{posts.status === "error" ? "This topic could not be loaded" : "No articles in this topic yet"}</h2>
              <Button to="/articles" className="mt-5">See all articles</Button>
            </Card>
          )}
        </Container>
      </Section>
    </>
  );
}
