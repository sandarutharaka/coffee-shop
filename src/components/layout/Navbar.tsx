"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";
import { Button } from "@/components/ui/Button";

export function Navbar() {
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const mobileOpen = openForPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  const isSolid = isScrolled || mobileOpen || pathname !== "/";

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        isSolid
          ? "bg-obsidian/90 backdrop-blur-md border-b border-subtle/80 shadow-[0_12px_36px_-18px_rgba(0,0,0,0.9)]"
          : "bg-gradient-to-b from-black/75 via-black/35 to-transparent border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        {/* Brand Logo */}
        <Link
          href="/"
          className="group inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian rounded-sm"
        >
          <span
            className="flex h-9 w-9 items-center justify-center border border-caramel/50 bg-espresso/70 transition-colors duration-300 group-hover:border-caramel"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 32 32"
              className="h-5 w-5 text-caramel"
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
          <span className="flex flex-col">
            <span className="font-serif text-lg sm:text-xl font-medium tracking-wide text-cream group-hover:text-caramel transition-colors duration-300">
              {siteConfig.brand.name}
            </span>
            <span className="hidden sm:block text-[9px] uppercase tracking-[0.26em] text-muted">
              Roastery &amp; Bar
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8 lg:gap-10">
          {siteConfig.navigation.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`relative py-2 text-xs font-semibold uppercase tracking-[0.18em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian rounded-sm ${
                  isActive ? "text-caramel" : "text-latte hover:text-cream"
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 h-px bg-caramel transition-all duration-300 ${
                    isActive ? "w-full opacity-100" : "w-0 opacity-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center">
          <Button href="/menu" variant="primary" size="sm">
            Explore Menu
          </Button>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setOpenForPath(mobileOpen ? null : pathname)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation-drawer"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-sm border border-subtle/80 bg-espresso/80 text-cream hover:border-caramel hover:text-caramel transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Animated Mobile Menu */}
      <div
        id="mobile-navigation-drawer"
        aria-hidden={!mobileOpen}
        className={`md:hidden overflow-hidden transition-all duration-300 ease-out bg-obsidian/95 backdrop-blur-md border-b border-subtle/80 ${
          mobileOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0 border-b-0 pointer-events-none"
        }`}
      >
        <nav
          aria-label="Mobile navigation"
          className="flex flex-col px-6 pt-3 pb-7 gap-1"
        >
          {siteConfig.navigation.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                tabIndex={mobileOpen ? 0 : -1}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpenForPath(null)}
                className={`flex items-center justify-between py-3.5 text-sm font-medium uppercase tracking-[0.18em] border-b border-subtle/40 transition-colors ${
                  isActive ? "text-caramel" : "text-latte hover:text-cream"
                }`}
              >
                <span>{item.label}</span>
                {isActive ? (
                  <span className="h-1.5 w-1.5 rounded-full bg-caramel" aria-hidden="true" />
                ) : null}
              </Link>
            );
          })}
          <div className="pt-5">
            <Button
              href="/menu"
              variant="primary"
              size="md"
              className="w-full"
            >
              Explore Menu
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
