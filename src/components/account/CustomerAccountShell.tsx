"use client";

import { Suspense, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  Loader2,
  LogOut,
  ShoppingBag,
  User,
  UserRound,
} from "lucide-react";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { CartToastViewport } from "@/components/cart/CartToastViewport";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import type { AuthenticatedUser } from "@/lib/auth-guards";

interface CustomerAccountShellProps {
  customer: AuthenticatedUser;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/account", label: "My Account", icon: LayoutDashboard, exact: true },
  { href: "/account/profile", label: "My Profile", icon: UserRound, exact: false },
  { href: "/account/orders", label: "My Orders", icon: ShoppingBag, exact: false },
] as const;

export function CustomerAccountShell({
  customer,
  children,
}: CustomerAccountShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      await signOut({ redirect: false });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-obsidian text-cream font-sans selection:bg-caramel/35 selection:text-cream">
      <Suspense fallback={<div className="h-20 bg-obsidian" />}>
        <Navbar />
      </Suspense>

      <main className="flex-1 mx-auto w-full max-w-7xl px-5 pt-28 pb-20 sm:px-8 sm:pt-32 lg:px-12">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Account Sidebar */}
          <aside className="lg:col-span-4 xl:col-span-3">
            <div className="rounded-2xl border border-subtle/80 bg-espresso/90 p-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.85)]">
              <div className="flex items-center gap-3.5 border-b border-subtle/60 pb-4">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-caramel/50 bg-roast/60 flex items-center justify-center">
                  {customer.profilePicture ? (
                    <Image
                      src={customer.profilePicture}
                      alt={customer.name}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <User className="h-6 w-6 text-caramel" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-cream">
                    {customer.name}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {customer.email}
                  </p>
                </div>
              </div>

              <nav aria-label="Customer account navigation" className="mt-4 space-y-1.5">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? pathname === item.href
                    : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? "bg-caramel text-obsidian font-semibold"
                          : "text-latte hover:bg-roast/50 hover:text-cream"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 ${
                          isActive ? "text-obsidian" : "text-caramel"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}

                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-2.5 rounded-lg border border-red-500/25 bg-red-950/20 px-3.5 py-2.5 text-sm font-medium text-red-400 hover:border-red-500/50 hover:bg-red-950/40 transition-colors cursor-pointer disabled:opacity-60"
                >
                  {loggingOut ? (
                    <Loader2 className="h-4 w-4 animate-spin text-red-400" aria-hidden="true" />
                  ) : (
                    <LogOut className="h-4 w-4 text-red-400" aria-hidden="true" />
                  )}
                  <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
                </button>
              </nav>
            </div>
          </aside>

          {/* Main Content */}
          <div className="lg:col-span-8 xl:col-span-9">{children}</div>
        </div>
      </main>

      <Footer />
      <CartDrawer />
      <CartToastViewport />
    </div>
  );
}
