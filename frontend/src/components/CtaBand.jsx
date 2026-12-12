import { ArrowRight } from "lucide-react";
import { Button } from "./ui/Button.jsx";
import { Container, Stage } from "./ui/Layout.jsx";

export function CtaBand({
  title = "Start with a free check of your website",
  text = "See what an attacker can see about your business in ten seconds. No cost, no sign-up.",
  primary = { label: "Check my site", to: "/tools/security-check" },
  secondary = { label: "See pricing and offers", to: "/pricing" },
}) {
  return (
    <Stage as="section">
      <Container className="py-24 text-center sm:py-32">
        <h2 className="rise mx-auto max-w-3xl text-4xl leading-[1.06] font-semibold text-balance sm:text-6xl">{title}</h2>
        <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink-300 sm:text-xl">{text}</p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Button to={primary.to} size="lg" variant="light">
            {primary.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          {secondary && (
            <Button to={secondary.to} size="lg" variant="outline-light">
              {secondary.label}
            </Button>
          )}
        </div>
      </Container>
    </Stage>
  );
}
