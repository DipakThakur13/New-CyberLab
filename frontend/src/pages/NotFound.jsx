import { Button } from "../components/ui/Button.jsx";
import { Container } from "../components/ui/Layout.jsx";
import { Seo } from "../lib/head.jsx";

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="This page does not exist." noindex />
      <Container size="narrow" className="py-24 text-center sm:py-32">
        <p className="font-mono text-sm font-semibold tracking-[0.14em] text-brand-700 uppercase dark:text-brand-300">Error 404</p>
        <h1 className="mt-4 text-4xl font-bold sm:text-5xl">This page is not here</h1>
        <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-600 dark:text-ink-300">
          The link may be old, or the address may have a typo. Nothing is broken on your side.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to="/">Go to the home page</Button>
          <Button to="/news" variant="outline">Read cyber news</Button>
          <Button to="/contact" variant="outline">Contact us</Button>
        </div>
      </Container>
    </>
  );
}
