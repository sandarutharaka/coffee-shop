"use client";

import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Clock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  X,
} from "lucide-react";
import { CustomerAvatar } from "@/components/admin/customers/CustomerAvatar";
import { apiRequest } from "@/lib/api-client";
import type { AdminCustomer } from "@/types/customer";

interface CustomerDetailsModalProps {
  customerId: string | null;
  onClose: () => void;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function CustomerDetailsModal({
  customerId,
  onClose,
}: CustomerDetailsModalProps) {
  const [customer, setCustomer] = useState<AdminCustomer | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!customerId) return;

    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      setIsLoading(true);
      setError(null);
      setCustomer(null);

      apiRequest<{ customer: AdminCustomer }>(
        `/api/admin/customers/${encodeURIComponent(customerId)}`
      )
        .then((payload) => {
          if (cancelled) return;
          setCustomer(payload.customer);
          setIsLoading(false);
        })
        .catch((err) => {
          if (cancelled) return;
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load customer details."
          );
          setIsLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [customerId]);

  useEffect(() => {
    if (!customerId) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [customerId, onClose]);

  if (!customerId) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="customer-details-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#21150F]/60 p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E5DDD3] bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#E5DDD3] bg-[#F8F6F2] px-6 py-4">
          <div>
            <h2
              id="customer-details-title"
              className="text-lg font-semibold text-[#291C14]"
            >
              Customer Details
            </h2>
            <p className="text-xs text-[#8B796B]">
              Verified customer record from MongoDB Atlas
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close customer details"
            className="rounded-lg p-1.5 text-[#8B796B] hover:bg-[#E5DDD3]/60 hover:text-[#291C14] transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[75vh] overflow-y-auto p-6">
          {isLoading ? (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-20 w-20 animate-pulse rounded-full bg-[#F8F6F2]" />
                <div className="space-y-2 flex-1">
                  <div className="h-5 w-48 animate-pulse rounded bg-[#F8F6F2]" />
                  <div className="h-4 w-64 animate-pulse rounded bg-[#F8F6F2]" />
                </div>
              </div>
              <div className="h-36 animate-pulse rounded-xl bg-[#F8F6F2]" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex flex-col items-center justify-center rounded-xl border border-[#DC2626]/30 bg-[#FEF2F2] p-8 text-center"
            >
              <AlertCircle
                className="h-8 w-8 text-[#DC2626]"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-semibold text-[#291C14]">
                Could not load customer
              </p>
              <p className="mt-1 text-xs text-[#8B796B]">{error}</p>
            </div>
          ) : customer ? (
            <div className="space-y-6">
              {/* Profile Header */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center border-b border-[#E5DDD3] pb-5">
                <CustomerAvatar
                  src={customer.profilePicture}
                  name={customer.name}
                  size="lg"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h3 className="text-xl font-semibold text-[#291C14]">
                      {customer.name}
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#387747]/10 px-2.5 py-0.5 text-xs font-semibold capitalize text-[#387747]">
                      <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      {customer.role}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-[#8B796B]">
                    {customer.email}
                  </p>
                </div>
              </div>

              {/* Customer Information */}
              <section aria-labelledby="cust-info-heading">
                <h4
                  id="cust-info-heading"
                  className="text-xs font-semibold uppercase tracking-wider text-[#8B796B]"
                >
                  Customer Information
                </h4>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5DDD3] bg-[#F8F6F2]/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-[#8B796B]">
                      <Mail className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
                      Email Address
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#291C14] break-all">
                      {customer.email}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#E5DDD3] bg-[#F8F6F2]/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-[#8B796B]">
                      <Phone className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
                      Phone Number
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#291C14]">
                      {customer.phoneNumber || "—"}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#E5DDD3] bg-[#F8F6F2]/60 p-3.5 sm:col-span-2">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-[#8B796B]">
                      <MapPin className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
                      Complete Address
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#291C14]">
                      {customer.address || "—"}
                    </dd>
                  </div>
                </dl>
              </section>

              {/* Account Information */}
              <section aria-labelledby="acct-info-heading">
                <h4
                  id="acct-info-heading"
                  className="text-xs font-semibold uppercase tracking-wider text-[#8B796B]"
                >
                  Account Information
                </h4>
                <dl className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#E5DDD3] bg-[#F8F6F2]/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-[#8B796B]">
                      <Calendar className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
                      Registration Date
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#291C14]">
                      {formatDateTime(customer.createdAt)}
                    </dd>
                  </div>

                  <div className="rounded-xl border border-[#E5DDD3] bg-[#F8F6F2]/60 p-3.5">
                    <dt className="flex items-center gap-1.5 text-xs font-medium text-[#8B796B]">
                      <Clock className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
                      Last Updated
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#291C14]">
                      {formatDateTime(customer.updatedAt)}
                    </dd>
                  </div>
                </dl>
              </section>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-[#E5DDD3] bg-[#F8F6F2] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E5DDD3] bg-white px-4 py-2 text-xs font-semibold text-[#291C14] hover:border-[#8B5E3C] hover:text-[#8B5E3C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Customers</span>
          </button>
        </div>
      </div>
    </div>
  );
}
