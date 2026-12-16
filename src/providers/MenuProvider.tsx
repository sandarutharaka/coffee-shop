"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { initialBusinessSettings } from "@/data/settings";
import { apiRequest } from "@/lib/api-client";
import type { BusinessSettings } from "@/types/settings";

export type NotificationTone = "success" | "warning" | "error" | "info";

export interface AppNotification {
  id: string;
  title: string;
  message?: string;
  tone: NotificationTone;
}

interface MenuContextValue {
  businessSettings: BusinessSettings;
  setBusinessSettings: (next: BusinessSettings) => void;
  refreshSettings: () => Promise<void>;
  notifications: AppNotification[];
  showNotification: (
    title: string,
    options?: { message?: string; tone?: NotificationTone }
  ) => void;
  dismissNotification: (id: string) => void;
}

const MenuContext = createContext<MenuContextValue | null>(null);

export function MenuProvider({ children }: { children: ReactNode }) {
  const [businessSettings, setBusinessSettings] = useState<BusinessSettings>(
    initialBusinessSettings
  );
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const refreshSettings = useCallback(async () => {
    try {
      const data = await apiRequest<BusinessSettings>("/api/settings");
      setBusinessSettings(data);
    } catch {
      // Keep default siteConfig fallback if settings endpoint is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    apiRequest<BusinessSettings>("/api/settings")
      .then((data) => {
        if (!cancelled) {
          setBusinessSettings(data);
        }
      })
      .catch(() => {
        // Keep default siteConfig fallback if settings endpoint is temporarily unreachable
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showNotification = useCallback(
    (
      title: string,
      options?: { message?: string; tone?: NotificationTone }
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const notification: AppNotification = {
        id,
        title,
        message: options?.message,
        tone: options?.tone ?? "success",
      };

      setNotifications((prev) => [...prev.slice(-2), notification]);

      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((item) => item.id !== id));
      }, 4500);
    },
    []
  );

  const value = useMemo<MenuContextValue>(
    () => ({
      businessSettings,
      setBusinessSettings,
      refreshSettings,
      notifications,
      showNotification,
      dismissNotification,
    }),
    [
      businessSettings,
      refreshSettings,
      notifications,
      showNotification,
      dismissNotification,
    ]
  );

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export function useMenu(): MenuContextValue {
  const context = useContext(MenuContext);
  if (!context) {
    throw new Error("useMenu must be used within a MenuProvider.");
  }
  return context;
}
