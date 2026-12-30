import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft, Coffee } from "lucide-react";
import { ProductDetailsView } from "@/components/menu/ProductDetailsView";
import { connectToDatabase } from "@/lib/db";
import { serializeProduct } from "@/lib/serializers";
import { objectIdSchema } from "@/lib/validations/product";
import { Product } from "@/models/Product";

export const metadata: Metadata = {
  title: "Product Details",
  description: "View coffee and pastry details at Ember & Bean.",
};

function ProductNotFoundState() {
  return (
    <div className="mx-auto max-w-2xl px-5 pt-36 pb-24 text-center sm:px-8">
      <div className="rounded-2xl border border-subtle/80 bg-espresso/75 p-8 sm:p-12 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-caramel/40 bg-roast/70 text-caramel">
          <Coffee className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-caramel">
          404 — Product Not Found
        </p>
        <h1 className="mt-3 font-serif text-3xl sm:text-4xl font-medium text-cream">
          We couldn&apos;t find that menu item.
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-latte/85">
          This item may have been removed or is no longer available on our menu.
        </p>
        <Link
          href="/menu"
          className="mt-7 inline-flex items-center justify-center gap-2 rounded-lg bg-caramel px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-caramel/90 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Return to Menu</span>
        </Link>
      </div>
    </div>
  );
}

async function ProductDetailsLoader({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  const { productId } = await params;
  const parsedId = objectIdSchema.safeParse(productId);
  if (!parsedId.success) {
    return <ProductNotFoundState />;
  }

  await connectToDatabase();
  const doc = await Product.findOne({
    _id: parsedId.data,
    isAvailable: true,
  })
    .populate("categoryId", "name slug")
    .lean();

  if (!doc) {
    return <ProductNotFoundState />;
  }

  const product = serializeProduct(doc);
  return <ProductDetailsView product={product} />;
}

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ productId: string }>;
}) {
  return (
    <section className="min-h-screen bg-obsidian">
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-5 pt-32 pb-20 sm:px-8 lg:px-12">
            <div className="grid gap-10 lg:grid-cols-12">
              <div className="lg:col-span-6 aspect-[4/5] animate-pulse rounded-2xl border border-subtle/60 bg-espresso/60" />
              <div className="lg:col-span-6 h-96 animate-pulse rounded-2xl border border-subtle/60 bg-espresso/60" />
            </div>
          </div>
        }
      >
        <ProductDetailsLoader params={params} />
      </Suspense>
    </section>
  );
}
