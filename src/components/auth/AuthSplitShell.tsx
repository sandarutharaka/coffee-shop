import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";

interface AuthSplitShellProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  children: ReactNode;
}

export function AuthSplitShell({
  title,
  subtitle,
  imageSrc,
  imageAlt,
  children,
}: AuthSplitShellProps) {
  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#291C14] lg:grid lg:grid-cols-12">
      {/* Form Column */}
      <div className="flex flex-col justify-between px-5 py-8 sm:px-10 lg:col-span-6 lg:px-14 xl:px-20">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C28B52]/50 bg-[#21150F]"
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
            <span className="font-serif text-xl font-medium text-[#291C14]">
              {siteConfig.brand.name}
            </span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B796B] hover:text-[#291C14] transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Website</span>
          </Link>
        </div>

        <main className="mx-auto my-10 w-full max-w-md">
          <div>
            <h1 className="font-serif text-3xl font-medium tracking-tight text-[#291C14] sm:text-4xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#8B796B]">
              {subtitle}
            </p>
          </div>

          <div className="mt-7">{children}</div>
        </main>

        <p className="text-xs text-[#8B796B]">
          &copy; {siteConfig.brand.copyrightYear} {siteConfig.brand.name}. Frontend UI preview — authentication will be connected in a future backend phase.
        </p>
      </div>

      {/* Brand Photography Column */}
      <div className="relative min-h-[260px] lg:col-span-6 lg:min-h-screen overflow-hidden bg-[#21150F]">
        <Image
          src={imageSrc}
          alt={imageAlt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#21150F] via-[#21150F]/65 to-[#21150F]/45"
        />
        <div className="relative z-10 flex h-full flex-col justify-end p-8 sm:p-12 lg:p-14">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#C28B52]">
            {siteConfig.brand.tagline}
          </p>
          <p className="mt-3 max-w-md font-serif text-2xl font-medium leading-snug text-[#F5EBE0] sm:text-3xl">
            &ldquo;Small-batch roasted coffee, quiet craftsmanship, and warm spaces designed for unhurried moments.&rdquo;
          </p>
        </div>
      </div>
    </div>
  );
}
