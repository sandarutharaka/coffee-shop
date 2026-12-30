"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { Loader2, LogOut } from "lucide-react";

interface SignOutButtonProps {
  className?: string;
  label?: string;
  iconOnly?: boolean;
  iconClassName?: string;
  redirectTo?: string;
  tabIndex?: number;
  onSignedOut?: () => void;
}

export function SignOutButton({
  className = "",
  label = "Sign Out",
  iconOnly = false,
  iconClassName = "h-4 w-4 text-red-400",
  redirectTo = "/",
  tabIndex,
  onSignedOut,
}: SignOutButtonProps) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);

    try {
      await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
      await signOut({ redirect: false });
      onSignedOut?.();
      router.push(redirectTo);
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <button
      type="button"
      tabIndex={tabIndex}
      disabled={signingOut}
      onClick={handleSignOut}
      aria-label={label}
      title={label}
      className={className}
    >
      {signingOut ? (
        <Loader2
          className={`${iconOnly ? "h-4 w-4" : "h-3.5 w-3.5"} animate-spin text-red-400`}
          aria-hidden="true"
        />
      ) : (
        <LogOut className={iconClassName} aria-hidden="true" />
      )}
      {!iconOnly ? (
        <span>{signingOut ? "Signing out..." : label}</span>
      ) : null}
    </button>
  );
}
