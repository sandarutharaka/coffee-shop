import { connection, type NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/db";
import { serializeProduct } from "@/lib/serializers";
import { objectIdSchema } from "@/lib/validations/product";
import { Product } from "@/models/Product";

/**
 * GET /api/products/[id]
 * Public single-product endpoint. Returns 404 when missing OR unavailable.
 */
export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/products/[id]">
) {
  await connection();

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid product identifier.", 400);
    }

    await connectToDatabase();

    const doc = await Product.findOne({
      _id: parsedId.data,
      isAvailable: true,
    })
      .populate("categoryId", "name slug")
      .lean();

    if (!doc) {
      return fail("Product not found.", 404);
    }

    return ok(serializeProduct(doc), "Product retrieved");
  } catch (error) {
    return handleApiError(error, "Unable to retrieve product.");
  }
}
