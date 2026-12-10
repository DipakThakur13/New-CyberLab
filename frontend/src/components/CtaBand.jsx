import { ArrowRight } from "lucide-react";
import { Button } from "./ui/Button.jsx";
import { Container } from "./ui/Layout.jsx";

export function CtaBand({
  title = "Start with a free outside check",
  text = "We look at your website and email domain the way an attacker would and send you a one-page report. No cost, no obligation.",
  primary = { label: "Get my free check", to: "/free-check" },
  secondary = { label: "See pricing and offers", to: "/pricing" },
}) {
  return (
    <section className="surface-dark relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-brand-500/20 blur-3xl" aria-hidden="true" />
      <Container className="relative py-16 text-center sm:py-20">
        <h2 className="mx-auto max-w-2xl text-3xl leading-tight font-bold text-balance sm:text-4xl">{title}</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-ink-300">{text}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button to={primary.to} size="lg">
            {primary.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
          {secondary && (
            <Button to={secondary.to} size="lg" variant="outline-light">
              {secondary.label}
            </Button>
          )}
        </div>
      </Container>
    </section>
  );
}
