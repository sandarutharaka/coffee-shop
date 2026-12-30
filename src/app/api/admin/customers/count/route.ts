import { connection } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { User } from "@/models/User";

/**
 * GET /api/admin/customers/count
 * Protected admin endpoint returning live customer registration counts from MongoDB.
 */
export async function GET() {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectToDatabase();

    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalCustomers, newCustomersToday, newCustomersThisMonth] =
      await Promise.all([
        User.countDocuments({ role: "customer" }),
        User.countDocuments({
          role: "customer",
          createdAt: { $gte: startOfToday },
        }),
        User.countDocuments({
          role: "customer",
          createdAt: { $gte: startOfMonth },
        }),
      ]);

    return ok(
      {
        totalCustomers,
        newCustomersToday,
        newCustomersThisMonth,
      },
      "Customer counts retrieved"
    );
  } catch (error) {
    return handleApiError(error, "Unable to retrieve customer counts.");
  }
}
