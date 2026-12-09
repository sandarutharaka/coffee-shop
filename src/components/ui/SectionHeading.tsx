interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const alignment =
    align === "center"
      ? "items-center text-center mx-auto"
      : "items-start text-left";

  return (
    <div className={`flex flex-col ${alignment} max-w-2xl ${className}`.trim()}>
      <div
        className={`flex items-center gap-3 mb-4 ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <span className="h-px w-8 bg-caramel/75" aria-hidden="true" />
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-caramel">
          {eyebrow}
        </span>
      </div>
      <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-[1.12] tracking-tight text-cream">
        {title}
      </h2>
      {description ? (
        <p className="mt-5 text-base sm:text-lg leading-relaxed text-latte/90">
          {description}
        </p>
      ) : null}
    </div>
  );
}
