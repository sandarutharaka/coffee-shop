"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Info,
  RefreshCw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { CartItemRow } from "@/components/cart/CartItemRow";
import { siteConfig } from "@/data/siteConfig";
import { useCart } from "@/providers/CartProvider";

export function CartDrawer() {
  const {
    items,
    isHydrated,
    isSyncing,
    syncError,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    getCartCount,
    getCartSubtotal,
    syncCartWithCatalog,
  } = useCart();

  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    if (!isCartOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (confirmClearOpen) {
          setConfirmClearOpen(false);
        } else {
          closeCart();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCartOpen, confirmClearOpen, closeCart]);

  if (!isCartOpen) return null;

  const totalItems = isHydrated ? getCartCount() : 0;
  const subtotal = isHydrated ? getCartSubtotal() : 0;
  const currency = siteConfig.brand.currencyCode;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
      className="fixed inset-0 z-50 flex justify-end"
    >
      {/* Backdrop */}
      <div
        aria-hidden="true"
        onClick={closeCart}
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
      />

      {/* Slide-Over Panel */}
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-subtle/80 bg-obsidian text-cream shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-subtle/70 bg-espresso/90 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-caramel" aria-hidden="true" />
            <div>
              <h2 className="font-serif text-lg font-medium text-cream">
                Shopping Cart
              </h2>
              <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
                {totalItems} {totalItems === 1 ? "item" : "items"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {items.length > 0 ? (
              <>
                <button
                  type="button"
                  disabled={isSyncing}
                  onClick={() => void syncCartWithCatalog()}
                  aria-label="Refresh prices"
                  title="Refresh prices"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-subtle/80 bg-obsidian/50 text-latte hover:border-caramel hover:text-cream transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(true)}
                  aria-label="Clear cart"
                  title="Clear cart"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-red-500/35 bg-red-950/25 text-red-300 hover:bg-red-950/50 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </>
            ) : null}

            <button
              type="button"
              onClick={closeCart}
              aria-label="Close shopping cart"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-subtle/80 bg-obsidian/50 text-latte hover:border-caramel hover:text-cream transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Sync Warning */}
        {syncError ? (
          <div
            role="alert"
            className="mx-5 mt-4 flex items-center gap-2 rounded-lg border border-caramel/40 bg-espresso/80 px-3 py-2.5 text-xs text-latte"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-caramel" aria-hidden="true" />
            <span>{syncError}</span>
          </div>
        ) : null}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-caramel/40 bg-espresso text-caramel">
                <ShoppingBag className="h-7 w-7" aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-serif text-2xl font-medium text-cream">
                Your Cart is Empty
              </h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-latte/85">
                Looks like you haven&apos;t added anything to your cart yet.
              </p>
              <Link
                href="/menu"
                onClick={closeCart}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-caramel px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-caramel/90 transition-colors"
              >
                <span>Explore Our Menu</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <CartItemRow
                  key={item.productId}
                  item={item}
                  onUpdateQuantity={updateQuantity}
                  onRemove={removeFromCart}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {items.length > 0 ? (
          <div className="border-t border-subtle/70 bg-espresso/95 px-5 py-5 space-y-4">
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-latte/85">Total Items</dt>
                <dd className="font-semibold text-cream">{totalItems}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-latte/85">Subtotal</dt>
                <dd className="font-semibold text-cream">
                  {currency} {subtotal.toLocaleString()}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-latte/85">Delivery Fee</dt>
                <dd className="text-muted">Not calculated in this phase</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-subtle/60 pt-3">
                <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-cream">
                  Total Amount
                </dt>
                <dd className="text-lg font-semibold tracking-wide text-caramel">
                  {currency} {subtotal.toLocaleString()}
                </dd>
              </div>
            </dl>

            <div className="flex items-start gap-2 rounded-lg border border-subtle/70 bg-obsidian/55 p-3 text-[11px] leading-relaxed text-latte/85">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-caramel" aria-hidden="true" />
              <span>
                Your cart is synced with your customer account in MongoDB. Checkout will be added in the next phase.
              </span>
            </div>

            <Link
              href="/menu"
              onClick={closeCart}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-caramel/50 bg-obsidian/50 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-caramel hover:bg-caramel hover:text-obsidian transition-colors"
            >
              <span>Continue Exploring Menu</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : null}

        {/* Clear Cart Confirmation Overlay */}
        {confirmClearOpen ? (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/75 p-5 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-subtle bg-espresso p-6 shadow-2xl">
              <h3 className="font-serif text-lg font-medium text-cream">
                Clear your shopping cart?
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-latte/85">
                This will remove all items from your cart. You can always add them again from the menu.
              </p>
              <div className="mt-5 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmClearOpen(false)}
                  className="rounded-lg border border-subtle px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-latte hover:text-cream transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setConfirmClearOpen(false);
                  }}
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
