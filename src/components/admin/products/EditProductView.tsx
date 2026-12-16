"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Coffee, RefreshCw } from "lucide-react";
import { ProductForm } from "@/components/admin/products/ProductForm";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { ApiClientError, apiRequest } from "@/lib/api-client";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

export function EditProductView({ productId }: { productId: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setNotFound(false);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      apiRequest<Product>(`/api/admin/products/${productId}`),
      apiRequest<Category[]>("/api/admin/categories"),
    ])
      .then(([productData, categoriesData]) => {
        if (cancelled) return;
        setProduct(productData);
        setCategories(categoriesData);
        setNotFound(false);
        setError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        if (
          err instanceof ApiClientError &&
          (err.status === 404 || err.status === 400)
        ) {
          setNotFound(true);
        } else {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load product details."
          );
        }
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId, reloadTick]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#E5DDD3]/60" />
        <div className="h-96 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B796B] hover:text-[#291C14] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>

        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-[#DC2626]/35 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="mt-0.5 h-5 w-5 shrink-0 text-[#DC2626]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#291C14]">
                Could not load product
              </p>
              <p className="mt-0.5 text-xs text-[#8B796B]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3.5 py-2 text-xs font-medium text-[#291C14] hover:bg-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="space-y-6">
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B796B] hover:text-[#291C14] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>

        <EmptyState
          icon={Coffee}
          title="Product not found"
          description="We could not find a menu item matching that identifier in MongoDB. It may have been deleted."
          action={
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#724b2f]"
            >
              Return to Products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B796B] hover:text-[#291C14] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Products</span>
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#291C14] sm:text-3xl">
          Edit Product
        </h1>
        <p className="mt-1 text-sm text-[#8B796B]">
          Update details, pricing, or availability for{" "}
          <span className="font-medium text-[#291C14]">{product.name}</span>.
        </p>
      </div>

      <ProductForm
        key={product.id}
        mode="edit"
        categories={categories}
        initialProduct={product}
      />
    </div>
  );
}
