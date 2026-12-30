"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  LogOut,
  Menu,
  Settings,
  UserRound,
} from "lucide-react";
import type { AuthenticatedUser } from "@/lib/auth-guards";
import { useMenu } from "@/providers/MenuProvider";

interface AdminHeaderProps {
  adminUser: AuthenticatedUser;
  onOpenMobileMenu: () => void;
}

interface BreadcrumbItem {
  label: string;
  href?: string;
}

function getBreadcrumbs(pathname: string): BreadcrumbItem[] {
  if (pathname === "/admin") {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Overview" },
    ];
  }
  if (pathname === "/admin/products") {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Products" },
    ];
  }
  if (pathname === "/admin/products/new") {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Products", href: "/admin/products" },
      { label: "Add New Product" },
    ];
  }
  if (pathname.startsWith("/admin/products/") && pathname.endsWith("/edit")) {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Products", href: "/admin/products" },
      { label: "Edit Product" },
    ];
  }
  if (pathname === "/admin/categories") {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Categories" },
    ];
  }
  if (pathname === "/admin/customers") {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Customers" },
    ];
  }
  if (pathname === "/admin/settings") {
    return [
      { label: "Admin", href: "/admin" },
      { label: "Settings" },
    ];
  }

  return [{ label: "Admin", href: "/admin" }];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`.toUpperCase();
}

export function AdminHeader({ adminUser, onOpenMobileMenu }: AdminHeaderProps) {
  const pathname = usePathname();
  const { showNotification } = useMenu();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const breadcrumbs = getBreadcrumbs(pathname);

  useLayoutEffect(() => {
    return () => setDropdownOpen(false);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const handleProfileClick = () => {
    setDropdownOpen(false);
    showNotification("Signed-in Admin", {
      message: `${adminUser.name} (${adminUser.email}) — Role: ${adminUser.role}`,
      tone: "info",
    });
  };

  const handleSignOut = async () => {
    setDropdownOpen(false);
    await signOut({ callbackUrl: "/sign-in" });
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-[#E5DDD3] bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open admin navigation"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] text-[#291C14] hover:bg-[#E5DDD3]/50 lg:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            return (
              <Fragment key={`${crumb.label}-${index}`}>
                {index > 0 ? (
                  <ChevronRight
                    className="h-3.5 w-3.5 shrink-0 text-[#8B796B]"
                    aria-hidden="true"
                  />
                ) : null}
                {crumb.href && !isLast ? (
                  <Link
                    href={crumb.href}
                    className="truncate font-medium text-[#8B796B] hover:text-[#291C14] transition-colors"
                  >
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="truncate font-semibold text-[#291C14]">
                    {crumb.label}
                  </span>
                )}
              </Fragment>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DDD3] bg-[#F8F6F2] px-3 py-1.5 text-xs font-medium text-[#291C14] hover:border-[#8B5E3C]/50 hover:bg-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#8B5E3C]" aria-hidden="true" />
          <span className="hidden sm:inline">View Website</span>
          <span className="sm:hidden">Site</span>
        </Link>

        <div ref={dropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((open) => !open)}
            aria-expanded={dropdownOpen}
            aria-haspopup="menu"
            className="flex items-center gap-2.5 rounded-lg border border-[#E5DDD3] bg-white px-2.5 py-1.5 text-left hover:bg-[#F8F6F2] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
          >
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full bg-[#21150F] text-xs font-semibold text-[#C28B52]"
              aria-hidden="true"
            >
              {getInitials(adminUser.name)}
            </span>
            <div className="hidden md:block leading-tight">
              <p className="text-xs font-semibold text-[#291C14]">
                {adminUser.name}
              </p>
              <p className="text-[11px] capitalize text-[#8B796B]">
                {adminUser.role}
              </p>
            </div>
            <ChevronDown
              className="h-3.5 w-3.5 text-[#8B796B]"
              aria-hidden="true"
            />
          </button>

          {dropdownOpen ? (
            <div
              role="menu"
              aria-label="Admin profile options"
              className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E5DDD3] bg-white p-1.5 shadow-lg"
            >
              <div className="border-b border-[#E5DDD3] px-3 py-2.5">
                <p className="text-xs font-semibold text-[#291C14]">
                  {adminUser.name}
                </p>
                <p className="truncate text-xs text-[#8B796B]">
                  {adminUser.email}
                </p>
                <span className="mt-1.5 inline-block rounded bg-[#387747]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#387747]">
                  {adminUser.role}
                </span>
              </div>

              <div className="py-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleProfileClick}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#291C14] hover:bg-[#F8F6F2] transition-colors cursor-pointer"
                >
                  <UserRound className="h-4 w-4 text-[#8B796B]" aria-hidden="true" />
                  <span>Profile</span>
                </button>
                <Link
                  href="/admin/settings"
                  role="menuitem"
                  onClick={() => setDropdownOpen(false)}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#291C14] hover:bg-[#F8F6F2] transition-colors"
                >
                  <Settings className="h-4 w-4 text-[#8B796B]" aria-hidden="true" />
                  <span>Settings</span>
                </Link>
              </div>

              <div className="border-t border-[#E5DDD3] pt-1">
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#DC2626] hover:bg-[#DC2626]/5 transition-colors cursor-pointer"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
