import mongoose, { Schema, type Document, type Model } from "mongoose";

/**
 * Persistent queue for Cloudinary assets whose deletion failed after a
 * MongoDB product update/delete so they can be safely retried later.
 */
export interface IImageCleanup extends Document {
  publicId: string;
  reason: string;
  attempts: number;
  lastError: string;
  resolved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const imageCleanupSchema = new Schema<IImageCleanup>(
  {
    publicId: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    attempts: {
      type: Number,
      default: 1,
      min: 1,
    },
    lastError: {
      type: String,
      default: "",
      maxlength: 500,
    },
    resolved: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const ImageCleanup: Model<IImageCleanup> =
  (mongoose.models.ImageCleanup as Model<IImageCleanup> | undefined) ??
  mongoose.model<IImageCleanup>("ImageCleanup", imageCleanupSchema);
