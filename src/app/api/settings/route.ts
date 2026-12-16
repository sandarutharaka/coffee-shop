import { connection } from "next/server";
import { initialBusinessSettings } from "@/data/settings";
import { handleApiError, ok } from "@/lib/api-response";
import { connectToDatabase } from "@/lib/db";
import { serializeSettings } from "@/lib/serializers";
import { Settings } from "@/models/Settings";

/**
 * GET /api/settings
 * Public read-only endpoint returning public business info (never secrets or SMTP credentials).
 */
export async function GET() {
  await connection();

  try {
    await connectToDatabase();
    const doc = await Settings.findOne({ key: "primary" }).lean();

    const data = doc ? serializeSettings(doc) : initialBusinessSettings;
    return ok(data, "Business settings retrieved");
  } catch (error) {
    return handleApiError(error, "Unable to retrieve business settings.");
  }
}
