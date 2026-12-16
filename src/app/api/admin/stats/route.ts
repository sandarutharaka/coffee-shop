import { connection } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeProduct } from "@/lib/serializers";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

/**
 * GET /api/admin/stats
 * Protected admin endpoint returning live menu statistics calculated from MongoDB.
 */
export async function GET() {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectToDatabase();

    const [
      totalProducts,
      totalCategories,
      availableProducts,
      unavailableProducts,
      featuredProducts,
      recentDocs,
      categories,
      categoryCounts,
    ] = await Promise.all([
      Product.countDocuments(),
      Category.countDocuments(),
      Product.countDocuments({ isAvailable: true }),
      Product.countDocuments({ isAvailable: false }),
      Product.countDocuments({ featured: true }),
      Product.find()
        .populate("categoryId", "name slug")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      Category.find().sort({ createdAt: 1, name: 1 }).lean(),
      Product.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      categoryCounts.map((entry) => [String(entry._id), entry.count])
    );

    const productsByCategory = categories.map((category) => {
      const count = countMap.get(String(category._id)) ?? 0;
      const percentage =
        totalProducts > 0 ? Math.round((count / totalProducts) * 100) : 0;

      return {
        id: String(category._id),
        name: category.name,
        count,
        percentage,
      };
    });

    return ok(
      {
        totalProducts,
        totalCategories,
        availableProducts,
        unavailableProducts,
        featuredProducts,
        recentProducts: recentDocs.map((doc) => serializeProduct(doc)),
        productsByCategory,
      },
      "Dashboard statistics retrieved"
    );
  } catch (error) {
    return handleApiError(error, "Unable to load dashboard statistics.");
  }
}
