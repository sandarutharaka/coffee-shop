import crypto from "node:crypto";
import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_PRODUCTS_FOLDER = "coffee-shop/products";
export const CLOUDINARY_CUSTOMERS_FOLDER = "coffee-shop/customers";

export class CloudinaryConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CloudinaryConfigError";
  }
}

export class CloudinaryServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CloudinaryServiceError";
  }
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

function getCloudinaryCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new CloudinaryConfigError(
      "Cloudinary image service is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET on the server."
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function getConfiguredCloudinary() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return cloudinary;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

/**
 * Uploads a validated image Buffer to Cloudinary inside the specified folder
 * using a unique generated identifier and returns the exact secure URL and public ID.
 */
export async function uploadImageBufferToCloudinary(
  buffer: Buffer,
  options?: { folder?: string; prefix?: string }
): Promise<CloudinaryUploadResult> {
  const client = getConfiguredCloudinary();
  const folder = options?.folder ?? CLOUDINARY_PRODUCTS_FOLDER;
  const prefix = options?.prefix ?? "coffee";
  const uniqueId = `${prefix}-${crypto.randomUUID()}`;

  return new Promise<CloudinaryUploadResult>((resolve, reject) => {
    const uploadStream = client.uploader.upload_stream(
      {
        folder,
        asset_folder: folder,
        public_id: uniqueId,
        resource_type: "image",
        overwrite: false,
        use_filename: false,
        unique_filename: false,
      },
      (error, result) => {
        if (error || !result?.secure_url || !result.public_id) {
          reject(
            new CloudinaryServiceError(
              "Image upload to Cloudinary failed. Please try again."
            )
          );
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
        });
      }
    );

    uploadStream.end(buffer);
  });
}

/**
 * Deletes an image asset from Cloudinary by its stored `publicId`.
 * Treats already-missing assets ("not found") as cleanly resolved.
 */
export async function destroyCloudinaryImage(publicId: string): Promise<void> {
  const trimmed = publicId.trim();
  if (!trimmed) return;

  const client = getConfiguredCloudinary();

  let result: { result?: string } | undefined;
  try {
    result = (await client.uploader.destroy(trimmed, {
      resource_type: "image",
      invalidate: true,
    })) as { result?: string };
  } catch {
    throw new CloudinaryServiceError(
      "Unable to remove the image from Cloudinary."
    );
  }

  const outcome = result?.result;
  if (outcome !== "ok" && outcome !== "not found") {
    throw new CloudinaryServiceError(
      "Cloudinary did not confirm image deletion."
    );
  }
}
