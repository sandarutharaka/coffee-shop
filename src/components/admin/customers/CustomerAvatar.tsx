"use client";

import { useState } from "react";
import Image from "next/image";
import { User } from "lucide-react";

interface CustomerAvatarProps {
  src?: string | null;
  name: string;
  size?: "sm" | "lg";
}

function isAllowedImageUrl(url: string): boolean {
  return (
    url.startsWith("https://res.cloudinary.com/") ||
    url.startsWith("/assets/images/")
  );
}

export function CustomerAvatar({
  src,
  name,
  size = "sm",
}: CustomerAvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const normalized = src?.trim() ?? "";
  const canRender =
    normalized.length > 0 &&
    isAllowedImageUrl(normalized) &&
    failedSrc !== normalized;

  const dimensions = size === "lg" ? "h-20 w-20" : "h-10 w-10";
  const iconDimensions = size === "lg" ? "h-9 w-9" : "h-5 w-5";
  const sizesAttr = size === "lg" ? "80px" : "40px";

  return (
    <div
      className={`relative ${dimensions} shrink-0 overflow-hidden rounded-full border border-[#E5DDD3] bg-[#F8F6F2] flex items-center justify-center`}
    >
      {canRender ? (
        <Image
          src={normalized}
          alt={name}
          fill
          sizes={sizesAttr}
          onError={() => setFailedSrc(normalized)}
          className="object-cover"
        />
      ) : (
        <User
          className={`${iconDimensions} text-[#8B796B]`}
          aria-hidden="true"
        />
      )}
    </div>
  );
}
