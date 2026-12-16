import { revalidatePath } from "next/cache";
import type { NextRequest } from "next/server";
import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guards";
import { connectToDatabase } from "@/lib/db";
import { serializeSettings } from "@/lib/serializers";
import { settingsUpdateSchema } from "@/lib/validations/settings";
import { Settings } from "@/models/Settings";

/**
 * PATCH /api/admin/settings
 * Protected admin endpoint to update public business information.
 */
export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAdmin();
  if (errorResponse) return errorResponse;

  try {
    const body: unknown = await request.json();
    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return handleApiError(parsed.error, "Invalid business settings.");
    }

    const data = parsed.data;
    await connectToDatabase();

    const updated = await Settings.findOneAndUpdate(
      { key: "primary" },
      {
        $set: {
          key: "primary",
          businessName: data.shopName,
          email: data.email,
          phone: data.phone,
          addressLine1: data.addressLine1,
          addressLine2: data.addressLine2,
          openingHours: data.openingHours,
          instagramUrl: data.instagramUrl,
          facebookUrl: data.facebookUrl,
        },
      },
      { upsert: true, new: true }
    ).lean();

    revalidatePath("/");
    revalidatePath("/contact");

    return ok(
      serializeSettings(updated!),
      "Business settings saved successfully"
    );
  } catch (error) {
    return handleApiError(error, "Unable to update business settings.");
  }
}
