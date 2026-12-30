import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { UserRole } from "@/types/user";

export interface IUser extends Document {
  name: string;
  profilePicture?: string;
  profilePicturePublicId?: string;
  email: string;
  passwordHash: string;
  address?: string;
  phoneNumber?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."],
      maxlength: [80, "Name cannot exceed 80 characters."],
    },
    profilePicture: {
      type: String,
      trim: true,
      default: undefined,
    },
    profilePicturePublicId: {
      type: String,
      trim: true,
      select: false,
      default: undefined,
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [120, "Email address cannot exceed 120 characters."],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Invalid email format."],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required."],
      select: false,
    },
    address: {
      type: String,
      trim: true,
      maxlength: [300, "Address cannot exceed 300 characters."],
      required: [
        function (this: IUser) {
          return this.role === "customer";
        },
        "Address is required.",
      ],
    },
    phoneNumber: {
      type: String,
      trim: true,
      maxlength: [25, "Phone number is too long."],
      required: [
        function (this: IUser) {
          return this.role === "customer";
        },
        "Phone number is required.",
      ],
    },
    role: {
      type: String,
      enum: ["admin", "customer"],
      default: "customer",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1, createdAt: -1 });

export const User: Model<IUser> =
  (mongoose.models.User as Model<IUser> | undefined) ??
  mongoose.model<IUser>("User", userSchema);
