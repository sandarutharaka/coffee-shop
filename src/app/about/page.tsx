import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { Button } from "@/components/ui/Button";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { BrandValues } from "@/components/home/BrandValues";
import { CoffeeProcess } from "@/components/home/CoffeeProcess";
import { CafeExperience } from "@/components/home/CafeExperience";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Discover the story, roasting philosophy, and quiet hospitality behind Ember & Bean.",
  openGraph: {
    title: `About Us | ${siteConfig.brand.name}`,
    description:
      "Learn how Ember & Bean approaches sourcing, roasting, and creating a welcoming space for coffee lovers.",
    type: "website",
  },
};

export default function AboutPage() {
  return (
    <>
      {/* Cinematic Page Hero */}
      <section className="relative isolate overflow-hidden bg-obsidian pt-32 pb-20 sm:pt-40 sm:pb-28 border-b border-subtle/70">
        <Image
          src={siteConfig.images.aboutHero}
          alt="Warm table setting with latte art and morning pastry at Ember & Bean"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/80 to-obsidian/65"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-caramel/75" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
                OUR STORY
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight text-cream">
              Crafted for Those Who Savour Every Sip.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-latte/90">
              {siteConfig.brand.name} was born from a simple conviction: great
              coffee deserves unhurried attention, honest ingredients, and a
              space that invites conversation.
            </p>
          </div>
        </div>
      </section>

      {/* Alternating Section 1 — Our Story */}
      <section className="bg-obsidian py-24 sm:py-32">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <RevealOnScroll className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full overflow-hidden border border-subtle/80 bg-espresso">
                <Image
                  src={siteConfig.images.aboutStory}
                  alt="Friends sharing warm lattes and iced coffee around a timber café table"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={100} className="lg:col-span-6">
              <SectionHeading
                eyebrow="THE BEGINNING"
                title="Built Around Meaningful Daily Rituals."
              />
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-latte/90">
                Whether it is a quiet morning espresso before the city wakes or
                an afternoon catch-up over velvety steamed milk, coffee marks
                the moments we pause. We set out to build an espresso bar where
                precision roasting meets genuine warmth.
              </p>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted">
                Every roast profile is tested for sweetness, clarity, and
                comfort—ensuring each cup tastes balanced whether enjoyed black
                or paired with silky textured milk.
              </p>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* Alternating Section 2 — Coffee Philosophy */}
      <section className="bg-espresso/55 py-24 sm:py-32 border-t border-subtle/50">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <RevealOnScroll className="lg:col-span-6 lg:order-2">
              <div className="relative aspect-[4/5] sm:aspect-[4/3] w-full overflow-hidden border border-subtle/80 bg-obsidian">
                <Image
                  src={siteConfig.images.brandIntroduction}
                  alt="Barista pouring steamed milk into a dark ceramic espresso cup"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={100} className="lg:col-span-6 lg:order-1">
              <SectionHeading
                eyebrow="COFFEE PHILOSOPHY"
                title="Patience, Temperature, and Balance."
              />
              <p className="mt-6 text-base sm:text-lg leading-relaxed text-latte/90">
                Great espresso cannot be rushed. From water mineral balance and
                grind calibration to milk microfoam texture, our baristas treat
                every stage as an essential layer of flavour.
              </p>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-muted">
                We focus on small-lot beans roasted in controlled batches so
                natural caramel, cacao, and toasted nut notes shine through in
                every pour.
              </p>
              <div className="mt-9">
                <Button href="/menu" variant="secondary" size="md">
                  <span>Explore the Menu</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Button>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      <CoffeeProcess />
      <BrandValues />
      <CafeExperience />

      {/* Contact Us CTA Band */}
      <section className="bg-obsidian py-20 sm:py-24">
        <div className="mx-auto max-w-4xl px-5 sm:px-8 text-center">
          <RevealOnScroll>
            <p className="text-xs font-semibold uppercase tracking-[0.26em] text-caramel">
              VISIT OR ENQUIRE
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-cream">
              We Would Love to Welcome You.
            </h2>
            <p className="mt-4 text-base text-muted max-w-xl mx-auto">
              Have a question about our seasonal brews, private gatherings, or
              coffee offerings? Reach out to our team anytime.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Button href="/contact" variant="primary" size="lg">
                <span>Contact Us</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/menu" variant="secondary" size="lg">
                View Full Menu
              </Button>
            </div>
          </RevealOnScroll>
        </div>
      </section>
    </>
  );
}
