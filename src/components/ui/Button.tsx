import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface BaseButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

interface LinkButtonProps extends BaseButtonProps {
  href: string;
  onClick?: never;
  type?: never;
  disabled?: never;
}

interface ActionButtonProps extends BaseButtonProps {
  href?: never;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

type ButtonProps = LinkButtonProps | ActionButtonProps;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-caramel text-obsidian hover:bg-latte border border-caramel hover:border-latte shadow-[0_8px_24px_-6px_rgba(194,139,82,0.35)]",
  secondary:
    "bg-transparent text-cream border border-subtle hover:border-caramel hover:text-caramel hover:bg-espresso/70",
  ghost:
    "bg-transparent text-latte border border-transparent hover:text-caramel",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-5 py-2.5 text-xs tracking-[0.14em]",
  md: "px-7 py-3.5 text-xs tracking-[0.16em]",
  lg: "px-8 py-4 text-xs sm:text-sm tracking-[0.16em]",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2.5 font-semibold uppercase rounded-sm transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-caramel focus-visible:ring-offset-2 focus-visible:ring-offset-obsidian disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ButtonProps) {
  const combinedClassName = `${baseClasses} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`.trim();

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={combinedClassName}>
        {children}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={combinedClassName}
    >
      {children}
    </button>
  );
}
