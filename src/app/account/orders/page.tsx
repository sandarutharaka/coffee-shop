import type { Metadata } from "next";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";

export const metadata: Metadata = {
  title: "My Orders",
};

export default function CustomerOrdersPage() {
  return (
    <div className="rounded-2xl border border-subtle/80 bg-espresso/90 p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
      <h1 className="font-serif text-2xl sm:text-3xl font-medium text-cream">
        My Orders
      </h1>
      <p className="mt-1 text-sm text-latte/80">
        Your recent coffee orders and status updates will appear here.
      </p>

      <div className="mt-8 flex flex-col items-center justify-center rounded-xl border border-dashed border-subtle/80 bg-obsidian/50 px-6 py-12 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full border border-caramel/40 bg-roast/60 text-caramel">
          <ShoppingBag className="h-5 w-5" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-sm font-semibold text-cream">
          No orders yet
        </h2>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted">
          Once online ordering is enabled, your completed and active orders will be listed in this section.
        </p>
        <Link
          href="/menu"
          className="mt-5 inline-flex items-center justify-center rounded-lg bg-caramel px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-obsidian hover:bg-caramel/90 transition-colors"
        >
          Browse Menu
        </Link>
      </div>
    </div>
  );
}
