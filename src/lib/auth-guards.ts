import { redirect } from "next/navigation";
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
      .select("name email role")
      .lean();

    if (!userDoc) {
      return null;
    }

    return {
      id: String(userDoc._id),
      name: userDoc.name,
      email: userDoc.email,
      role: userDoc.role,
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

/**
 * Server Component page guard for `/admin` routes.
 * Redirects unauthenticated or non-admin visitors to `/sign-in`.
 */
export async function requireAdminPage(): Promise<AuthenticatedUser> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    redirect("/sign-in?callbackUrl=/admin");
  }
  return user;
}
