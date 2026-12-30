import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import { User } from "lucide-react";
import { requireCustomerPage } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: "My Profile",
};

async function ProfileContent() {
  const customer = await requireCustomerPage();
  const joinedDate = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <div className="rounded-2xl border border-subtle/80 bg-espresso/90 p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
      <h1 className="font-serif text-2xl sm:text-3xl font-medium text-cream">
        My Profile
      </h1>
      <p className="mt-1 text-sm text-latte/80">
        Your registered Ember &amp; Bean customer information.
      </p>

      <div className="mt-6 flex items-center gap-4 border-b border-subtle/60 pb-6">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-caramel/50 bg-roast/60 flex items-center justify-center">
          {customer.profilePicture ? (
            <Image
              src={customer.profilePicture}
              alt={customer.name}
              fill
              sizes="64px"
              className="object-cover"
            />
          ) : (
            <User className="h-7 w-7 text-caramel" aria-hidden="true" />
          )}
        </div>
        <div>
          <p className="text-base font-semibold text-cream">
            {customer.name}
          </p>
          <p className="text-xs capitalize text-caramel">
            Role: {customer.role}
          </p>
        </div>
      </div>

      <dl className="mt-6 divide-y divide-subtle/50 text-sm">
        <div className="grid gap-1 py-3.5 sm:grid-cols-3">
          <dt className="font-medium text-muted">Full Name</dt>
          <dd className="font-medium text-cream sm:col-span-2">
            {customer.name}
          </dd>
        </div>
        <div className="grid gap-1 py-3.5 sm:grid-cols-3">
          <dt className="font-medium text-muted">Email Address</dt>
          <dd className="font-medium text-cream sm:col-span-2 break-all">
            {customer.email}
          </dd>
        </div>
        <div className="grid gap-1 py-3.5 sm:grid-cols-3">
          <dt className="font-medium text-muted">Phone Number</dt>
          <dd className="font-medium text-cream sm:col-span-2">
            {customer.phoneNumber ?? "—"}
          </dd>
        </div>
        <div className="grid gap-1 py-3.5 sm:grid-cols-3">
          <dt className="font-medium text-muted">Address</dt>
          <dd className="font-medium text-cream sm:col-span-2">
            {customer.address ?? "—"}
          </dd>
        </div>
        <div className="grid gap-1 py-3.5 sm:grid-cols-3">
          <dt className="font-medium text-muted">Account Created</dt>
          <dd className="font-medium text-cream sm:col-span-2">
            {joinedDate}
          </dd>
        </div>
      </dl>
    </div>
  );
}

export default function CustomerProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-subtle/60 bg-espresso/60" />
      }
    >
      <ProfileContent />
    </Suspense>
  );
}
