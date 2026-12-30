import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { CustomerAccountShell } from "@/components/account/CustomerAccountShell";
import { requireCustomerPage } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: {
    default: "My Account",
    template: "%s | My Account | Ember & Bean",
  },
  description: "Manage your Ember & Bean customer account.",
};

async function CustomerGuard({ children }: { children: ReactNode }) {
  const customer = await requireCustomerPage();
  return <CustomerAccountShell customer={customer}>{children}</CustomerAccountShell>;
}

function AccountGuardFallback() {
  return (
    <div className="min-h-screen bg-obsidian flex items-center justify-center p-6">
      <div className="space-y-3 text-center">
        <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-caramel border-t-transparent" />
        <p className="text-sm font-medium text-latte">
          Loading your account...
        </p>
      </div>
    </div>
  );
}

export default function AccountLayout({ children }: LayoutProps<"/account">) {
  return (
    <Suspense fallback={<AccountGuardFallback />}>
      <CustomerGuard>{children}</CustomerGuard>
    </Suspense>
  );
}
