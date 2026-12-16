import { connection } from "next/server";
import { connectToDatabase } from "@/lib/db";
import { fail, ok } from "@/lib/api-response";

/**
 * Development database health-check endpoint.
 * Never exposes connection strings, hostnames, or credentials.
 */
export async function GET() {
  await connection();

  try {
    const mongooseInstance = await connectToDatabase();
    const readyState = mongooseInstance.connection.readyState;

    if (readyState !== 1) {
      return fail("Database connection is not ready.", 503);
    }

    return ok(
      {
        status: "connected",
        database: "configured",
      },
      "Database health check passed"
    );
  } catch (error) {
    const isMissingEnv =
      error instanceof Error &&
      error.message.includes("MONGODB_URI environment variable is missing");

    return fail(
      isMissingEnv
        ? "Database connection string is not configured."
        : "Unable to connect to the database.",
      500
    );
  }
}
