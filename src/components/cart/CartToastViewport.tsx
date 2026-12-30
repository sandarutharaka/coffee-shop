"use client";

import { AlertCircle, CheckCircle2, Info, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/providers/CartProvider";

export function CartToastViewport() {
  const { toasts, dismissToast, openCart } = useCart();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Cart notifications"
      className="fixed bottom-5 right-5 z-50 flex w-[calc(100vw-2.5rem)] max-w-sm flex-col gap-2.5 pointer-events-none"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "success"
            ? CheckCircle2
            : toast.tone === "warning" || toast.tone === "error"
            ? AlertCircle
            : Info;

        return (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto flex items-start gap-3 rounded-xl border border-caramel/40 bg-espresso/95 p-4 text-cream shadow-[0_20px_50px_-15px_rgba(0,0,0,0.9)] backdrop-blur-md"
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                toast.tone === "success"
                  ? "text-caramel"
                  : toast.tone === "warning"
                  ? "text-amber-400"
                  : "text-latte"
              }`}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-cream">
                {toast.title}
              </p>
              {toast.message ? (
                <p className="mt-0.5 text-[11px] text-latte/85">{toast.message}</p>
              ) : null}
              {toast.showViewCart ? (
                <button
                  type="button"
                  onClick={() => {
                    dismissToast(toast.id);
                    openCart();
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-caramel hover:underline cursor-pointer"
                >
                  <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                  <span>View Cart</span>
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-muted hover:text-cream transition-colors cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
