"use client";

import Link from "next/link";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { ProductImage } from "@/components/ui/ProductImage";
import { siteConfig } from "@/data/siteConfig";
import { useCart } from "@/providers/CartProvider";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addToCart } = useCart();
  const detailsHref = `/menu/${product.id}`;

  return (
    <article className="group flex flex-col rounded-2xl bg-espresso/90 border border-subtle/80 hover:border-caramel/50 transition-all duration-500 overflow-hidden shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)] hover:shadow-[0_26px_60px_-20px_rgba(0,0,0,0.95)]">
      <Link
        href={detailsHref}
        className="relative aspect-[4/5] w-full overflow-hidden bg-obsidian block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
      >
        <ProductImage
          src={product.image}
          alt={`${product.name} — ${product.description}`}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/10 to-transparent opacity-80 group-hover:opacity-65 transition-opacity duration-500"
          aria-hidden="true"
        />
        <span className="absolute top-4 left-4 rounded-full px-3 py-1 bg-obsidian/80 backdrop-blur-sm border border-subtle/80 text-[10px] font-semibold uppercase tracking-[0.2em] text-latte">
          {product.category}
        </span>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-6 sm:p-7 border-t border-subtle/60 bg-gradient-to-b from-espresso to-roast/35">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <Link
              href={detailsHref}
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel rounded-sm"
            >
              <h3 className="font-serif text-xl sm:text-2xl font-medium text-cream group-hover:text-caramel transition-colors duration-300">
                {product.name}
              </h3>
            </Link>
            <span className="shrink-0 text-sm font-semibold tracking-wider text-caramel">
              {siteConfig.brand.currencyCode} {product.price.toLocaleString()}
            </span>
          </div>
          {product.description ? (
            <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">
              {product.description}
            </p>
          ) : null}
        </div>

        <div className="mt-6 pt-4 border-t border-subtle/40 flex items-center gap-2.5">
          <Link
            href={detailsHref}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-subtle/90 bg-obsidian/45 px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-latte hover:border-caramel/70 hover:text-cream transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
          >
            <span>View Details</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>

          <button
            type="button"
            disabled={!product.isAvailable}
            onClick={() => addToCart(product, 1)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-caramel px-3 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-obsidian hover:bg-caramel/90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-espresso"
          >
            <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{product.isAvailable ? "Add to Cart" : "Unavailable"}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
