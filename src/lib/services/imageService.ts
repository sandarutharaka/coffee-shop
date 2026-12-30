import {
  CLOUDINARY_CUSTOMERS_FOLDER,
  CloudinaryConfigError,
  type CloudinaryUploadResult,
  destroyCloudinaryImage,
  uploadImageBufferToCloudinary,
} from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/db";
import { ImageCleanup } from "@/models/ImageCleanup";
import { Product } from "@/models/Product";

export async function uploadProductImageBuffer(
  buffer: Buffer
): Promise<CloudinaryUploadResult> {
  return uploadImageBufferToCloudinary(buffer);
}

export async function uploadCustomerAvatarBuffer(
  buffer: Buffer
): Promise<CloudinaryUploadResult> {
  return uploadImageBufferToCloudinary(buffer, {
    folder: CLOUDINARY_CUSTOMERS_FOLDER,
    prefix: "avatar",
  });
}

async function recordPendingCleanup(
  publicId: string,
  reason: string,
  errorMessage: string
): Promise<void> {
  try {
    await connectToDatabase();
    await ImageCleanup.findOneAndUpdate(
      { publicId },
      {
        $set: {
          reason,
          lastError: errorMessage.slice(0, 450),
          resolved: false,
        },
        $inc: { attempts: 1 },
      },
      { upsert: true }
    );
  } catch {
    // Avoid failing primary request if cleanup tracking write also encounters an error
  }
}

/**
 * Deletes a Cloudinary asset ONLY if no existing product in MongoDB still references it.
 * If Cloudinary deletion fails, persists an ImageCleanup record for safe retry.
 */
export async function safeDeleteCloudinaryImageIfUnused(
  publicId: string | null | undefined,
  reason: string
): Promise<{ deleted: boolean; skippedReason?: string }> {
  const trimmed = publicId?.trim();
  if (!trimmed) {
    return { deleted: false, skippedReason: "no-public-id" };
  }

  try {
    await connectToDatabase();
    const referenceCount = await Product.countDocuments({
      imagePublicId: trimmed,
    });

    if (referenceCount > 0) {
      return { deleted: false, skippedReason: "still-referenced" };
    }

    await destroyCloudinaryImage(trimmed);

    // Mark any prior pending cleanup item as resolved if present
    await ImageCleanup.updateOne(
      { publicId: trimmed },
      { $set: { resolved: true } }
    ).catch(() => {});

    return { deleted: true };
  } catch (error) {
    const message =
      error instanceof CloudinaryConfigError
        ? "Cloudinary credentials missing during cleanup"
        : error instanceof Error
        ? error.message
        : "Unknown cleanup error";

    await recordPendingCleanup(trimmed, reason, message);
    return { deleted: false, skippedReason: "cleanup-queued" };
  }
}
