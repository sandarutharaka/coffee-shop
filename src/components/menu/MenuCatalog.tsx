"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, ArrowUpDown, RefreshCw, Search, X } from "lucide-react";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/Button";
import { apiRequest } from "@/lib/api-client";
import type { Category } from "@/types/category";
import type { Product } from "@/types/product";

type SortOption = "default" | "price-asc" | "price-desc" | "name-asc";

interface PublicProductsPayload {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function MenuCatalog() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("default");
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

    Promise.all([
      apiRequest<PublicProductsPayload>("/api/products?limit=50"),
      apiRequest<Category[]>("/api/categories"),
    ])
      .then(([productsPayload, categoriesData]) => {
        if (cancelled) return;
        setProducts(productsPayload.items);
        setCategories(categoriesData);
        setError(null);
        setIsLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load our menu right now. Please try again."
        );
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  const activeCategoryId = useMemo(() => {
    if (selectedCategoryId === "All") return "All";
    const stillExists = categories.some((c) => c.id === selectedCategoryId);
    return stillExists ? selectedCategoryId : "All";
  }, [selectedCategoryId, categories]);

  const activeCategoryName = useMemo(() => {
    if (activeCategoryId === "All") return "All";
    return (
      categories.find((c) => c.id === activeCategoryId)?.name ?? "Selected"
    );
  }, [activeCategoryId, categories]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    const matched = products.filter((product) => {
      const matchesCategory =
        activeCategoryId === "All" || product.categoryId === activeCategoryId;
      const matchesSearch =
        query === "" ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sortBy === "price-asc") {
      return [...matched].sort((a, b) => a.price - b.price);
    }
    if (sortBy === "price-desc") {
      return [...matched].sort((a, b) => b.price - a.price);
    }
    if (sortBy === "name-asc") {
      return [...matched].sort((a, b) => a.name.localeCompare(b.name));
    }
    return matched;
  }, [products, activeCategoryId, searchQuery, sortBy]);

  const handleResetFilters = () => {
    setSelectedCategoryId("All");
    setSearchQuery("");
    setSortBy("default");
  };

  return (
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
      {/* Filter & Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-10 border-b border-subtle/70">
        {/* Category Filters */}
        <div
          role="group"
          aria-label="Filter menu by category"
          className="flex flex-wrap items-center gap-2.5"
        >
          <button
            type="button"
            aria-pressed={activeCategoryId === "All"}
            onClick={() => setSelectedCategoryId("All")}
            className={`rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel ${
              activeCategoryId === "All"
                ? "bg-caramel text-obsidian border-caramel"
                : "bg-espresso/60 text-latte border-subtle/80 hover:border-caramel/60 hover:text-cream"
            }`}
          >
            All Products
          </button>

          {categories.map((category) => {
            const isActive = activeCategoryId === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategoryId(category.id)}
                className={`rounded-lg px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel ${
                  isActive
                    ? "bg-caramel text-obsidian border-caramel"
                    : "bg-espresso/60 text-latte border-subtle/80 hover:border-caramel/60 hover:text-cream"
                }`}
              >
                {category.name}
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex w-full flex-col sm:flex-row lg:w-auto items-stretch sm:items-center gap-3">
          <div className="relative w-full sm:w-64 lg:w-72">
            <label htmlFor="menu-search" className="sr-only">
              Search menu items
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
              aria-hidden="true"
            />
            <input
              id="menu-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search coffee, tea, pastries..."
              className="w-full rounded-lg bg-espresso/80 border border-subtle/90 py-2.5 pl-10 pr-9 text-sm text-cream placeholder:text-muted focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-cream transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="relative shrink-0">
            <label htmlFor="menu-sort" className="sr-only">
              Sort products
            </label>
            <ArrowUpDown
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted"
              aria-hidden="true"
            />
            <select
              id="menu-sort"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="w-full sm:w-48 appearance-none rounded-lg bg-espresso/80 border border-subtle/90 py-2.5 pl-9 pr-8 text-xs font-medium text-cream focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors cursor-pointer"
            >
              <option value="default">Sort: Default</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {isLoading ? (
        <div className="mt-12 grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[4/6] animate-pulse border border-subtle/60 bg-espresso/60"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-12 border border-subtle/80 bg-espresso/50 px-6 py-16 text-center"
        >
          <AlertCircle
            className="mx-auto h-7 w-7 text-caramel"
            aria-hidden="true"
          />
          <h2 className="mt-4 font-serif text-2xl font-medium text-cream">
            Unable to load menu offerings
          </h2>
          <p className="mt-2 mx-auto max-w-md text-sm text-muted">{error}</p>
          <div className="mt-6">
            <Button
              onClick={handleRetry}
              variant="secondary"
              size="md"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Try Again</span>
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Results Count */}
          <div className="mt-8 mb-8 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted">
            <span>
              Showing {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "selection" : "selections"}
              {activeCategoryId !== "All" ? ` in ${activeCategoryName}` : ""}
            </span>
          </div>

          {/* Product Grid or Empty State */}
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="border border-subtle/80 bg-espresso/40 px-6 py-20 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel">
                {products.length === 0 ? "MENU UPDATING" : "NO MATCHES FOUND"}
              </p>
              <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-medium text-cream">
                {products.length === 0
                  ? "No menu items are currently available."
                  : "No items match your current filter."}
              </h2>
              <p className="mt-3 mx-auto max-w-md text-sm text-muted">
                {products.length === 0
                  ? "Our roastery offerings are being updated. Please check back shortly."
                  : "Try clearing your search or choosing another category to explore the full Ember & Bean collection."}
              </p>
              {products.length > 0 ? (
                <div className="mt-8">
                  <Button
                    onClick={handleResetFilters}
                    variant="secondary"
                    size="md"
                  >
                    Reset Filters
                  </Button>
                </div>
              ) : null}
            </div>
          )}
        </>
      )}
    </div>
  );
}
