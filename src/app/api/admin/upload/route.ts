import { connection, type NextRequest } from "next/server";
import { created, fail } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import {
  CloudinaryConfigError,
  CloudinaryServiceError,
} from "@/lib/cloudinary";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { uploadProductImageBuffer } from "@/lib/services/imageService";
import { validateUploadedImageFile } from "@/lib/validations/image";

/**
 * POST /api/admin/upload
 * Protected admin endpoint for uploading a validated product image to Cloudinary.
 */
export async function POST(request: NextRequest) {
  await connection();

  const { user, errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(
    `upload:${user.id}:${clientIp}`,
    20,
    15 * 60 * 1000
  );
  if (!rateLimit.allowed) {
    return fail(
      `Too many image uploads in a short period. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
      429
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Invalid multipart form data payload.", 400);
  }

  const file = formData.get("file");
  const validation = await validateUploadedImageFile(file);
  if (!validation.valid) {
    return fail(validation.message, validation.status);
  }

  try {
    const uploaded = await uploadProductImageBuffer(validation.buffer);

    return created(
      {
        url: uploaded.url,
        publicId: uploaded.publicId,
        width: uploaded.width,
        height: uploaded.height,
        format: uploaded.format,
      },
      "Image uploaded successfully"
    );
  } catch (error) {
    if (error instanceof CloudinaryConfigError) {
      return fail(
        "Image upload service is not configured on the server yet.",
        500
      );
    }

    if (error instanceof CloudinaryServiceError) {
      return fail(error.message, 502);
    }

    return fail("Unexpected error while uploading product image.", 500);
  }
}
