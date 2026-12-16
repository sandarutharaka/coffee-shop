import { revalidatePath } from "next/cache";
import { connection, type NextRequest } from "next/server";
import { fail, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import {
  CloudinaryConfigError,
  CloudinaryServiceError,
} from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/db";
import {
  isApprovedLocalImagePath,
  PLACEHOLDER_PRODUCT_IMAGE,
} from "@/lib/images";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeProduct } from "@/lib/serializers";
import {
  safeDeleteCloudinaryImageIfUnused,
  uploadProductImageBuffer,
} from "@/lib/services/imageService";
import { generateUniqueSlug } from "@/lib/slug";
import { validateUploadedImageFile } from "@/lib/validations/image";
import {
  objectIdSchema,
  productBaseFieldsSchema,
  productUpdateSchema,
} from "@/lib/validations/product";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

function parseBooleanFormValue(value: FormDataEntryValue | null): boolean {
  return value === "true" || value === "1";
}

/**
 * GET /api/admin/products/[id]
 * Retrieves a single product (even if unavailable) for the Edit Product form.
 */
export async function GET(
  _request: NextRequest,
  context: RouteContext<"/api/admin/products/[id]">
) {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid product identifier.", 400);
    }

    await connectToDatabase();

    const doc = await Product.findById(parsedId.data)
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

/**
 * PATCH /api/admin/products/[id]
 * Updates allowed product fields and optionally replaces or removes its image.
 * Guarantees old Cloudinary images are deleted ONLY after MongoDB succeeds and
 * only when no other product references them.
 */
export async function PATCH(
  request: NextRequest,
  context: RouteContext<"/api/admin/products/[id]">
) {
  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const contentType = request.headers.get("content-type") ?? "";
  let newlyUploadedPublicId: string | null = null;

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid product identifier.", 400);
    }

    await connectToDatabase();

    const existing = await Product.findById(parsedId.data);
    if (!existing) {
      return fail("Product not found.", 404);
    }

    const previousPublicId = existing.imagePublicId ?? null;
    let shouldAttemptOldImageCleanup = false;
    let cleanupReason = "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const rawPrice = Number(formData.get("price"));

      const parsedFields = productBaseFieldsSchema.safeParse({
        name: String(formData.get("name") ?? ""),
        description: String(formData.get("description") ?? ""),
        price: rawPrice,
        categoryId: String(formData.get("categoryId") ?? ""),
        featured: parseBooleanFormValue(formData.get("featured")),
        isAvailable: parseBooleanFormValue(formData.get("isAvailable")),
      });

      if (!parsedFields.success) {
        return handleApiError(parsedFields.error, "Invalid product update data.");
      }

      const { name, description, price, categoryId, featured, isAvailable } =
        parsedFields.data;

      const categoryDoc = await Category.findById(categoryId)
        .select("_id")
        .lean();
      if (!categoryDoc) {
        return fail("Selected category does not exist.", 400, {
          categoryId: "Please select a valid category.",
        });
      }

      const fileEntry = formData.get("file");
      const removeImage = parseBooleanFormValue(formData.get("removeImage"));
      const localImageEntry = String(formData.get("image") ?? "").trim();

      if (fileEntry instanceof File && fileEntry.size > 0) {
        const clientIp = getClientIp(request);
        const rateLimit = checkRateLimit(
          `upload:${user.id}:${clientIp}`,
          20,
          15 * 60 * 1000
        );
        if (!rateLimit.allowed) {
          return fail(
            `Too many image uploads. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
            429
          );
        }

        const fileValidation = await validateUploadedImageFile(fileEntry);
        if (!fileValidation.valid) {
          return fail(fileValidation.message, fileValidation.status, {
            image: fileValidation.message,
          });
        }

        const uploaded = await uploadProductImageBuffer(fileValidation.buffer);
        newlyUploadedPublicId = uploaded.publicId;

        existing.image = uploaded.url;
        existing.imagePublicId = uploaded.publicId;
        if (previousPublicId && previousPublicId !== uploaded.publicId) {
          shouldAttemptOldImageCleanup = true;
          cleanupReason = "replaced-product-image";
        }
      } else if (removeImage) {
        const fallbackLocal = isApprovedLocalImagePath(localImageEntry)
          ? localImageEntry
          : PLACEHOLDER_PRODUCT_IMAGE;
        existing.image = fallbackLocal;
        existing.imagePublicId = null;
        if (previousPublicId) {
          shouldAttemptOldImageCleanup = true;
          cleanupReason = "removed-product-image";
        }
      } else if (localImageEntry && isApprovedLocalImagePath(localImageEntry)) {
        // Admin explicitly switched from Cloudinary/old image to an approved local café photo
        if (localImageEntry !== existing.image) {
          existing.image = localImageEntry;
          existing.imagePublicId = null;
          if (previousPublicId) {
            shouldAttemptOldImageCleanup = true;
            cleanupReason = "switched-to-local-asset";
          }
        }
      } else if (localImageEntry && localImageEntry !== existing.image) {
        // Reject untrusted arbitrary external image URLs submitted by the browser
        return fail(
          "Untrusted image URLs cannot be assigned directly. Upload an image file or select an approved local asset.",
          400,
          { image: "Invalid image selection." }
        );
      }

      if (name !== existing.name) {
        existing.name = name;
        existing.slug = await generateUniqueSlug(Product, name, parsedId.data);
      }
      existing.description = description;
      existing.price = price;
      existing.categoryId = categoryDoc._id;
      existing.featured = featured;
      existing.isAvailable = isAvailable;
    } else {
      const body: unknown = await request.json();
      const parsed = productUpdateSchema.safeParse(body);
      if (!parsed.success) {
        return handleApiError(parsed.error, "Invalid product update data.");
      }

      const data = parsed.data;

      if (data.categoryId !== undefined) {
        const categoryDoc = await Category.findById(data.categoryId)
          .select("_id")
          .lean();
        if (!categoryDoc) {
          return fail("Selected category does not exist.", 400, {
            categoryId: "Please select a valid category.",
          });
        }
        existing.categoryId = categoryDoc._id;
      }

      if (data.name !== undefined && data.name !== existing.name) {
        existing.name = data.name;
        existing.slug = await generateUniqueSlug(
          Product,
          data.name,
          parsedId.data
        );
      }

      if (data.description !== undefined) {
        existing.description = data.description;
      }
      if (data.price !== undefined) {
        existing.price = data.price;
      }
      if (data.image !== undefined && data.image !== existing.image) {
        existing.image = data.image;
        existing.imagePublicId = null;
        if (previousPublicId) {
          shouldAttemptOldImageCleanup = true;
          cleanupReason = "switched-to-local-asset";
        }
      }
      if (data.featured !== undefined) {
        existing.featured = data.featured;
      }
      if (data.isAvailable !== undefined) {
        existing.isAvailable = data.isAvailable;
      }
    }

    await existing.save();

    // MongoDB update succeeded: clear rollback handle before cleaning up old asset
    newlyUploadedPublicId = null;

    if (shouldAttemptOldImageCleanup && previousPublicId) {
      await safeDeleteCloudinaryImageIfUnused(previousPublicId, cleanupReason);
    }

    await existing.populate("categoryId", "name slug");

    revalidatePath("/");
    revalidatePath("/menu");

    return ok(
      serializeProduct(existing.toObject()),
      "Product updated successfully"
    );
  } catch (error) {
    if (newlyUploadedPublicId) {
      await safeDeleteCloudinaryImageIfUnused(
        newlyUploadedPublicId,
        "rollback-failed-product-update"
      );
    }

    if (error instanceof CloudinaryConfigError) {
      return fail(
        "Cloudinary image upload is not configured on the server yet.",
        500
      );
    }

    if (error instanceof CloudinaryServiceError) {
      return fail(error.message, 502);
    }

    return handleApiError(error, "Unable to update product.");
  }
}

/**
 * DELETE /api/admin/products/[id]
 * Deletes the product from MongoDB first, then safely removes any unreferenced
 * Cloudinary image (preserving local project assets and shared images).
 */
export async function DELETE(
  _request: NextRequest,
  context: RouteContext<"/api/admin/products/[id]">
) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const parsedId = objectIdSchema.safeParse(id);
    if (!parsedId.success) {
      return fail("Invalid product identifier.", 400);
    }

    await connectToDatabase();

    const existing = await Product.findById(parsedId.data)
      .select("imagePublicId")
      .lean();

    if (!existing) {
      return fail("Product not found.", 404);
    }

    await Product.findByIdAndDelete(parsedId.data);

    if (existing.imagePublicId) {
      await safeDeleteCloudinaryImageIfUnused(
        existing.imagePublicId,
        "deleted-product"
      );
    }

    revalidatePath("/");
    revalidatePath("/menu");

    return ok({ id: parsedId.data }, "Product deleted successfully");
  } catch (error) {
    return handleApiError(error, "Unable to delete product.");
  }
}
