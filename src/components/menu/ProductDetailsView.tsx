"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Coffee,
  ShoppingBag,
  X,
  ZoomIn,
} from "lucide-react";
import { CartQuantitySelector } from "@/components/cart/CartQuantitySelector";
import { ProductImage } from "@/components/ui/ProductImage";
import { siteConfig } from "@/data/siteConfig";
import { useCart } from "@/providers/CartProvider";
import type { Product } from "@/types/product";

interface ProductDetailsViewProps {
  product: Product;
}

export function ProductDetailsView({ product }: ProductDetailsViewProps) {
  const { addToCart, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoomOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [zoomOpen]);

  const handleAddToCart = () => {
    if (!product.isAvailable || quantity < 1) return;
    addToCart(product, quantity);
  };

  return (
    <div className="mx-auto max-w-7xl px-5 pt-28 pb-20 sm:px-8 sm:pt-32 lg:px-12">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs">
        <Link
          href="/menu"
          className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.18em] text-latte hover:text-caramel transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Menu</span>
        </Link>
        <span className="text-subtle">/</span>
        <span className="uppercase tracking-[0.18em] text-muted">
          {product.category}
        </span>
      </nav>

      {/* Two-Column Layout */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 items-start">
        {/* Left: Product Image with Zoom */}
        <div className="lg:col-span-6">
          <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-subtle/80 bg-espresso shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
            <ProductImage
              src={product.image}
              alt={product.name}
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian/50 via-transparent to-transparent"
            />

            <button
              type="button"
              onClick={() => setZoomOpen(true)}
              aria-label={`Zoom image of ${product.name}`}
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-lg border border-subtle/80 bg-obsidian/80 px-3 py-2 text-xs font-medium text-cream backdrop-blur-sm hover:border-caramel hover:text-caramel transition-colors cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview</span>
            </button>
          </div>
        </div>

        {/* Right: Product Info & Add to Cart */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-full border border-caramel/40 bg-espresso px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-caramel">
              {product.category}
            </span>

            {product.isAvailable ? (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3 py-1 text-[11px] font-medium text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Available — Freshly Prepared</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-red-500/30 bg-red-950/40 px-3 py-1 text-[11px] font-medium text-red-300">
                <span>Currently Unavailable</span>
              </span>
            )}
          </div>

          <h1 className="mt-5 font-serif text-3xl sm:text-4xl lg:text-5xl font-medium tracking-tight text-cream">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-semibold tracking-wide text-caramel">
            {siteConfig.brand.currencyCode} {product.price.toLocaleString()}
          </p>

          <div className="mt-6 border-t border-subtle/60 pt-6">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
              Tasting &amp; Description
            </h2>
            <p className="mt-3 text-base leading-relaxed text-latte/90">
              {product.description}
            </p>
          </div>

          {/* Quantity + Add to Cart */}
          <div className="mt-8 rounded-2xl border border-subtle/80 bg-espresso/70 p-6 space-y-5">
            {!product.isAvailable ? (
              <p className="text-sm text-red-300">
                This item is currently unavailable and cannot be added to your cart.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="block text-xs font-semibold uppercase tracking-[0.18em] text-latte">
                      Quantity
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      Subtotal:{" "}
                      <strong className="text-cream">
                        {siteConfig.brand.currencyCode}{" "}
                        {(product.price * quantity).toLocaleString()}
                      </strong>
                    </span>
                  </div>

                  <CartQuantitySelector
                    quantity={quantity}
                    onChange={setQuantity}
                    itemName={product.name}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-caramel px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-caramel/90 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-espresso"
                  >
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={openCart}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-subtle bg-obsidian/50 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-cream hover:border-caramel hover:text-caramel transition-colors cursor-pointer"
                  >
                    <span>View Cart</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="mt-6 flex items-center gap-2.5 text-xs text-muted">
            <Coffee className="h-4 w-4 text-caramel/80" aria-hidden="true" />
            <span>Crafted to order at {siteConfig.brand.name}.</span>
          </div>
        </div>
      </div>

      {/* Image Zoom Lightbox */}
      {zoomOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image preview`}
          onClick={() => setZoomOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) => event.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-subtle bg-espresso"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close image preview"
              className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-obsidian/85 text-cream hover:text-caramel transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="relative aspect-[4/5] w-full bg-obsidian">
              <ProductImage
                src={product.image}
                alt={product.name}
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
