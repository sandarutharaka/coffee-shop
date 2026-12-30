import { connection, type NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeCustomer } from "@/lib/serializers";
import { escapeRegex } from "@/lib/slug";
import { customerListQuerySchema } from "@/lib/validations/customer";
import { User } from "@/models/User";

/**
 * GET /api/admin/customers
 * Protected admin endpoint returning paginated, searchable, filterable, and sortable
 * customer records (strictly role === "customer").
 */
export async function GET(request: NextRequest) {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = customerListQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid customer query parameters.");
    }

    const { page, limit, search, sort, dateFilter } = parsed.data;

    await connectToDatabase();

    const filter: Record<string, unknown> = { role: "customer" };

    if (dateFilter !== "all") {
      const now = new Date();
      let cutoff: Date;
      if (dateFilter === "today") {
        cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      } else if (dateFilter === "7days") {
        cutoff = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      } else {
        cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      }
      filter.createdAt = { $gte: cutoff };
    }

    if (search) {
      const safeRegex = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { name: safeRegex },
        { email: safeRegex },
        { phoneNumber: safeRegex },
      ];
    }

    const sortSpec: Record<string, 1 | -1> =
      sort === "oldest"
        ? { createdAt: 1 }
        : sort === "name-asc"
        ? { name: 1, createdAt: -1 }
        : sort === "name-desc"
        ? { name: -1, createdAt: -1 }
        : { createdAt: -1 };

    const skip = (page - 1) * limit;

    const [docs, totalCustomers] = await Promise.all([
      User.find(filter)
        .select(
          "name email profilePicture phoneNumber address role createdAt updatedAt"
        )
        .sort(sortSpec)
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCustomers / limit));
    const customers = docs.map((doc) => serializeCustomer(doc));

    return ok(
      {
        customers,
        pagination: {
          currentPage: page,
          totalPages,
          totalCustomers,
          limit,
        },
      },
      "Customers retrieved"
    );
  } catch (error) {
    return handleApiError(error, "Unable to retrieve customers.");
  }
}
