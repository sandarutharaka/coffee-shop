"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, RefreshCw, Tags } from "lucide-react";
import { ProductForm } from "@/components/admin/products/ProductForm";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { apiRequest } from "@/lib/api-client";
import type { Category } from "@/types/category";

export default function AddProductPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    apiRequest<Category[]>("/api/admin/categories")
      .then((data) => {
        if (cancelled) return;
        setCategories(data);
        setError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load categories."
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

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
          Add New Product
        </h1>
        <p className="mt-1 text-sm text-[#8B796B]">
          Create a new item for your coffee shop menu.
        </p>
      </div>

      {isLoading ? (
        <div className="h-96 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
      ) : error ? (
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
                Could not load categories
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
      ) : categories.length === 0 ? (
        <EmptyState
          icon={Tags}
          title="No categories available"
          description="Create at least one menu category before adding products."
          action={
            <Link
              href="/admin/categories"
              className="inline-flex items-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#724b2f]"
            >
              Manage Categories
            </Link>
          }
        />
      ) : (
        <ProductForm mode="create" categories={categories} />
      )}
    </div>
  );
}
