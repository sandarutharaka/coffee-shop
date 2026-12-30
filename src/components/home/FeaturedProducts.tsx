"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ProductCard } from "@/components/ui/ProductCard";
import { RevealOnScroll } from "@/components/ui/RevealOnScroll";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { apiRequest } from "@/lib/api-client";
import type { Product } from "@/types/product";

interface PublicProductsPayload {
  items: Product[];
}

export function FeaturedProducts() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    apiRequest<PublicProductsPayload>("/api/products?featured=true&limit=8")
      .then(async (payload) => {
        if (cancelled) return;
        if (payload.items.length > 0) {
          setFeaturedProducts(payload.items);
          setIsLoading(false);
          return;
        }
        const fallback = await apiRequest<PublicProductsPayload>(
          "/api/products?limit=8"
        );
        if (cancelled) return;
        setFeaturedProducts(fallback.items);
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setFeaturedProducts([]);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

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

        {isLoading ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[4/6] animate-pulse border border-subtle/60 bg-obsidian/50"
              />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product, index) => (
              <RevealOnScroll key={product.id} delayMs={index * 90}>
                <ProductCard product={product} />
              </RevealOnScroll>
            ))}
          </div>
        ) : (
          <div className="border border-subtle/80 bg-obsidian/50 px-6 py-14 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel">
              SEASONAL CURATION
            </p>
            <h3 className="mt-3 font-serif text-2xl font-medium text-cream">
              Our Signature Collection is being updated.
            </h3>
            <p className="mt-2 mx-auto max-w-md text-sm text-muted">
              Explore our full menu to browse all freshly brewed espresso drinks,
              teas, and pastries currently available.
            </p>
            <div className="mt-6">
              <Button href="/menu" variant="secondary" size="md">
                <span>Explore Full Menu</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
