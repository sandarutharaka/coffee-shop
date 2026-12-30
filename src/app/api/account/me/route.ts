import { connection } from "next/server";
import { ok } from "@/lib/api-response";
import { requireCustomer } from "@/lib/auth-guards";

/**
 * GET /api/account/me
 * Protected customer endpoint returning only the authenticated customer's own profile.
 */
export async function GET() {
  await connection();

  const { user, errorResponse } = await requireCustomer();
  if (errorResponse) return errorResponse;

  return ok({ user });
}
