"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Coffee,
  Edit3,
  ExternalLink,
  FolderPlus,
  Plus,
  RefreshCw,
  Tags,
  UserPlus,
  UsersRound,
  XCircle,
} from "lucide-react";
import { StatCard } from "@/components/admin/dashboard/StatCard";
import { ProductStatusBadge } from "@/components/admin/ui/ProductStatusBadge";
import { ProductImage } from "@/components/ui/ProductImage";
import { apiRequest } from "@/lib/api-client";
import { formatLkr } from "@/lib/format";
import type { CustomerCountSummary } from "@/types/customer";
import type { Product } from "@/types/product";

interface AdminStatsPayload {
  totalProducts: number;
  totalCategories: number;
  availableProducts: number;
  unavailableProducts: number;
  featuredProducts: number;
  recentProducts: Product[];
  productsByCategory: Array<{
    id: string;
    name: string;
    count: number;
    percentage: number;
  }>;
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStatsPayload | null>(null);
  const [customerStats, setCustomerStats] =
    useState<CustomerCountSummary | null>(null);
  const [customerStatsError, setCustomerStatsError] = useState<string | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    setCustomerStatsError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    Promise.allSettled([
      apiRequest<AdminStatsPayload>("/api/admin/stats"),
      apiRequest<CustomerCountSummary>("/api/admin/customers/count"),
    ]).then(([statsResult, customerResult]) => {
      if (cancelled) return;

      if (statsResult.status === "fulfilled") {
        setStats(statsResult.value);
        setError(null);
      } else {
        setError(
          statsResult.reason instanceof Error
            ? statsResult.reason.message
            : "Unable to load dashboard statistics."
        );
      }

      if (customerResult.status === "fulfilled") {
        setCustomerStats(customerResult.value);
        setCustomerStatsError(null);
      } else {
        setCustomerStatsError(
          customerResult.reason instanceof Error
            ? customerResult.reason.message
            : "Unable to load customer statistics."
        );
      }

      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [reloadTick]);

  return (
    <div className="space-y-8">
      {/* Page Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#291C14] sm:text-3xl">
            Welcome back, Admin.
          </h1>
          <p className="mt-1 text-sm text-[#8B796B]">
            Here is an overview of your coffee shop menu.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors shadow-xs"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add New Product</span>
        </Link>
      </div>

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
                Could not load dashboard metrics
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
      ) : null}

      {/* 4 Statistic Cards */}
      <section aria-label="Menu statistics">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-xl border border-[#E5DDD3] bg-white"
              />
            ))}
          </div>
        ) : stats ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Products"
              value={stats.totalProducts}
              subtitle="All items in MongoDB"
              icon={Coffee}
              tone="default"
            />
            <StatCard
              title="Total Categories"
              value={stats.totalCategories}
              subtitle="Active menu collections"
              icon={Tags}
              tone="accent"
            />
            <StatCard
              title="Available Products"
              value={stats.availableProducts}
              subtitle="Visible on the public menu"
              icon={CheckCircle2}
              tone="success"
            />
            <StatCard
              title="Unavailable Products"
              value={stats.unavailableProducts}
              subtitle="Hidden from public website"
              icon={XCircle}
              tone="warning"
            />
          </div>
        ) : null}
      </section>

      {/* Customer Statistics */}
      <section aria-label="Customer statistics" className="space-y-3">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#8B796B]">
            Customer Overview
          </h2>
          <Link
            href="/admin/customers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B5E3C] hover:underline"
          >
            <span>View All Customers</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {customerStatsError ? (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-xl border border-[#DC2626]/35 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626]"
                aria-hidden="true"
              />
              <p className="text-xs text-[#291C14]">{customerStatsError}</p>
            </div>
            <button
              type="button"
              onClick={handleRetry}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3 py-1.5 text-xs font-medium text-[#291C14] hover:bg-white cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-xl border border-[#E5DDD3] bg-white"
              />
            ))}
          </div>
        ) : customerStats ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              title="Total Customers"
              value={customerStats.totalCustomers}
              subtitle="Registered customers"
              icon={UsersRound}
              tone="default"
            />
            <StatCard
              title="New Customers Today"
              value={customerStats.newCustomersToday}
              subtitle="Joined since midnight"
              icon={UserPlus}
              tone="success"
            />
            <StatCard
              title="New Customers This Month"
              value={customerStats.newCustomersThisMonth}
              subtitle="Joined this calendar month"
              icon={CalendarCheck}
              tone="accent"
            />
          </div>
        ) : null}
      </section>

      {/* Quick Actions + Products by Category Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section
          aria-labelledby="quick-actions-heading"
          className="lg:col-span-5 rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs"
        >
          <h2
            id="quick-actions-heading"
            className="text-base font-semibold text-[#291C14]"
          >
            Quick Actions
          </h2>
          <p className="mt-1 text-xs text-[#8B796B]">
            Jump directly to common menu management tasks.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <Link
              href="/admin/products/new"
              className="group flex items-center justify-between rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5 hover:border-[#8B5E3C] hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#8B5E3C] text-white">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#291C14]">
                    Add New Product
                  </p>
                  <p className="text-xs text-[#8B796B]">
                    Create a new coffee, tea, or pastry item
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#8B796B] group-hover:text-[#8B5E3C] transition-colors"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/admin/products"
              className="group flex items-center justify-between rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5 hover:border-[#8B5E3C] hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-[#E5DDD3] text-[#8B5E3C]">
                  <Coffee className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#291C14]">
                    Manage Products
                  </p>
                  <p className="text-xs text-[#8B796B]">
                    Edit prices, availability, and featured items
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#8B796B] group-hover:text-[#8B5E3C] transition-colors"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/admin/categories"
              className="group flex items-center justify-between rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5 hover:border-[#8B5E3C] hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-[#E5DDD3] text-[#8B5E3C]">
                  <FolderPlus className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#291C14]">
                    Manage Categories
                  </p>
                  <p className="text-xs text-[#8B796B]">
                    Organize collections and menu filters
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#8B796B] group-hover:text-[#8B5E3C] transition-colors"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="/menu"
              className="group flex items-center justify-between rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] p-3.5 hover:border-[#8B5E3C] hover:bg-white transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white border border-[#E5DDD3] text-[#8B5E3C]">
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#291C14]">
                    View Website
                  </p>
                  <p className="text-xs text-[#8B796B]">
                    Preview live menu changes on the storefront
                  </p>
                </div>
              </div>
              <ArrowRight
                className="h-4 w-4 text-[#8B796B] group-hover:text-[#8B5E3C] transition-colors"
                aria-hidden="true"
              />
            </Link>
          </div>
        </section>

        {/* Products by Category Bar Chart */}
        <section
          aria-labelledby="category-distribution-heading"
          className="lg:col-span-7 rounded-xl border border-[#E5DDD3] bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2
                  id="category-distribution-heading"
                  className="text-base font-semibold text-[#291C14]"
                >
                  Products by Category
                </h2>
                <p className="mt-1 text-xs text-[#8B796B]">
                  Live distribution across your{" "}
                  {stats?.totalCategories ?? 0} menu collections.
                </p>
              </div>
              <Link
                href="/admin/categories"
                className="text-xs font-semibold text-[#8B5E3C] hover:underline"
              >
                Manage categories
              </Link>
            </div>

            {isLoading ? (
              <div className="mt-6 space-y-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-8 animate-pulse rounded bg-[#F8F6F2]"
                  />
                ))}
              </div>
            ) : stats && stats.productsByCategory.length > 0 ? (
              <div className="mt-6 space-y-4">
                {stats.productsByCategory.map((item) => (
                  <div key={item.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#291C14]">
                        {item.name}
                      </span>
                      <span className="text-xs font-medium text-[#8B796B]">
                        {item.count} {item.count === 1 ? "item" : "items"} (
                        {item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F8F6F2] border border-[#E5DDD3]/60">
                      <div
                        className="h-full rounded-full bg-[#8B5E3C] transition-all duration-300"
                        style={{ width: `${item.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-6 text-sm text-[#8B796B]">
                No categories found yet. Run <code>npm run seed</code> or add a category.
              </p>
            )}
          </div>

          <p className="mt-6 border-t border-[#E5DDD3] pt-4 text-xs text-[#8B796B]">
            Statistics are queried directly from MongoDB Atlas.
          </p>
        </section>
      </div>

      {/* Recent Products */}
      <section
        aria-labelledby="recent-products-heading"
        className="rounded-xl border border-[#E5DDD3] bg-white shadow-xs overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DDD3] px-5 py-4 sm:px-6">
          <div>
            <h2
              id="recent-products-heading"
              className="text-base font-semibold text-[#291C14]"
            >
              Recent Products
            </h2>
            <p className="mt-0.5 text-xs text-[#8B796B]">
              Most recently added items in your coffee shop menu.
            </p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8B5E3C] hover:underline"
          >
            <span>View All Products</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-12 animate-pulse rounded-lg bg-[#F8F6F2]"
              />
            ))}
          </div>
        ) : stats && stats.recentProducts.length > 0 ? (
          <div className="divide-y divide-[#E5DDD3]">
            {stats.recentProducts.map((product) => (
              <div
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 sm:px-6 hover:bg-[#F8F6F2]/60 transition-colors"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-[#E5DDD3] bg-[#F8F6F2]">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      sizes="44px"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#291C14]">
                      {product.name}
                    </p>
                    <p className="text-xs text-[#8B796B]">{product.category}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 sm:gap-6">
                  <span className="text-sm font-medium text-[#291C14]">
                    {formatLkr(product.price)}
                  </span>
                  <ProductStatusBadge isAvailable={product.isAvailable} />
                  <Link
                    href={`/admin/products/${product.id}/edit`}
                    aria-label={`Edit ${product.name}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-6 py-10 text-center text-sm text-[#8B796B]">
            No products in MongoDB yet. Add a product or run{" "}
            <code>npm run seed</code> to import initial menu items.
          </div>
        )}
      </section>
    </div>
  );
}
