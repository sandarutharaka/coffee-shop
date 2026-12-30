"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { AlertCircle, CheckCircle2, Loader2, Lock, Mail } from "lucide-react";
import { PasswordInput } from "@/components/auth/PasswordInput";

interface SignInErrors {
  email?: string;
  password?: string;
}

export function CustomerSignInForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<SignInErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const next: SignInErrors = {};
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    if (!password) {
      next.password = "Password is required.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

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
      const role = session?.user?.role;

      if (role === "admin") {
        router.push("/admin");
        router.refresh();
        return;
      }

      if (role === "customer") {
        router.push("/");
        router.refresh();
        return;
      }

      setFormError("Unable to verify your account session. Please try again.");
    } catch {
      setFormError("Unable to sign in right now. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = () => {
    setFormError(null);
    setInfoMessage(
      "Online password reset is not available yet. Please contact Ember & Bean support for account assistance."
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
            htmlFor="customer-signin-email"
            className="block text-sm font-medium text-[#291C14]"
          >
            Email Address <span className="text-[#DC2626]">*</span>
          </label>
          <div className="relative mt-1.5">
            <Mail
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B796B]"
            />
            <input
              id="customer-signin-email"
              type="email"
              autoComplete="email"
              value={email}
              disabled={isSubmitting}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email) {
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "customer-signin-email-error" : undefined}
              className={`w-full rounded-lg border bg-white py-2.5 pl-10 pr-3.5 text-sm text-[#291C14] placeholder:text-[#8B796B]/75 focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 ${
                errors.email
                  ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/20"
                  : "border-[#E5DDD3] focus:border-[#8B5E3C] focus:ring-[#8B5E3C]/20"
              }`}
            />
          </div>
          {errors.email ? (
            <p
              id="customer-signin-email-error"
              role="alert"
              className="mt-1.5 text-xs font-medium text-[#DC2626]"
            >
              {errors.email}
            </p>
          ) : null}
        </div>

        <PasswordInput
          id="customer-signin-password"
          label="Password"
          value={password}
          disabled={isSubmitting}
          leftIcon={<Lock className="h-4 w-4" />}
          onChange={(val) => {
            setPassword(val);
            if (errors.password) {
              setErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          error={errors.password}
        />

        <div className="flex justify-end pt-0.5">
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
            <span>Sign In</span>
          )}
        </button>

        <p className="pt-1 text-center text-xs text-[#8B796B]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#8B5E3C] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </>
  );
}
