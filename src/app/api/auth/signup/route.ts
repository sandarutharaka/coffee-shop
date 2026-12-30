import bcrypt from "bcryptjs";
import { connection, type NextRequest } from "next/server";
import { created, fail, formatZodErrors, handleApiError } from "@/lib/api-response";
import { signIn } from "@/lib/auth";
import {
  CloudinaryConfigError,
  CloudinaryServiceError,
  destroyCloudinaryImage,
} from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { uploadCustomerAvatarBuffer } from "@/lib/services/imageService";
import { customerSignUpSchema } from "@/lib/validations/auth";
import { validateUploadedImageFile } from "@/lib/validations/image";
import { User } from "@/models/User";

function getTextField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * POST /api/auth/signup
 * Public customer registration endpoint.
 * Validates all fields, optionally uploads profile picture to Cloudinary,
 * hashes password with bcrypt, enforces role="customer", and creates a session.
 */
export async function POST(request: NextRequest) {
  await connection();

  const clientIp = getClientIp(request);
  const rateLimit = checkRateLimit(`signup:${clientIp}`, 10, 15 * 60 * 1000);
  if (!rateLimit.allowed) {
    return fail(
      `Too many registration attempts. Please try again in ${rateLimit.retryAfterSeconds} seconds.`,
      429
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Invalid form submission.", 400);
  }

  const parsed = customerSignUpSchema.safeParse({
    name: getTextField(formData, "name"),
    email: getTextField(formData, "email"),
    password: getTextField(formData, "password"),
    confirmPassword: getTextField(formData, "confirmPassword"),
    address: getTextField(formData, "address"),
    phoneNumber: getTextField(formData, "phoneNumber"),
  });

  if (!parsed.success) {
    return fail(
      "Validation failed. Please check the highlighted fields.",
      400,
      formatZodErrors(parsed.error)
    );
  }

  const { name, email, password, address, phoneNumber } = parsed.data;

  // Validate optional profile picture before hitting DB / Cloudinary
  const profilePictureEntry = formData.get("profilePicture");
  let validatedImageBuffer: Buffer | null = null;

  if (profilePictureEntry !== null && profilePictureEntry !== "") {
    if (!(profilePictureEntry instanceof File)) {
      return fail("Invalid profile picture upload.", 400, {
        profilePicture: "Please select a valid image file.",
      });
    }

    if (profilePictureEntry.size > 0) {
      const imageValidation = await validateUploadedImageFile(profilePictureEntry);
      if (!imageValidation.valid) {
        return fail(imageValidation.message, imageValidation.status, {
          profilePicture: imageValidation.message,
        });
      }
      validatedImageBuffer = imageValidation.buffer;
    }
  }

  let uploadedPublicId: string | undefined;

  try {
    await connectToDatabase();

    const existing = await User.findOne({ email }).select("_id").lean();
    if (existing) {
      return fail("An account with this email address already exists.", 409, {
        email: "This email address is already registered.",
      });
    }

    let profilePictureUrl: string | undefined;
    if (validatedImageBuffer) {
      const uploaded = await uploadCustomerAvatarBuffer(validatedImageBuffer);
      profilePictureUrl = uploaded.url;
      uploadedPublicId = uploaded.publicId;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Role is strictly assigned on the server — never read from request input
    const createdUser = await User.create({
      name,
      email,
      passwordHash,
      address,
      phoneNumber,
      role: "customer",
      ...(profilePictureUrl ? { profilePicture: profilePictureUrl } : {}),
      ...(uploadedPublicId ? { profilePicturePublicId: uploadedPublicId } : {}),
    });

    // Establish an authenticated Auth.js HTTP-only session cookie
    await signIn("credentials", {
      email: createdUser.email,
      password,
      redirect: false,
    });

    return created(
      {
        user: {
          id: String(createdUser._id),
          name: createdUser.name,
          email: createdUser.email,
          profilePicture: createdUser.profilePicture ?? null,
          address: createdUser.address,
          phoneNumber: createdUser.phoneNumber,
          role: createdUser.role,
          createdAt: createdUser.createdAt.toISOString(),
        },
      },
      "Customer account created successfully."
    );
  } catch (error) {
    if (uploadedPublicId) {
      await destroyCloudinaryImage(uploadedPublicId).catch(() => {});
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return fail("An account with this email address already exists.", 409, {
        email: "This email address is already registered.",
      });
    }

    if (error instanceof CloudinaryConfigError) {
      return fail(
        "Image upload service is not configured on the server.",
        500
      );
    }

    if (error instanceof CloudinaryServiceError) {
      return fail(error.message, 502);
    }

    return handleApiError(
      error,
      "Unable to complete registration right now. Please try again."
    );
  }
}
