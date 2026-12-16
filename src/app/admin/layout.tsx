import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/layout/AdminShell";
import { requireAdminPage } from "@/lib/auth-guards";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard",
    template: "%s | Admin | Ember & Bean",
  },
  description:
    "Manage coffee menu products, categories, availability, and store settings for Ember & Bean.",
};

async function AdminGuard({ children }: { children: ReactNode }) {
  const adminUser = await requireAdminPage();
  return <AdminShell adminUser={adminUser}>{children}</AdminShell>;
}

function AdminGuardFallback() {
  return (
    <div className="min-h-screen bg-[#F8F6F2] flex items-center justify-center p-6">
      <div className="space-y-3 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#8B5E3C] border-t-transparent" />
        <p className="text-sm font-medium text-[#8B796B]">
          Verifying admin session...
        </p>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<AdminGuardFallback />}>
      <AdminGuard>{children}</AdminGuard>
    </Suspense>
  );
}
