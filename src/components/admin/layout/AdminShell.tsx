"use client";

import { Suspense, useState, type ReactNode } from "react";
import { AdminHeader } from "@/components/admin/layout/AdminHeader";
import { AdminSidebar } from "@/components/admin/layout/AdminSidebar";
import { NotificationStack } from "@/components/admin/ui/Notification";
import type { AuthenticatedUser } from "@/lib/auth-guards";

interface AdminShellProps {
  adminUser: AuthenticatedUser;
  children: ReactNode;
}

export function AdminShell({ adminUser, children }: AdminShellProps) {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F8F6F2] text-[#291C14] flex">
      <Suspense
        fallback={
          <div className="hidden lg:block w-64 shrink-0 bg-[#21150F]" />
        }
      >
        <AdminSidebar
          adminUser={adminUser}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
          isMobileOpen={isMobileMenuOpen}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
        />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={
            <div className="h-16 border-b border-[#E5DDD3] bg-white" />
          }
        >
          <AdminHeader
            adminUser={adminUser}
            onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          />
        </Suspense>

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>

      <NotificationStack />
    </div>
  );
}
