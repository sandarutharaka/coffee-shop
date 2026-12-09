import type { Metadata } from "next";
import Image from "next/image";
import { products } from "@/data/products";
import { siteConfig } from "@/data/siteConfig";
import { MenuCatalog } from "@/components/menu/MenuCatalog";
import { FinalCTA } from "@/components/home/FinalCTA";

export const metadata: Metadata = {
  title: "Menu",
  description:
    "Explore Ember & Bean's curated selection of hot espresso drinks, cold brews, specialty infusions, artisanal teas, and freshly baked pairings.",
  openGraph: {
    title: `Menu | ${siteConfig.brand.name}`,
    description:
      "Handcrafted hot coffee, chilled brews, specialty creations, tea, and pastries.",
    type: "website",
  },
};

export default function MenuPage() {
  return (
    <>
      {/* Page Hero */}
      <section className="relative isolate overflow-hidden bg-obsidian pt-32 pb-20 sm:pt-40 sm:pb-28 border-b border-subtle/70">
        <Image
          src={siteConfig.images.menuHero}
          alt="Latte art served in a dark ceramic cup at Ember & Bean"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-obsidian via-obsidian/75 to-obsidian/60"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="h-px w-8 bg-caramel/75" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
                CURATED OFFERINGS
              </span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-medium leading-[1.08] tracking-tight text-cream">
              Our Coffee &amp; Pastry Menu.
            </h1>
            <p className="mt-5 text-base sm:text-lg leading-relaxed text-latte/90">
              From single-origin espresso extractions to chilled layered brews
              and freshly baked accompaniments, every item is prepared to order.
            </p>
          </div>
        </div>
      </section>

      {/* Filterable Product Catalog */}
      <section aria-label="Menu items" className="bg-obsidian">
        <MenuCatalog initialProducts={products} />
      </section>

      <FinalCTA />
    </>
  );
}
