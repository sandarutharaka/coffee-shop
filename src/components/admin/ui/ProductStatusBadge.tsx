interface ProductStatusBadgeProps {
  isAvailable: boolean;
}

export function ProductStatusBadge({ isAvailable }: ProductStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        isAvailable
          ? "bg-[#387747]/10 text-[#387747] border border-[#387747]/20"
          : "bg-[#8B796B]/10 text-[#8B796B] border border-[#E5DDD3]"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAvailable ? "bg-[#387747]" : "bg-[#8B796B]"
        }`}
        aria-hidden="true"
      />
      {isAvailable ? "Available" : "Unavailable"}
    </span>
  );
}
