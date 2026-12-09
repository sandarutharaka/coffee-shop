"use client";

import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { PRODUCT_CATEGORIES } from "@/data/products";
import { ProductCard } from "@/components/ui/ProductCard";
import { Button } from "@/components/ui/Button";
import type { Product, ProductCategory } from "@/types/product";

interface MenuCatalogProps {
  initialProducts: Product[];
}

export function MenuCatalog({ initialProducts }: MenuCatalogProps) {
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | ProductCategory
  >("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return initialProducts.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const matchesSearch =
        query === "" ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [initialProducts, selectedCategory, searchQuery]);

  const handleResetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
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
          {PRODUCT_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] border transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel ${
                  isActive
                    ? "bg-caramel text-obsidian border-caramel"
                    : "bg-espresso/60 text-latte border-subtle/80 hover:border-caramel/60 hover:text-cream"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Search Field */}
        <div className="relative w-full lg:w-72">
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
            className="w-full bg-espresso/80 border border-subtle/90 py-2.5 pl-10 pr-9 text-sm text-cream placeholder:text-muted focus:border-caramel focus:outline-none focus:ring-1 focus:ring-caramel transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-cream transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-8 mb-8 flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted">
        <span>
          Showing {filteredProducts.length}{" "}
          {filteredProducts.length === 1 ? "selection" : "selections"}
          {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}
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
            NO MATCHES FOUND
          </p>
          <h2 className="mt-3 font-serif text-2xl sm:text-3xl font-medium text-cream">
            No items match your current filter.
          </h2>
          <p className="mt-3 mx-auto max-w-md text-sm text-muted">
            Try clearing your search or choosing another category to explore the
            full Ember &amp; Bean collection.
          </p>
          <div className="mt-8">
            <Button onClick={handleResetFilters} variant="secondary" size="md">
              Reset Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
