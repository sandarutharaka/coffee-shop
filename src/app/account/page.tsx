import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Calendar,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  ShoppingBag,
  User,
  UserRound,
} from "lucide-react";
import { requireCustomerPage } from "@/lib/auth-guards";

async function AccountOverviewContent() {
  const customer = await requireCustomerPage();
  const joinedDate = customer.createdAt
    ? new Date(customer.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-subtle/80 bg-espresso/90 p-6 sm:p-8 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-caramel/50 bg-roast/60 flex items-center justify-center">
            {customer.profilePicture ? (
              <Image
                src={customer.profilePicture}
                alt={customer.name}
                fill
                sizes="80px"
                className="object-cover"
              />
            ) : (
              <User className="h-9 w-9 text-caramel" aria-hidden="true" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-serif text-2xl sm:text-3xl font-medium text-cream">
                {customer.name}
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-2.5 py-0.5 text-xs font-semibold capitalize text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                {customer.role}
              </span>
            </div>
            <p className="mt-1 text-sm text-latte/85">{customer.email}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-subtle/60 pt-6 sm:grid-cols-2">
          <div className="rounded-xl border border-subtle/70 bg-obsidian/55 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <Mail className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
              Email Address
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-cream break-all">
              {customer.email}
            </dd>
          </div>

          <div className="rounded-xl border border-subtle/70 bg-obsidian/55 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <Phone className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
              Phone Number
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-cream">
              {customer.phoneNumber ?? "—"}
            </dd>
          </div>

          <div className="rounded-xl border border-subtle/70 bg-obsidian/55 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <MapPin className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
              Address
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-cream">
              {customer.address ?? "—"}
            </dd>
          </div>

          <div className="rounded-xl border border-subtle/70 bg-obsidian/55 p-4">
            <dt className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted">
              <Calendar className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
              Member Since
            </dt>
            <dd className="mt-1.5 text-sm font-medium text-cream">
              {joinedDate}
            </dd>
          </div>
        </dl>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/account/profile"
          className="group rounded-2xl border border-subtle/80 bg-espresso/80 p-5 transition-colors hover:border-caramel/60"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-subtle bg-obsidian/60 text-caramel group-hover:bg-caramel group-hover:text-obsidian transition-colors">
              <UserRound className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-cream">My Profile</h2>
              <p className="text-xs text-muted">
                View your personal details and contact info
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/account/orders"
          className="group rounded-2xl border border-subtle/80 bg-espresso/80 p-5 transition-colors hover:border-caramel/60"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-subtle bg-obsidian/60 text-caramel group-hover:bg-caramel group-hover:text-obsidian transition-colors">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-cream">My Orders</h2>
              <p className="text-xs text-muted">
                Track your coffee orders and history
              </p>
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default function CustomerAccountPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-subtle/60 bg-espresso/60" />
      }
    >
      <AccountOverviewContent />
    </Suspense>
  );
}
