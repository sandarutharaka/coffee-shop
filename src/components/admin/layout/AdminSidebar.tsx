"use client";

import { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ChevronLeft,
  ChevronRight,
  Coffee,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Settings,
  Tags,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth-guards";
import { useMenu } from "@/providers/MenuProvider";

interface AdminSidebarProps {
  adminUser: AuthenticatedUser;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const navItems = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    matchExact: true,
  },
  {
    label: "Products",
    href: "/admin/products",
    icon: Coffee,
    matchExact: false,
  },
  {
    label: "Categories",
    href: "/admin/categories",
    icon: Tags,
    matchExact: false,
  },
  {
    label: "Customers",
    href: "/admin/customers",
    icon: UsersRound,
    matchExact: false,
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: Settings,
    matchExact: false,
  },
] as const;

export function AdminSidebar({
  adminUser,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { businessSettings } = useMenu();

  useEffect(() => {
    if (!isMobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseMobile();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen, onCloseMobile]);

  const handleSignOut = async () => {
    onCloseMobile();
    await signOut({ callbackUrl: "/sign-in" });
  };

  const renderSidebarContent = (mobileView: boolean) => {
    const collapsed = !mobileView && isCollapsed;

    return (
      <div className="flex h-full flex-col bg-[#21150F] text-[#F5EBE0]">
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-white/10 px-4 ${
            collapsed ? "justify-center" : "justify-between"
          }`}
        >
          <Link
            href="/admin"
            onClick={mobileView ? onCloseMobile : undefined}
            className="flex items-center gap-3 overflow-hidden rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28B52]"
          >
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#C28B52]/50 bg-[#2E1E16]"
              aria-hidden="true"
            >
              <svg
                viewBox="0 0 32 32"
                className="h-5 w-5 text-[#C28B52]"
                fill="none"
              >
                <ellipse
                  cx="16"
                  cy="16"
                  rx="7"
                  ry="10"
                  transform="rotate(-20 16 16)"
                  stroke="currentColor"
                  strokeWidth="1.75"
                />
                <path
                  d="M13 8.5C14 14 18 18 19 23.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="truncate font-serif text-base font-medium tracking-wide text-[#F5EBE0]">
                  {businessSettings.shopName}
                </p>
                <p className="truncate text-[11px] font-medium tracking-wider text-[#C28B52]">
                  Management Portal
                </p>
              </div>
            ) : null}
          </Link>

          {mobileView ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation drawer"
              className="rounded-lg p-1.5 text-[#D4B89C] hover:bg-white/10 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28B52]"
            >
              <X className="h-5 w-5" />
            </button>
          ) : null}
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Admin navigation"
          className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5"
        >
          {!collapsed ? (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-[#A18B79]">
              Menu &amp; Operations
            </p>
          ) : null}

          {navItems.map((item) => {
            const isActive = item.matchExact
              ? pathname === item.href
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={mobileView ? onCloseMobile : undefined}
                aria-current={isActive ? "page" : undefined}
                title={collapsed ? item.label : undefined}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28B52] ${
                  isActive
                    ? "bg-[#8B5E3C] text-white shadow-xs"
                    : "text-[#D4B89C] hover:bg-white/10 hover:text-white"
                } ${collapsed ? "justify-center" : ""}`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 ${
                    isActive
                      ? "text-white"
                      : "text-[#C28B52] group-hover:text-white"
                  }`}
                  aria-hidden="true"
                />
                {!collapsed ? <span>{item.label}</span> : null}
              </Link>
            );
          })}

          <div className="pt-4">
            <div className="border-t border-white/10 pt-4">
              {!collapsed ? (
                <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#A18B79]">
                  Storefront
                </p>
              ) : null}
              <Link
                href="/"
                onClick={mobileView ? onCloseMobile : undefined}
                title={collapsed ? "View Website" : undefined}
                className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-[#D4B89C] hover:bg-white/10 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28B52] ${
                  collapsed ? "justify-center" : ""
                }`}
              >
                <ExternalLink
                  className="h-4 w-4 shrink-0 text-[#C28B52] group-hover:text-white"
                  aria-hidden="true"
                />
                {!collapsed ? <span>View Website</span> : null}
              </Link>
            </div>
          </div>
        </nav>

        {/* Footer: Authenticated Admin Profile + Sign Out + Collapse Toggle */}
        <div className="border-t border-white/10 p-3 space-y-2">
          <div
            className={`flex items-center gap-3 rounded-lg bg-[#2A1B14] px-3 py-2.5 ${
              collapsed ? "justify-center px-2" : ""
            }`}
          >
            <span
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8B5E3C] text-white"
              aria-hidden="true"
            >
              <UserRound className="h-4 w-4" />
            </span>
            {!collapsed ? (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {adminUser.name}
                </p>
                <p className="truncate text-[11px] text-[#C28B52]">
                  {adminUser.email}
                </p>
              </div>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            title={collapsed ? "Sign Out" : undefined}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[#D4B89C] hover:bg-white/10 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28B52] ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <LogOut className="h-4 w-4 shrink-0 text-[#C28B52]" aria-hidden="true" />
            {!collapsed ? <span>Sign Out</span> : null}
          </button>

          {!mobileView ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
              className={`hidden lg:flex w-full items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs font-medium text-[#A18B79] hover:bg-white/5 hover:text-[#F5EBE0] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C28B52] ${
                collapsed ? "justify-center" : "justify-between"
              }`}
            >
              {!collapsed ? <span>Collapse Sidebar</span> : null}
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              ) : (
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          ) : null}
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 border-r border-[#E5DDD3] transition-[width] duration-200 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderSidebarContent(false)}</div>
      </aside>

      {isMobileOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#21150F]/60 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation menu"
            className="relative z-10 flex w-72 max-w-[85vw] flex-col shadow-2xl"
          >
            {renderSidebarContent(true)}
          </div>
        </div>
      ) : null}
    </>
  );
}
