import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalThis.mongooseCache) {
  globalThis.mongooseCache = cached;
}

function resolveDbName(uri: string): string | undefined {
  try {
    const normalized = uri.replace(/^mongodb(\+srv)?:\/\//, "https://");
    const parsed = new URL(normalized);
    const pathDb = parsed.pathname.replace(/^\//, "").trim();
    return pathDb.length > 0 ? undefined : "coffee-shop";
  } catch {
    return "coffee-shop";
  }
}

/**
 * Reusable server-side MongoDB Atlas connection helper.
 * Caches the Mongoose connection across Next.js hot reloads and serverless invocations.
 */
export async function connectToDatabase(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error(
      "MONGODB_URI environment variable is missing. Configure it in .env.local before accessing the database."
    );
  }

  if (!cached.promise) {
    const dbName = resolveDbName(uri);
    cached.promise = mongoose
      .connect(uri, {
        ...(dbName ? { dbName } : {}),
        bufferCommands: false,
      })
      .catch((error) => {
        cached.promise = null;
        throw error;
      });
  }

  cached.conn = await cached.promise;
  return cached.conn;
}
