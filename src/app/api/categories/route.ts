import { connection } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/db";
import { serializeCategory } from "@/lib/serializers";
import { Category } from "@/models/Category";

/**
 * GET /api/categories
 * Public read-only endpoint returning categories for menu filters.
 */
export async function GET() {
  await connection();

  try {
    await connectToDatabase();
    const docs = await Category.find().sort({ createdAt: 1, name: 1 }).lean();
    const categories = docs.map((doc) => serializeCategory(doc));

    return ok(categories, "Categories retrieved");
  } catch (error) {
    return handleApiError(error, "Unable to retrieve categories.");
  }
}
