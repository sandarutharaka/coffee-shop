import type { NextRequest } from "next/server";
import { connection } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/db";
import { serializeProduct } from "@/lib/serializers";
import { escapeRegex } from "@/lib/slug";
import { publicProductsQuerySchema } from "@/lib/validations/product";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

/**
 * GET /api/products
 * Public read-only endpoint returning ONLY available products (`isAvailable: true`).
 */
export async function GET(request: NextRequest) {
  await connection();

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = publicProductsQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid query parameters.");
    }

    const { category, search, featured, page, limit, sort } = parsed.data;

    await connectToDatabase();

    const filter: Record<string, unknown> = { isAvailable: true };

    if (featured === "true") {
      filter.featured = true;
    } else if (featured === "false") {
      filter.featured = false;
    }

    if (category && category.toLowerCase() !== "all") {
      if (/^[a-fA-F0-9]{24}$/.test(category)) {
        filter.categoryId = category;
      } else {
        const catDoc = await Category.findOne({
          $or: [
            { slug: category.toLowerCase() },
            { name: new RegExp(`^${escapeRegex(category)}$`, "i") },
          ],
        })
          .select("_id")
          .lean();

        if (!catDoc) {
          return ok(
            {
              items: [],
              total: 0,
              page,
              limit,
              totalPages: 1,
            },
            "Available products retrieved"
          );
        }
        filter.categoryId = catDoc._id;
      }
    }

    if (search) {
      const safeRegex = new RegExp(escapeRegex(search), "i");
      filter.$or = [{ name: safeRegex }, { description: safeRegex }];
    }

    const sortSpec: Record<string, 1 | -1> =
      sort === "name-asc"
        ? { name: 1 }
        : sort === "price-asc"
        ? { price: 1, createdAt: -1 }
        : sort === "price-desc"
        ? { price: -1, createdAt: -1 }
        : { createdAt: -1 };

    const skip = (page - 1) * limit;

    const [docs, total] = await Promise.all([
      Product.find(filter)
        .populate("categoryId", "name slug")
        .sort(sortSpec)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filter),
    ]);

    const items = docs.map((doc) => serializeProduct(doc));
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return ok(
      {
        items,
        total,
        page,
        limit,
        totalPages,
      },
      "Available products retrieved"
    );
  } catch (error) {
    return handleApiError(error, "Unable to retrieve menu products.");
  }
}
