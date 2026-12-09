import { Coffee, Flame, Sparkles, Sun } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";

const brandValues = [
  {
    title: "Premium Beans",
    description:
      "Carefully selected for rich flavour and exceptional quality.",
    Icon: Sparkles,
  },
  {
    title: "Expertly Crafted",
    description:
      "Every cup prepared with precision and passion.",
    Icon: Flame,
  },
  {
    title: "Freshly Brewed",
    description:
      "Fresh coffee made for every meaningful moment.",
    Icon: Coffee,
  },
  {
    title: "Warm Atmosphere",
    description:
      "A welcoming space to relax and reconnect.",
    Icon: Sun,
  },
] as const;

export function BrandValues() {
  return (
    <section
      aria-label="Why choose Ember & Bean"
      className="bg-obsidian py-20 sm:py-24 border-y border-subtle/60"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-subtle/60">
          {brandValues.map((value, index) => {
            const Icon = value.Icon;
            return (
              <RevealOnScroll
                key={value.title}
                delayMs={index * 80}
                className="lg:px-8 first:lg:pl-0 last:lg:pr-0"
              >
                <div className="flex flex-col items-start">
                  <span className="inline-flex h-11 w-11 items-center justify-center border border-subtle bg-espresso/70 text-caramel">
                    <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-serif text-xl font-medium text-cream">
                    {value.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">
                    {value.description}
                  </p>
                </div>
              </RevealOnScroll>
            );
          })}
        </div>
      </div>
    </section>
  );
}
