import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { CustomerSignUpForm } from "@/components/auth/CustomerSignUpForm";
import { requireGuestPage } from "@/lib/auth-guards";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create your Ember & Bean customer account.",
};

async function GuestGuard() {
  await requireGuestPage();
  return <CustomerSignUpForm />;
}

export default function SignUpPage() {
  return (
    <AuthSplitShell
      title="Create Account"
      subtitle="Join Ember & Bean to manage your profile and enjoy a personalized coffee experience."
      imageSrc="/assets/images/philosophy-pour.jpg"
      imageAlt="Barista pouring textured milk into dark espresso at Ember & Bean"
    >
      <Suspense
        fallback={
          <div className="h-96 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
        }
      >
        <GuestGuard />
      </Suspense>
    </AuthSplitShell>
  );
}
