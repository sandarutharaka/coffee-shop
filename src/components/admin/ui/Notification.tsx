"use client";

import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { useMenu, type NotificationTone } from "@/providers/MenuProvider";

const toneStyles: Record<
  NotificationTone,
  {
    container: string;
    iconColor: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    container: "border-[#387747]/30 bg-white text-[#291C14]",
    iconColor: "text-[#387747]",
    Icon: CheckCircle2,
  },
  warning: {
    container: "border-[#D97706]/35 bg-white text-[#291C14]",
    iconColor: "text-[#D97706]",
    Icon: TriangleAlert,
  },
  error: {
    container: "border-[#DC2626]/35 bg-white text-[#291C14]",
    iconColor: "text-[#DC2626]",
    Icon: AlertCircle,
  },
  info: {
    container: "border-[#8B5E3C]/35 bg-white text-[#291C14]",
    iconColor: "text-[#8B5E3C]",
    Icon: Info,
  },
};

export function NotificationStack() {
  const { notifications, dismissNotification } = useMenu();

  if (notifications.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-4 right-4 z-[80] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
    >
      {notifications.map((item) => {
        const { container, iconColor, Icon } = toneStyles[item.tone];
        return (
          <div
            key={item.id}
            role="status"
            className={`flex items-start gap-3 rounded-lg border p-4 shadow-lg transition-all ${container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${iconColor}`} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#291C14]">{item.title}</p>
              {item.message ? (
                <p className="mt-0.5 text-xs leading-relaxed text-[#8B796B]">
                  {item.message}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissNotification(item.id)}
              aria-label="Dismiss notification"
              className="rounded p-1 text-[#8B796B] hover:bg-[#F8F6F2] hover:text-[#291C14] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
