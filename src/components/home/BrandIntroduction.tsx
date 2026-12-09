import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { Button } from "@/components/ui/Button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

export function BrandIntroduction() {
  return (
    <section
      aria-labelledby="brand-philosophy-heading"
      className="relative bg-obsidian py-24 sm:py-32 lg:py-36 border-t border-subtle/40"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial Coffee Preparation Photograph */}
          <RevealOnScroll className="lg:col-span-6">
            <div className="relative aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] w-full overflow-hidden border border-subtle/80 bg-espresso">
              <Image
                src={siteConfig.images.brandIntroduction}
                alt="Barista pouring steamed milk into freshly pulled espresso in moody studio light"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-obsidian/55 via-transparent to-transparent"
              />
            </div>
          </RevealOnScroll>

          {/* Editorial Copy */}
          <RevealOnScroll delayMs={120} className="lg:col-span-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-3 mb-4">
                <span className="h-px w-8 bg-caramel/75" aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
                  OUR PHILOSOPHY
                </span>
              </div>
              <h2
                id="brand-philosophy-heading"
                className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.12] tracking-tight text-cream"
              >
                More Than Just a Cup of Coffee.
              </h2>

              <div
                className="my-7 h-px w-16 bg-gradient-to-r from-caramel to-transparent"
                aria-hidden="true"
              />

              <p className="text-base sm:text-lg leading-relaxed text-latte/90">
                We believe great coffee begins with carefully selected beans,
                thoughtful preparation and a passion for every detail. From the
                first aroma to the final sip, every cup is crafted to make your
                everyday moments extraordinary.
              </p>

              <div className="mt-9">
                <Button href="/about" variant="secondary" size="md">
                  <span>Discover Our Story</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </RevealOnScroll>
        </div>
      </div>
    </section>
  );
}
