"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AlertCircle, Coffee, Plus, RefreshCw, RotateCcw } from "lucide-react";
import { ProductTable } from "@/components/admin/products/ProductTable";
import { ConfirmationDialog } from "@/components/admin/ui/ConfirmationDialog";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import {
  FilterDropdown,
  type FilterOption,
} from "@/components/admin/ui/FilterDropdown";
import { SearchInput } from "@/components/admin/ui/SearchInput";
import { apiRequest } from "@/lib/api-client";
import { useMenu } from "@/providers/MenuProvider";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

type AvailabilityFilter = "all" | "available" | "unavailable";
type SortOption = "recent" | "name-asc" | "price-asc" | "price-desc";

interface ProductsApiPayload {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const PAGE_SIZE = 8;

const availabilityOptions: FilterOption[] = [
  { label: "All statuses", value: "all" },
  { label: "Available", value: "available" },
  { label: "Unavailable", value: "unavailable" },
];

const sortOptions: FilterOption[] = [
  { label: "Recently added", value: "recent" },
  { label: "Name A–Z", value: "name-asc" },
  { label: "Price low to high", value: "price-asc" },
  { label: "Price high to low", value: "price-desc" },
];

export default function AdminProductsPage() {
  const { showNotification } = useMenu();

  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [categories, setCategories] = useState<Category[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] =
    useState<AvailabilityFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("recent");
  const [currentPage, setCurrentPage] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [reloadTick, setReloadTick] = useState(0);

  const triggerReload = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    apiRequest<Category[]>("/api/admin/categories")
      .then((data) => {
        if (!cancelled) {
          setCategories(data);
        }
      })
      .catch(() => {
        // Categories error handled cleanly alongside products load
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      page: String(currentPage),
      limit: String(PAGE_SIZE),
      sort: sortBy,
      availability: availabilityFilter,
    });

    if (categoryFilter !== "all") {
      params.set("category", categoryFilter);
    }
    if (searchQuery.trim()) {
      params.set("search", searchQuery.trim());
    }

    apiRequest<ProductsApiPayload>(
      `/api/admin/products?${params.toString()}`
    )
      .then((data) => {
        if (cancelled) return;
        setProducts(data.items);
        setTotalProducts(data.total);
        setTotalPages(data.totalPages);
        setError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : "Failed to load products."
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [currentPage, sortBy, availabilityFilter, categoryFilter, searchQuery, reloadTick]);

  const categoryOptions: FilterOption[] = useMemo(
    () => [
      { label: "All categories", value: "all" },
      ...categories.map((cat) => ({ label: cat.name, value: cat.id })),
    ],
    [categories]
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    categoryFilter !== "all" ||
    availabilityFilter !== "all" ||
    sortBy !== "recent";

  const handleClearFilters = () => {
    setSearchQuery("");
    setCategoryFilter("all");
    setAvailabilityFilter("all");
    setSortBy("recent");
    setCurrentPage(1);
  };

  const handleToggleAvailability = async (product: Product) => {
    try {
      const updated = await apiRequest<Product>(
        `/api/admin/products/${product.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ isAvailable: !product.isAvailable }),
        }
      );
      setProducts((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showNotification(
        updated.isAvailable
          ? "Product marked available"
          : "Product marked unavailable",
        {
          message: updated.isAvailable
            ? `"${updated.name}" is now visible on the public coffee menu.`
            : `"${updated.name}" is now hidden from the public menu.`,
          tone: updated.isAvailable ? "success" : "warning",
        }
      );
    } catch (err) {
      showNotification("Could not update availability", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "error",
      });
    }
  };

  const handleToggleFeatured = async (product: Product) => {
    try {
      const updated = await apiRequest<Product>(
        `/api/admin/products/${product.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ featured: !product.featured }),
        }
      );
      setProducts((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
      showNotification(
        updated.featured
          ? "Added to Signature Collection"
          : "Removed from featured",
        {
          message: updated.featured
            ? `"${updated.name}" will appear on the homepage when available.`
            : `"${updated.name}" is no longer featured on the homepage.`,
          tone: "info",
        }
      );
    } catch (err) {
      showNotification("Could not update featured status", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "error",
      });
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete || isDeleting) return;
    setIsDeleting(true);

    try {
      const deletedName = productToDelete.name;
      await apiRequest<{ id: string }>(
        `/api/admin/products/${productToDelete.id}`,
        { method: "DELETE" }
      );
      setProductToDelete(null);
      showNotification("Product deleted", {
        message: `"${deletedName}" has been removed from MongoDB and the public menu.`,
        tone: "success",
      });
      triggerReload();
    } catch (err) {
      showNotification("Could not delete product", {
        message: err instanceof Error ? err.message : "Unexpected error.",
        tone: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#291C14] sm:text-3xl">
            Products
          </h1>
          <p className="mt-1 text-sm text-[#8B796B]">
            Manage the coffee products displayed on your website.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>+ Add Product</span>
        </Link>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-center">
          <div className="sm:col-span-2 lg:col-span-4">
            <SearchInput
              id="admin-products-search"
              label="Search products"
              value={searchQuery}
              onChange={(val) => {
                setSearchQuery(val);
                setCurrentPage(1);
              }}
              placeholder="Search by product name or description..."
            />
          </div>

          <div className="lg:col-span-3">
            <FilterDropdown
              id="admin-category-filter"
              label="Filter by category"
              value={categoryFilter}
              options={categoryOptions}
              onChange={(val) => {
                setCategoryFilter(val);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="lg:col-span-2">
            <FilterDropdown
              id="admin-availability-filter"
              label="Filter by availability"
              value={availabilityFilter}
              options={availabilityOptions}
              onChange={(val) => {
                setAvailabilityFilter(val as AvailabilityFilter);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="lg:col-span-2">
            <FilterDropdown
              id="admin-sort-select"
              label="Sort products"
              value={sortBy}
              options={sortOptions}
              onChange={(val) => {
                setSortBy(val as SortOption);
                setCurrentPage(1);
              }}
            />
          </div>

          <div className="lg:col-span-1 flex justify-end">
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              title="Clear all filters"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3 py-2 text-xs font-medium text-[#291C14] hover:bg-white disabled:opacity-45 disabled:pointer-events-none transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="lg:hidden xl:inline">Clear</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#8B796B]">
        <span>
          Showing {products.length} of {totalProducts}{" "}
          {totalProducts === 1 ? "product" : "products"}
        </span>
        {hasActiveFilters ? (
          <button
            type="button"
            onClick={handleClearFilters}
            className="text-[#8B5E3C] hover:underline cursor-pointer"
          >
            Clear active filters
          </button>
        ) : null}
      </div>

      {/* Error / Loading / Table / Empty */}
      {error ? (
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
                Could not load products
              </p>
              <p className="mt-0.5 text-xs text-[#8B796B]">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={triggerReload}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3.5 py-2 text-xs font-medium text-[#291C14] hover:bg-white cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retry</span>
          </button>
        </div>
      ) : isLoading ? (
        <div className="space-y-3 rounded-xl border border-[#E5DDD3] bg-white p-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse rounded-lg bg-[#F8F6F2]"
            />
          ))}
        </div>
      ) : products.length > 0 ? (
        <>
          <ProductTable
            products={products}
            onToggleAvailability={handleToggleAvailability}
            onToggleFeatured={handleToggleFeatured}
            onDeleteRequest={(product) => setProductToDelete(product)}
          />

          {totalPages > 1 ? (
            <nav
              aria-label="Products pagination"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5DDD3] bg-white px-4 py-3"
            >
              <p className="text-xs text-[#8B796B]">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:bg-[#F8F6F2] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
                >
                  Previous
                </button>
                {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                  (page) => (
                    <button
                      key={page}
                      type="button"
                      aria-current={page === currentPage ? "page" : undefined}
                      onClick={() => setCurrentPage(page)}
                      className={`h-8 w-8 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        page === currentPage
                          ? "bg-[#8B5E3C] text-white"
                          : "border border-[#E5DDD3] bg-white text-[#291C14] hover:bg-[#F8F6F2]"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  className="rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:bg-[#F8F6F2] disabled:opacity-45 disabled:pointer-events-none cursor-pointer"
                >
                  Next
                </button>
              </div>
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          icon={Coffee}
          title={
            hasActiveFilters
              ? "No products match your filters"
              : "Your menu catalog is empty"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query, category selection, or availability filter."
              : "Add your first product or run npm run seed to import the initial coffee catalog."
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD3] bg-white px-4 py-2 text-sm font-medium text-[#291C14] hover:bg-[#F8F6F2] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Clear Filters</span>
              </button>
            ) : (
              <Link
                href="/admin/products/new"
                className="inline-flex items-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#724b2f]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>+ Add Product</span>
              </Link>
            )
          }
        />
      )}

      <ConfirmationDialog
        open={Boolean(productToDelete)}
        title="Delete this product?"
        description="This product will be removed from your coffee shop menu."
        confirmLabel={isDeleting ? "Deleting..." : "Delete Product"}
        cancelLabel="Cancel"
        tone="destructive"
        onCancel={() => {
          if (!isDeleting) setProductToDelete(null);
        }}
        onConfirm={() => void handleConfirmDelete()}
      />
    </div>
  );
}
