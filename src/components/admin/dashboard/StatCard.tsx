import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "warning" | "accent";
}

const iconToneClasses: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-[#8B5E3C]/10 text-[#8B5E3C]",
  success: "bg-[#387747]/10 text-[#387747]",
  warning: "bg-[#D97706]/10 text-[#D97706]",
  accent: "bg-[#C28B52]/15 text-[#8B5E3C]",
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = "default",
}: StatCardProps) {
  return (
    <div className="rounded-xl border border-[#E5DDD3] bg-white p-5 shadow-xs">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#8B796B]">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-[#291C14]">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${iconToneClasses[tone]}`}
          aria-hidden="true"
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {subtitle ? (
        <p className="mt-3 text-xs text-[#8B796B]">{subtitle}</p>
      ) : null}
    </div>
  );
}
