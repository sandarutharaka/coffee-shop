"use client";

import { useState } from "react";
import Image from "next/image";
import { PLACEHOLDER_PRODUCT_IMAGE } from "@/lib/images";

interface ProductImageProps {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}

function isAllowedOptimizedUrl(url: string): boolean {
  if (url.startsWith("/assets/images/")) return true;
  if (url.startsWith("https://res.cloudinary.com/")) return true;
  return false;
}

/**
 * Reusable product image renderer supporting both existing local café assets
 * and Cloudinary delivery URLs with a safe local fallback if loading fails.
 */
export function ProductImage({
  src,
  alt,
  sizes,
  className = "object-cover",
  priority = false,
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const normalizedSrc = src?.trim() || PLACEHOLDER_PRODUCT_IMAGE;
  const effectiveSrc =
    failedSrc === normalizedSrc || !isAllowedOptimizedUrl(normalizedSrc)
      ? PLACEHOLDER_PRODUCT_IMAGE
      : normalizedSrc;

  return (
    <Image
      src={effectiveSrc}
      alt={alt}
      fill
      sizes={sizes}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      onError={() => {
        if (effectiveSrc !== PLACEHOLDER_PRODUCT_IMAGE) {
          setFailedSrc(normalizedSrc);
        }
      }}
      className={className}
    />
  );
}
