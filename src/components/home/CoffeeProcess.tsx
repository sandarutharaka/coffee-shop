import Image from "next/image";
import { siteConfig } from "@/data/siteConfig";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { SectionHeading } from "@/components/ui/SectionHeading";

const processStages = [
  {
    number: "01",
    title: "Carefully Selected",
    description: "Quality beans chosen for flavour and aroma.",
    image: siteConfig.images.processSelection,
    alt: "Whole roasted specialty coffee beans chosen for rich aroma",
  },
  {
    number: "02",
    title: "Perfectly Roasted",
    description: "Roasted to develop depth, character and balance.",
    image: siteConfig.images.processRoasting,
    alt: "Rich dark espresso crema highlighting balanced roast development",
  },
  {
    number: "03",
    title: "Expertly Brewed",
    description: "Thoughtfully prepared for an exceptional coffee experience.",
    image: siteConfig.images.processBrewing,
    alt: "Barista pouring silky steamed milk into espresso with precision",
  },
] as const;

export function CoffeeProcess() {
  return (
    <section
      aria-labelledby="coffee-process-heading"
      className="bg-obsidian py-24 sm:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <RevealOnScroll>
          <div id="coffee-process-heading" className="mb-14 sm:mb-18">
            <SectionHeading
              eyebrow="THE CRAFTSMANSHIP"
              title="From Bean to Beautiful Brew."
            />
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-3 lg:gap-10">
          {processStages.map((stage, index) => (
            <RevealOnScroll key={stage.number} delayMs={index * 110}>
              <article className="group flex flex-col">
                <div className="relative aspect-[4/3] w-full overflow-hidden border border-subtle/80 bg-espresso">
                  <Image
                    src={stage.image}
                    alt={stage.alt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 33vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-obsidian/70 via-transparent to-transparent"
                  />
                  <span className="absolute bottom-4 left-5 font-serif text-3xl font-medium text-caramel/90">
                    {stage.number}
                  </span>
                </div>

                <div className="mt-6 pt-5 border-t border-subtle/60">
                  <div className="flex items-baseline gap-3">
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-caramel">
                      {stage.number} —
                    </span>
                    <h3 className="font-serif text-2xl font-medium text-cream">
                      {stage.title}
                    </h3>
                  </div>
                  <p className="mt-3 text-sm sm:text-base leading-relaxed text-muted">
                    {stage.description}
                  </p>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
