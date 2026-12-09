import { ArrowRight } from "lucide-react";
import { featuredProducts } from "@/data/products";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function FeaturedProducts() {
  return (
    <section
      aria-labelledby="signature-selection-heading"
      className="bg-espresso/55 py-24 sm:py-32 border-t border-subtle/50"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <RevealOnScroll>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-14 sm:mb-16">
            <div id="signature-selection-heading">
              <SectionHeading
                eyebrow="OUR SIGNATURE SELECTION"
                title="Find Your Perfect Brew."
              />
            </div>
            <Button href="/menu" variant="secondary" size="md">
              <span>View Full Menu</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </RevealOnScroll>

        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {featuredProducts.map((product, index) => (
            <RevealOnScroll key={product.id} delayMs={index * 90}>
              <ProductCard product={product} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
