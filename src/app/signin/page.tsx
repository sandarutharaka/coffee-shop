import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { CustomerSignInForm } from "@/components/auth/CustomerSignInForm";
import { requireGuestPage } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your Ember & Bean customer account.",
};

async function GuestGuard() {
  await requireGuestPage();
  return <CustomerSignInForm />;
}

export default function CustomerSignInPage() {
  return (
    <AuthSplitShell
      title="Welcome Back"
      subtitle="Sign in to your Ember & Bean account to view your profile and orders."
      imageSrc="/assets/images/philosophy-pour.jpg"
      imageAlt="Barista pouring textured milk into dark espresso at Ember & Bean"
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
        }
      >
        <GuestGuard />
      </Suspense>
    </AuthSplitShell>
  );
}
