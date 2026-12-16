"use client";

import { Suspense, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { AuthSplitShell } from "@/components/auth/AuthSplitShell";
import { PasswordInput } from "@/components/auth/PasswordInput";

interface SignInErrors {
  email?: string;
  password?: string;
}

function SignInFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wantsAdmin = searchParams.get("callbackUrl")?.startsWith("/admin");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState<SignInErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(
    wantsAdmin
      ? "Sign in with your administrator account to access the Admin Dashboard."
      : null
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: SignInErrors = {};

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setInfoMessage(null);

    if (!validate()) return;

    setIsSubmitting(true);

    try {
      const result = await signIn("credentials", {
        email: email.trim().toLowerCase(),
        password,
        redirect: false,
      });

      if (!result || result.error) {
        if (result?.code === "rate_limited") {
          setFormError(
            "Too many sign-in attempts. Please wait a few minutes and try again."
          );
        } else {
          setFormError("Invalid email or password.");
        }
        return;
      }

      const session = await getSession();
      if (session?.user?.role !== "admin") {
        setFormError("Admin privileges are required to sign in.");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    setFormError(null);
    setInfoMessage(
      "Password reset links are not enabled. Use npm run seed:admin on the server to provision an administrator account."
    );
  };

  return (
    <>
      {infoMessage ? (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#387747]/30 bg-white p-3.5 text-xs leading-relaxed text-[#291C14]"
        >
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-[#387747]"
            aria-hidden="true"
          />
          <span>{infoMessage}</span>
        </div>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-[#DC2626]/35 bg-white p-3.5 text-xs leading-relaxed text-[#DC2626]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{formError}</span>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="signin-email"
            className="block text-sm font-medium text-[#291C14]"
          >
            Admin Email <span className="text-[#DC2626]">*</span>
          </label>
          <input
            id="signin-email"
            type="email"
            autoComplete="email"
            value={email}
            disabled={isSubmitting}
            onChange={(event) => {
              setEmail(event.target.value);
              if (errors.email)
                setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            placeholder="owner@emberandbean.example"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? "signin-email-error" : undefined}
            className={`mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/75 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
              errors.email
                ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
            }`}
          />
          {errors.email ? (
            <p
              id="signin-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#DC2626]"
            >
              {errors.email}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="signin-password"
          label="Password"
          value={password}
          onChange={(val) => {
            setPassword(val);
            if (errors.password)
              setErrors((prev) => ({ ...prev, password: undefined }));
          }}
          error={errors.password}
        />

        <div className="flex items-center justify-between gap-2 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-[#291C14] cursor-pointer">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(event) => setRememberMe(event.target.checked)}
              className="h-4 w-4 rounded border-[#E5DDD3] accent-[#8B5E3C]"
            />
            <span>Remember me</span>
          </label>

          <button
            type="button"
            onClick={handleForgotPassword}
            className="text-xs font-medium text-[#8B5E3C] hover:underline cursor-pointer"
          >
            Forgot password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#8B5E3C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#724b2f] transition-colors cursor-pointer disabled:opacity-60 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5E3C] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Signing In...</span>
            </>
          ) : (
            <span>Sign In to Admin Portal</span>
          )}
        </button>
      </form>
    </>
  );
}

export default function SignInPage() {
  return (
    <AuthSplitShell
      title="Admin Sign In"
      subtitle="Sign in with your Ember & Bean administrator credentials to manage the coffee menu."
      imageSrc="/assets/images/philosophy-pour.jpg"
      imageAlt="Barista pouring textured milk into dark espresso at Ember & Bean"
    >
      <Suspense
        fallback={
          <div className="h-64 animate-pulse rounded-xl border border-[#E5DDD3] bg-white" />
        }
      >
        <SignInFormContent />
      </Suspense>
    </AuthSplitShell>
  );
}
