"use client";

import Link from "next/link";
import { AlertTriangle, Trash2 } from "lucide-react";
import { CartQuantitySelector } from "@/components/cart/CartQuantitySelector";
import { ProductImage } from "@/components/ui/ProductImage";
import { siteConfig } from "@/data/siteConfig";
import { useCart } from "@/providers/CartProvider";
import type { CartItem } from "@/types/cart";

interface CartItemRowProps {
  item: CartItem;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
}

export function CartItemRow({
  item,
  onUpdateQuantity,
  onRemove,
}: CartItemRowProps) {
  const { closeCart } = useCart();
  const currency = siteConfig.brand.currencyCode;

  return (
    <article className="flex flex-col sm:flex-row gap-4 sm:gap-5 rounded-2xl border border-subtle/80 bg-espresso/85 p-4 sm:p-5 transition-colors hover:border-caramel/40">
      {/* Image */}
      <Link
        href={`/menu/${item.productId}`}
        onClick={closeCart}
        className="relative h-28 w-full sm:h-28 sm:w-24 shrink-0 overflow-hidden rounded-xl border border-subtle/70 bg-obsidian"
      >
        <ProductImage
          src={item.image}
          alt={item.name}
          sizes="(max-width: 640px) 100vw, 96px"
          className="object-cover"
        />
      </Link>

      {/* Details & Controls */}
      <div className="flex flex-1 flex-col justify-between gap-3 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-caramel">
              {item.category}
            </span>
            <Link
              href={`/menu/${item.productId}`}
              onClick={closeCart}
              className="mt-0.5 block truncate font-serif text-lg sm:text-xl font-medium text-cream hover:text-caramel transition-colors"
            >
              {item.name}
            </Link>
            <p className="mt-1 text-xs text-latte/85">
              Unit Price:{" "}
              <span className="font-semibold text-cream">
                {currency} {item.unitPrice.toLocaleString()}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onRemove(item.productId)}
            aria-label={`Remove ${item.name} from cart`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-subtle/70 bg-obsidian/50 text-muted hover:border-red-500/50 hover:text-red-400 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Price Changed or Unavailable Notice */}
        {!item.isAvailable ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-950/35 px-3 py-2 text-xs text-red-300"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              This item is no longer available and is excluded from your total.
            </span>
          </div>
        ) : item.priceChanged ? (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg border border-caramel/35 bg-obsidian/50 px-3 py-2 text-xs text-latte"
          >
            <AlertTriangle
              className="h-3.5 w-3.5 shrink-0 text-caramel"
              aria-hidden="true"
            />
            <span>
              Price updated from {currency} {item.storedPrice.toLocaleString()} to{" "}
              {currency} {item.unitPrice.toLocaleString()}.
            </span>
          </div>
        ) : null}

        {/* Quantity + Subtotal */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-subtle/40">
          <CartQuantitySelector
            size="sm"
            quantity={item.quantity}
            disabled={!item.isAvailable}
            itemName={item.name}
            onChange={(nextQty) => onUpdateQuantity(item.productId, nextQty)}
          />

          <div className="text-right">
            <span className="block text-[10px] uppercase tracking-[0.18em] text-muted">
              Subtotal
            </span>
            <span className="text-sm font-semibold tracking-wide text-caramel">
              {item.isAvailable
                ? `${currency} ${item.subtotal.toLocaleString()}`
                : `${currency} 0`}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
