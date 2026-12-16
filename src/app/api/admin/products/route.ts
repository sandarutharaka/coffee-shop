import { revalidatePath } from "next/cache";
import { connection, type NextRequest } from "next/server";
import { created, fail, handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import {
  CloudinaryConfigError,
  CloudinaryServiceError,
} from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/db";
import { isApprovedLocalImagePath } from "@/lib/images";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeProduct } from "@/lib/serializers";
import {
  safeDeleteCloudinaryImageIfUnused,
  uploadProductImageBuffer,
} from "@/lib/services/imageService";
import { escapeRegex, generateUniqueSlug } from "@/lib/slug";
import { validateUploadedImageFile } from "@/lib/validations/image";
import {
  adminProductsQuerySchema,
  productBaseFieldsSchema,
  productCreateSchema,
} from "@/lib/validations/product";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";

function parseBooleanFormValue(value: FormDataEntryValue | null): boolean {
  return value === "true" || value === "1";
}

/**
 * GET /api/admin/products
 * Protected endpoint returning all products (available and unavailable) with filters & pagination.
 */
export async function GET(request: NextRequest) {
  await connection();

  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = adminProductsQuerySchema.safeParse(rawParams);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid query parameters.");
    }

    const { category, search, availability, page, limit, sort } = parsed.data;

    await connectToDatabase();

    const filter: Record<string, unknown> = {};

    if (availability === "available") {
      filter.isAvailable = true;
    } else if (availability === "unavailable") {
      filter.isAvailable = false;
    }

    if (category && category !== "all") {
      if (/^[a-fA-F0-9]{24}$/.test(category)) {
        filter.categoryId = category;
      } else {
        const catDoc = await Category.findOne({ slug: category.toLowerCase() })
          .select("_id")
          .lean();
        if (!catDoc) {
          return ok(
            { items: [], total: 0, page, limit, totalPages: 1 },
            "Admin products retrieved"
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

    return ok(
      {
        items: docs.map((doc) => serializeProduct(doc)),
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      "Admin products retrieved"
    );
  } catch (error) {
    return handleApiError(error, "Unable to load products.");
  }
}

/**
 * POST /api/admin/products
 * Protected endpoint to create a new product in MongoDB.
 * Supports multipart/form-data (uploading a validated image to Cloudinary) as well as
 * JSON payloads referencing approved local assets.
 */
export async function POST(request: NextRequest) {
  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const contentType = request.headers.get("content-type") ?? "";
  let uploadedPublicId: string | null = null;

  try {
    await connectToDatabase();

    let name: string;
    let description: string;
    let price: number;
    let categoryId: string;
    let featured: boolean;
    let isAvailable: boolean;
    let imageUrl: string;
    let imagePublicId: string | null = null;
    let pendingFile: File | null = null;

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
        return handleApiError(parsedFields.error, "Invalid product details.");
      }

      ({ name, description, price, categoryId, featured, isAvailable } =
        parsedFields.data);

      const fileEntry = formData.get("file");
      const localImageEntry = String(formData.get("image") ?? "").trim();

      if (fileEntry instanceof File && fileEntry.size > 0) {
        pendingFile = fileEntry;
        imageUrl = "";
      } else if (isApprovedLocalImagePath(localImageEntry)) {
        imageUrl = localImageEntry;
      } else {
        return fail(
          "Please upload an image file or choose an approved local coffee image.",
          400,
          {
            image:
              "Please select a JPEG, PNG, or WebP image file or an approved local asset.",
          }
        );
      }
    } else {
      const body: unknown = await request.json();
      const parsed = productCreateSchema.safeParse(body);
      if (!parsed.success) {
        return handleApiError(parsed.error, "Invalid product details.");
      }

      ({
        name,
        description,
        price,
        categoryId,
        featured,
        isAvailable,
        image: imageUrl,
      } = parsed.data);
    }

    // Verify category exists BEFORE uploading anything to Cloudinary
    const categoryDoc = await Category.findById(categoryId).select("name").lean();
    if (!categoryDoc) {
      return fail("Selected category does not exist.", 400, {
        categoryId: "Please select a valid category.",
      });
    }

    if (pendingFile) {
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

      const fileValidation = await validateUploadedImageFile(pendingFile);
      if (!fileValidation.valid) {
        return fail(fileValidation.message, fileValidation.status, {
          image: fileValidation.message,
        });
      }

      const uploaded = await uploadProductImageBuffer(fileValidation.buffer);
      imageUrl = uploaded.url;
      imagePublicId = uploaded.publicId;
      uploadedPublicId = uploaded.publicId;
    }

    const slug = await generateUniqueSlug(Product, name);

    const createdDoc = await Product.create({
      name,
      slug,
      description,
      price,
      categoryId,
      image: imageUrl,
      imagePublicId,
      featured,
      isAvailable,
    });

    // Clear rollback handle now that MongoDB persistence succeeded
    uploadedPublicId = null;

    revalidatePath("/");
    revalidatePath("/menu");

    return created(
      serializeProduct(
        {
          ...createdDoc.toObject(),
          categoryId: { _id: categoryId, name: categoryDoc.name },
        },
        categoryDoc.name
      ),
      "Product created successfully"
    );
  } catch (error) {
    if (uploadedPublicId) {
      await safeDeleteCloudinaryImageIfUnused(
        uploadedPublicId,
        "rollback-failed-product-create"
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

    return handleApiError(error, "Unable to create product.");
  }
}
