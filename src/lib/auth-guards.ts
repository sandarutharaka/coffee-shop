import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { fail } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";
import type { UserRole } from "@/types/user";

export interface AuthenticatedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  profilePicture?: string | null;
  address?: string;
  phoneNumber?: string;
  createdAt?: string;
}

/**
 * Reads the current Auth.js session and re-validates the user's current
 * record and role directly from MongoDB so stale sessions cannot retain
 * revoked privileges.
 */
export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId || !/^[a-fA-F0-9]{24}$/.test(userId)) {
    return null;
  }

  try {
    await connectToDatabase();
    const userDoc = await User.findById(userId)
      .select("name email role profilePicture address phoneNumber createdAt")
      .lean();

    if (!userDoc) {
      return null;
    }

    return {
      id: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
      role: userDoc.role,
      profilePicture: userDoc.profilePicture ?? null,
      address: userDoc.address ?? undefined,
      phoneNumber: userDoc.phoneNumber ?? undefined,
      createdAt: userDoc.createdAt ? userDoc.createdAt.toISOString() : undefined,
    };
  } catch {
    return null;
  }
}

type AuthGuardResult =
  | { user: AuthenticatedUser; errorResponse: null }
  | { user: null; errorResponse: ReturnType<typeof fail> };

export async function requireAuth(): Promise<AuthGuardResult> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      errorResponse: fail("Authentication required.", 401),
    };
  }
  return { user, errorResponse: null };
}

export async function requireAdmin(): Promise<AuthGuardResult> {
  const authResult = await requireAuth();
  if (authResult.errorResponse) {
    return authResult;
  }

  if (authResult.user.role !== "admin") {
    return {
      user: null,
      errorResponse: fail("Permission denied. Admin privileges required.", 403),
    };
  }

  return authResult;
}

export async function requireCustomer(): Promise<AuthGuardResult> {
  const authResult = await requireAuth();
  if (authResult.errorResponse) {
    return authResult;
  }

  if (authResult.user.role !== "customer") {
    return {
      user: null,
      errorResponse: fail(
        "Permission denied. Customer account required.",
        403
      ),
    };
  }

  return authResult;
}

/**
 * Server Component page guard for `/admin` routes.
 * Redirects unauthenticated or non-admin visitors to `/sign-in`.
 */
export async function requireAdminPage(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/sign-in?callbackUrl=/admin");
  }
  if (user.role !== "admin") {
    notFound();
  }
  return user;
}

/**
 * Server Component page guard for `/account` routes.
 * Unauthenticated visitors go to `/signin`; admins are routed to `/admin`.
 */
export async function requireCustomerPage(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/signin");
  }
  if (user.role !== "customer") {
    redirect("/admin");
  }
  return user;
}

/**
 * Server Component guard for guest-only customer auth routes (`/signin`, `/signup`).
 */
export async function requireGuestPage(): Promise<void> {
  const user = await getCurrentUser();
  if (user?.role === "customer") {
    redirect("/");
  }
  if (user?.role === "admin") {
    redirect("/admin");
  }
}
