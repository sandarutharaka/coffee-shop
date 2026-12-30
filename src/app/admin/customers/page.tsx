"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  UsersRound,
} from "lucide-react";
import { CustomerAvatar } from "@/components/admin/customers/CustomerAvatar";
import { CustomerDetailsModal } from "@/components/admin/customers/CustomerDetailsModal";
import { EmptyState } from "@/components/admin/ui/EmptyState";
import { FilterDropdown } from "@/components/admin/ui/FilterDropdown";
import { SearchInput } from "@/components/admin/ui/SearchInput";
import { apiRequest } from "@/lib/api-client";
import { useMenu } from "@/providers/MenuProvider";
import type { CustomerListPayload } from "@/types/customer";

const DATE_FILTER_OPTIONS = [
  { label: "All Customers", value: "all" },
  { label: "Today", value: "today" },
  { label: "Last 7 Days", value: "7days" },
  { label: "Last 30 Days", value: "30days" },
];

const SORT_OPTIONS = [
  { label: "Newest Registered", value: "newest" },
  { label: "Oldest Registered", value: "oldest" },
  { label: "Name: A–Z", value: "name-asc" },
  { label: "Name: Z–A", value: "name-desc" },
];

const LIMIT_OPTIONS = [
  { label: "10 per page", value: "10" },
  { label: "20 per page", value: "20" },
  { label: "50 per page", value: "50" },
];

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminCustomersPage() {
  const { showNotification } = useMenu();

  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [data, setData] = useState<CustomerListPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(
    null
  );

  // Debounce search input (300ms) and reset to page 1
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const handleRetry = useCallback(() => {
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit),
      sort,
      dateFilter,
    });
    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }

    queueMicrotask(() => {
      if (cancelled) return;
      setIsLoading(true);
      setError(null);

      apiRequest<CustomerListPayload>(
        `/api/admin/customers?${params.toString()}`
      )
        .then((payload) => {
          if (cancelled) return;
          setData(payload);
          setIsLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          const message =
            err instanceof Error ? err.message : "Unable to load customers.";
          setError(message);
          setIsLoading(false);
          showNotification("Customer Load Failed", {
            message,
            tone: "error",
          });
        });
    });

    return () => {
      cancelled = true;
    };
  }, [page, limit, sort, dateFilter, debouncedSearch, reloadTick, showNotification]);

  const customers = data?.customers ?? [];
  const pagination = data?.pagination ?? {
    currentPage: page,
    totalPages: 1,
    totalCustomers: 0,
    limit,
  };

  const hasActiveFilters = Boolean(debouncedSearch || dateFilter !== "all");

  const handleResetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");
    setDateFilter("all");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight text-[#291C14] sm:text-3xl">
              Customer Management
            </h1>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5DDD3] bg-white px-3 py-1 text-xs font-semibold text-[#8B5E3C]">
              <UsersRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {pagination.totalCustomers}{" "}
                {pagination.totalCustomers === 1 ? "Customer" : "Customers"}
              </span>
            </span>
          </div>
          <p className="mt-1 text-sm text-[#8B796B]">
            Manage and view all customers registered on your coffee shop website.
          </p>
        </div>
      </div>

      {/* Search, Date Filter, Sort & Page Size */}
      <div className="rounded-xl border border-[#E5DDD3] bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <SearchInput
              id="admin-customer-search"
              label="Search customers"
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Search customers by name, email or phone number..."
            />
          </div>

          <div className="md:col-span-3">
            <FilterDropdown
              id="admin-customer-date-filter"
              label="Filter by registration date"
              value={dateFilter}
              options={DATE_FILTER_OPTIONS}
              onChange={(val) => {
                setDateFilter(val);
                setPage(1);
              }}
            />
          </div>

          <div className="md:col-span-2">
            <FilterDropdown
              id="admin-customer-sort"
              label="Sort customers"
              value={sort}
              options={SORT_OPTIONS}
              onChange={(val) => {
                setSort(val);
                setPage(1);
              }}
            />
          </div>

          <div className="md:col-span-2">
            <FilterDropdown
              id="admin-customer-limit"
              label="Customers per page"
              value={String(limit)}
              options={LIMIT_OPTIONS}
              onChange={(val) => {
                setLimit(Number(val));
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      {/* Error Banner */}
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
                Failed to load customer records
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

      {/* Table / Loading / Empty State */}
      {isLoading ? (
        <div className="rounded-xl border border-[#E5DDD3] bg-white p-6 space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-14 animate-pulse rounded-lg bg-[#F8F6F2]"
            />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={
            hasActiveFilters
              ? "No customers match your filters"
              : "No registered customers yet"
          }
          description={
            hasActiveFilters
              ? "Try adjusting your search query or registration date filter."
              : "Registered customer accounts will appear here automatically."
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-4 py-2 text-xs font-semibold text-[#291C14] hover:border-[#8B5E3C] hover:bg-white transition-colors cursor-pointer"
              >
                Reset Filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[#E5DDD3] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#E5DDD3] text-left text-sm">
              <thead className="bg-[#F8F6F2] text-xs font-semibold uppercase tracking-wider text-[#8B796B]">
                <tr>
                  <th scope="col" className="px-5 py-3.5">
                    Profile
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Name
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Email
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Phone
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Address
                  </th>
                  <th scope="col" className="px-5 py-3.5">
                    Registered Date
                  </th>
                  <th scope="col" className="px-5 py-3.5 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DDD3] bg-white">
                {customers.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => setSelectedCustomerId(customer.id)}
                    className="hover:bg-[#F8F6F2]/70 transition-colors cursor-pointer"
                  >
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <CustomerAvatar
                        src={customer.profilePicture}
                        name={customer.name}
                        size="sm"
                      />
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold text-[#291C14]">
                      {customer.name}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#8B796B]">
                      {customer.email}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#291C14]">
                      {customer.phoneNumber || "—"}
                    </td>
                    <td className="max-w-xs truncate px-5 py-3.5 text-[#8B796B]">
                      {customer.address || "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-[#8B796B]">
                      {formatDate(customer.createdAt)}
                    </td>
                    <td
                      className="whitespace-nowrap px-5 py-3.5 text-right"
                      onClick={(event) => event.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCustomerId(customer.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col gap-3 border-t border-[#E5DDD3] bg-[#F8F6F2]/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-[#8B796B]">
              Page{" "}
              <span className="font-semibold text-[#291C14]">
                {pagination.currentPage}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-[#291C14]">
                {pagination.totalPages}
              </span>{" "}
              ({pagination.totalCustomers}{" "}
              {pagination.totalCustomers === 1 ? "customer" : "customers"})
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.currentPage <= 1 || isLoading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={
                  pagination.currentPage >= pagination.totalPages || isLoading
                }
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5DDD3] bg-white px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      <CustomerDetailsModal
        customerId={selectedCustomerId}
        onClose={() => setSelectedCustomerId(null)}
      />
    </div>
  );
}
