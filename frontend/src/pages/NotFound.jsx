import { Button } from "../components/ui/Button.jsx";
import { Container, Stage } from "../components/ui/Layout.jsx";
import { Seo } from "../lib/head.jsx";

export default function NotFound() {
  return (
    <>
      <Seo title="Page not found" description="This page does not exist." noindex />
      <Stage>
        <Container size="narrow" className="pt-40 pb-24 text-center sm:pt-48 sm:pb-32">
          <p className="text-neon text-7xl leading-none font-semibold sm:text-8xl" aria-hidden="true">404</p>
          <h1 className="mt-6 text-4xl font-semibold sm:text-5xl">This page is not here.</h1>
          <p className="mx-auto mt-4 max-w-md text-lg leading-relaxed text-ink-300">
            The link may be old, or the address may have a typo. Nothing is broken on your side.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <Button to="/" variant="light">Go to the home page</Button>
            <Button to="/tools" variant="outline-light">Free tools</Button>
            <Button to="/news" variant="outline-light">Cyber news</Button>
          </div>
        </Container>
      </Stage>
    </>
  );
}
