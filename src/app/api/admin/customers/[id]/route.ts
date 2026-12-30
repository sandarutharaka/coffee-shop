import { connection, type NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeCustomer } from "@/lib/serializers";
import { objectIdSchema } from "@/lib/validations/product";
import { User } from "@/models/User";

/**
 * GET /api/admin/customers/[id]
 * Protected admin endpoint returning safe profile details for a single customer.
 */
export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid customer identifier.", 400);
    }

    await connectToDatabase();

    const doc = await User.findOne({
      _id: parsedId.data,
      role: "customer",
    })
      .select(
        "name email profilePicture phoneNumber address role createdAt updatedAt"
      )
      .lean();

    if (!doc) {
      return fail("Customer not found.", 404);
    }

    return ok({ customer: serializeCustomer(doc) }, "Customer retrieved");
  } catch (error) {
    return handleApiError(error, "Unable to retrieve customer details.");
  }
}
