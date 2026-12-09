import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { Button } from "@/components/ui/Button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function CafeExperience() {
  return (
    <section
      aria-labelledby="cafe-experience-heading"
      className="relative isolate min-h-[540px] sm:min-h-[620px] flex items-center overflow-hidden border-y border-subtle/70 bg-obsidian"
    >
      <Image
        src={siteConfig.images.cafeExperience}
        alt="Warm, dimly lit Ember & Bean coffee lounge with timber accents and dark seating"
        fill
        sizes="100vw"
        className="object-cover object-center"
      />

      {/* Cinematic warm dark gradient overlay */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-obsidian/92 via-obsidian/75 to-obsidian/45"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/40"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12 py-24 sm:py-32">
        <RevealOnScroll>
          <div className="max-w-xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-caramel/75" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
                THE SPACE
              </span>
            </div>
            <h2
              id="cafe-experience-heading"
              className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.12] tracking-tight text-cream"
            >
              Your Favourite Place to Slow Down.
            </h2>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-latte/95">
              Take a moment for yourself. Enjoy exceptional coffee, meaningful
              conversations and a little escape from the everyday.
            </p>
            <div className="mt-9">
              <Button href="/contact" variant="primary" size="md">
                <span>Get in Touch</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
