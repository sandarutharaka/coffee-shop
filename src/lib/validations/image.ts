export const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAX_IMAGE_SIZE_LABEL = "3 MB";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type SupportedImageFormat = "jpeg" | "png" | "webp";

export type ImageValidationResult =
  | {
      valid: true;
      buffer: Buffer;
      format: SupportedImageFormat;
      mimeType: string;
    }
  | {
      valid: false;
      status: 400 | 413;
      message: string;
    };

/**
 * Inspects leading file magic bytes so spoofed MIME types or misleading
 * extensions (e.g., SVG/HTML/PDF renamed to .jpg) are rejected safely.
 */
export function inspectImageMagicBytes(
  buffer: Buffer
): SupportedImageFormat | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "png";
  }

  // WebP: "RIFF" (0..3) + "WEBP" (8..11)
  const riff = buffer.subarray(0, 4).toString("ascii");
  const webp = buffer.subarray(8, 12).toString("ascii");
  if (riff === "RIFF" && webp === "WEBP") {
    return "webp";
  }

  return null;
}

function formatMatchesDeclaredMime(
  detected: SupportedImageFormat,
  declaredMime: string
): boolean {
  if (detected === "jpeg") {
    return declaredMime === "image/jpeg" || declaredMime === "image/jpg";
  }
  if (detected === "png") {
    return declaredMime === "image/png";
  }
  if (detected === "webp") {
    return declaredMime === "image/webp";
  }
  return false;
}

export async function validateUploadedImageFile(
  file: unknown
): Promise<ImageValidationResult> {
  if (!(file instanceof File) || file.size === 0) {
    return {
      valid: false,
      status: 400,
      message: "Please select a valid image file to upload.",
    };
  }

  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      status: 413,
      message: `Image exceeds the maximum allowed size of ${MAX_IMAGE_SIZE_LABEL}.`,
    };
  }

  const declaredMime = file.type.toLowerCase().trim();
  if (
    !ALLOWED_IMAGE_MIME_TYPES.includes(
      declaredMime as (typeof ALLOWED_IMAGE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      status: 400,
      message: "Unsupported file type. Only JPEG, PNG, and WebP images are allowed.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length === 0) {
    return {
      valid: false,
      status: 400,
      message: "Uploaded image file is empty.",
    };
  }

  if (buffer.length > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      status: 413,
      message: `Image exceeds the maximum allowed size of ${MAX_IMAGE_SIZE_LABEL}.`,
    };
  }

  const detected = inspectImageMagicBytes(buffer);
  if (!detected || !formatMatchesDeclaredMime(detected, declaredMime)) {
    return {
      valid: false,
      status: 400,
      message:
        "File content does not match a supported JPEG, PNG, or WebP image.",
    };
  }

  return {
    valid: true,
    buffer,
    format: detected,
    mimeType: declaredMime,
  };
}
