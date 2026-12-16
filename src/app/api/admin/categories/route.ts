import { revalidatePath } from "next/cache";
import { connection, type NextRequest } from "next/server";
import { created, fail, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeCategory } from "@/lib/serializers";
import { escapeRegex, toSlug } from "@/lib/slug";
import { categoryCreateSchema } from "@/lib/validations/category";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

/**
 * GET /api/admin/categories
 * Returns all categories along with assigned product counts.
 */
export async function GET() {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    await connectToDatabase();

    const [categories, productCounts] = await Promise.all([
      Category.find().sort({ createdAt: 1, name: 1 }).lean(),
      Product.aggregate<{ _id: unknown; count: number }>([
        { $group: { _id: "$categoryId", count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(
      productCounts.map((entry) => [String(entry._id), entry.count])
    );

    const data = categories.map((cat) => ({
      ...serializeCategory(cat),
      productCount: countMap.get(String(cat._id)) ?? 0,
    }));

    return ok(data, "Categories retrieved");
  } catch (error) {
    return handleApiError(error, "Unable to retrieve categories.");
  }
}

/**
 * POST /api/admin/categories
 * Creates a new unique category.
 */
export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body: unknown = await request.json();
    const parsed = categoryCreateSchema.safeParse(body);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid category details.");
    }

    const { name, description } = parsed.data;
    const slug = toSlug(name);

    await connectToDatabase();

    const duplicate = await Category.findOne({
      $or: [
        { name: new RegExp(`^${escapeRegex(name)}$`, "i") },
        { slug },
      ],
    })
      .select("_id")
      .lean();

    if (duplicate) {
      return fail(`A category named "${name}" already exists.`, 409, {
        name: `A category named "${name}" already exists.`,
      });
    }

    const createdDoc = await Category.create({
      name,
      slug,
      description,
    });

    revalidatePath("/menu");

    return created(
      {
        ...serializeCategory(createdDoc.toObject()),
        productCount: 0,
      },
      "Category created successfully"
    );
  } catch (error) {
    return handleApiError(error, "Unable to create category.");
  }
}
