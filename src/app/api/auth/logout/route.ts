import { connection } from "next/server";
import { ok } from "@/lib/api-response";
import { signOut } from "@/lib/auth";

/**
 * POST /api/auth/logout
 * Clears the server-managed HTTP-only Auth.js session cookie.
 */
export async function POST() {
  await connection();

  await signOut({ redirect: false });
  return ok({ loggedOut: true }, "Signed out successfully.");
}
