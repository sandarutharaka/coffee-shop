import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function FinalCTA() {
  return (
    <section
      aria-labelledby="final-cta-heading"
      className="relative overflow-hidden bg-espresso py-24 sm:py-32"
    >
      {/* Subtle warm radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(194,139,82,0.12)_0%,transparent_65%)]"
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 text-center">
        <RevealOnScroll>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-caramel">
            EVERY MORNING RITUAL
          </p>
          <h2
            id="final-cta-heading"
            className="mt-4 font-serif text-3xl sm:text-5xl lg:text-6xl font-medium leading-[1.1] tracking-tight text-cream"
          >
            Good Days Start With Great Coffee.
          </h2>
          <p className="mt-5 text-base sm:text-lg text-latte/90">
            Discover your next favourite brew.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Button href="/menu" variant="primary" size="lg">
              <span>Explore Our Menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/contact" variant="secondary" size="lg">
              Contact Us
            </Button>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
