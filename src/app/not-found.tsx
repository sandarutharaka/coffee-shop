import Link from "next/link";
import { ArrowLeft, Coffee, Compass } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";

export default function NotFoundPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-obsidian text-cream flex flex-col justify-between px-5 py-8 sm:px-8 lg:px-12">
      {/* Subtle Ambient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/3 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-caramel/10 blur-[120px]"
      />

      {/* Minimal Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
        >
          <span
            className="flex h-9 w-9 items-center justify-center border border-caramel/50 bg-espresso/80 transition-colors group-hover:border-caramel"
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
          <span className="font-serif text-lg sm:text-xl font-medium tracking-wide text-cream group-hover:text-caramel transition-colors">
            {siteConfig.brand.name}
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-latte hover:text-caramel transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* Center Card */}
      <main className="relative z-10 mx-auto my-12 w-full max-w-xl">
        <div className="rounded-2xl border border-subtle/80 bg-espresso/80 p-8 sm:p-12 text-center shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)] backdrop-blur-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-caramel/40 bg-roast/70 text-caramel">
            <Coffee className="h-6 w-6" aria-hidden="true" />
          </div>

          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-caramel">
            Error 404
          </p>

          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-cream sm:text-5xl">
            Page Not Found
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-latte/90">
            Looks like this cup has gone cold or the page you&apos;re looking for doesn&apos;t exist. Let&apos;s get you back to freshly brewed territory.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-sm bg-caramel px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-obsidian hover:bg-caramel/90 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-espresso"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return Home</span>
            </Link>

            <Link
              href="/menu"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-sm border border-subtle bg-roast/50 px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-cream hover:border-caramel hover:text-caramel transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              <span>Explore Menu</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mx-auto w-full max-w-7xl text-center text-xs text-muted">
        &copy; {siteConfig.brand.copyrightYear} {siteConfig.brand.name}. {siteConfig.brand.tagline}.
      </footer>
    </div>
  );
}
