"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { Mail, MapPin, Phone } from "lucide-react";
import { FacebookIcon, InstagramIcon } from "@/components/ui/SocialIcons";
import { siteConfig } from "@/data/siteConfig";
import { useMenu } from "@/providers/MenuProvider";

export function Footer() {
  const { businessSettings } = useMenu();
  const { data: session, status } = useSession();

  return (
    <footer className="bg-espresso border-t border-subtle text-latte">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel rounded-sm"
            >
              <span
                className="flex h-9 w-9 items-center justify-center border border-caramel/50 bg-obsidian/70"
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
              <span className="font-serif text-2xl font-medium text-cream">
                {businessSettings.shopName}
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              {siteConfig.brand.shortDescription}
            </p>
            <div className="flex items-center gap-3 pt-2">
              {businessSettings.instagramUrl ? (
                <a
                  href={businessSettings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${businessSettings.shopName} on Instagram`}
                  className="inline-flex h-10 w-10 items-center justify-center border border-subtle bg-obsidian/50 text-latte hover:border-caramel hover:text-caramel transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              ) : null}
              {businessSettings.facebookUrl ? (
                <a
                  href={businessSettings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${businessSettings.shopName} on Facebook`}
                  className="inline-flex h-10 w-10 items-center justify-center border border-subtle bg-obsidian/50 text-latte hover:border-caramel hover:text-caramel transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
                >
                  <FacebookIcon className="h-4 w-4" />
                </a>
              ) : null}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel">
              Navigation
            </h2>
            <ul className="space-y-3 text-sm">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-latte/85 hover:text-caramel transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel rounded-sm"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel">
              Visit &amp; Contact
            </h2>
            <ul className="space-y-3.5 text-sm text-latte/85">
              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-caramel" aria-hidden="true" />
                <span>
                  {businessSettings.addressLine1}
                  {businessSettings.addressLine2 ? (
                    <>
                      <br />
                      {businessSettings.addressLine2}
                    </>
                  ) : null}
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-caramel" aria-hidden="true" />
                <a
                  href={`tel:${businessSettings.phone.replace(/\s+/g, "")}`}
                  className="hover:text-caramel transition-colors"
                >
                  {businessSettings.phone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-caramel" aria-hidden="true" />
                <a
                  href={`mailto:${businessSettings.email}`}
                  className="hover:text-caramel transition-colors break-all"
                >
                  {businessSettings.email}
                </a>
              </li>
            </ul>
          </div>

          {/* Opening Hours */}
          <div className="lg:col-span-3 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.24em] text-caramel">
              Opening Hours
            </h2>
            <ul className="space-y-3 text-sm">
              {businessSettings.openingHours.map((slot, index) => (
                <li
                  key={`${slot.days}-${index}`}
                  className="flex flex-col border-b border-subtle/60 pb-2.5 last:border-b-0 last:pb-0"
                >
                  <span className="text-cream font-medium">{slot.days}</span>
                  <span className="text-muted mt-0.5">{slot.hours}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-subtle/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted">
          <p>
            &copy; {siteConfig.brand.copyrightYear} {businessSettings.shopName}. All
            rights reserved.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {status === "authenticated" && session?.user?.role === "admin" ? (
              <>
                <span className="text-latte/75">
                  Signed in as {session.user.name}
                </span>
                <span aria-hidden="true" className="text-subtle">
                  &middot;
                </span>
                <Link
                  href="/admin"
                  className="text-caramel hover:underline transition-colors"
                >
                  Admin Dashboard
                </Link>
                <span aria-hidden="true" className="text-subtle">
                  &middot;
                </span>
                <button
                  type="button"
                  onClick={() => void signOut({ callbackUrl: "/" })}
                  className="text-latte/75 hover:text-caramel transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/sign-in"
                className="text-latte/75 hover:text-caramel transition-colors"
              >
                Admin Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
