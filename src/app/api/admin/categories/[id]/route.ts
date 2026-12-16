import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeCategory } from "@/lib/serializers";
import { escapeRegex, toSlug } from "@/lib/slug";
import { categoryUpdateSchema } from "@/lib/validations/category";
import { objectIdSchema } from "@/lib/validations/product";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

/**
 * PATCH /api/admin/categories/[id]
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/admin/categories/[id]">
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid category identifier.", 400);
    }

    const body: unknown = await request.json();
    const parsed = categoryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid category update details.");
    }

    await connectToDatabase();

    const existing = await Category.findById(parsedId.data);
    if (!existing) {
      return fail("Category not found.", 404);
    }

    const { name, description } = parsed.data;

    if (name !== undefined) {
      const nextSlug = toSlug(name);
      const duplicate = await Category.findOne({
        _id: { $ne: parsedId.data },
        $or: [
          { name: new RegExp(`^${escapeRegex(name)}$`, "i") },
          { slug: nextSlug },
        ],
      })
        .select("_id")
        .lean();

      if (duplicate) {
        return fail(`A category named "${name}" already exists.`, 409, {
          name: `A category named "${name}" already exists.`,
        });
      }

      existing.name = name;
      existing.slug = nextSlug;
    }

    if (description !== undefined) {
      existing.description = description;
    }

    await existing.save();

    const productCount = await Product.countDocuments({
      categoryId: existing._id,
    });

    revalidatePath("/");
    revalidatePath("/menu");

    return ok(
      {
        ...serializeCategory(existing.toObject()),
        productCount,
      },
      "Category updated successfully"
    );
  } catch (error) {
    return handleApiError(error, "Unable to update category.");
  }
}

/**
 * DELETE /api/admin/categories/[id]
 * Prevents deleting a category that still has products assigned to it.
 */
export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/admin/categories/[id]">
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid category identifier.", 400);
    }

    await connectToDatabase();

    const existing = await Category.findById(parsedId.data).select("_id name").lean();
    if (!existing) {
      return fail("Category not found.", 404);
    }

    const assignedCount = await Product.countDocuments({
      categoryId: parsedId.data,
    });

    if (assignedCount > 0) {
      return fail(
        `Cannot delete "${existing.name}" because ${assignedCount} ${
          assignedCount === 1 ? "product is" : "products are"
        } still assigned to it. Move those products to another category first.`,
        409
      );
    }

    await Category.findByIdAndDelete(parsedId.data);

    revalidatePath("/menu");

    return ok({ id: parsedId.data }, "Category deleted successfully");
  } catch (error) {
    return handleApiError(error, "Unable to delete category.");
  }
}
