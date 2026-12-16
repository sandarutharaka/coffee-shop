import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IOpeningHour {
  days: string;
  hours: string;
}

export interface ISettings extends Document {
  key: string;
  businessName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  openingHours: IOpeningHour[];
  instagramUrl: string;
  facebookUrl: string;
  createdAt: Date;
  updatedAt: Date;
}

const openingHourSchema = new Schema<IOpeningHour>(
  {
    days: { type: String, required: true, trim: true, maxlength: 80 },
    hours: { type: String, required: true, trim: true, maxlength: 80 },
  },
  { _id: false }
);

const settingsSchema = new Schema<ISettings>(
  {
    key: {
      type: String,
      default: "primary",
      unique: true,
      required: true,
    },
    businessName: {
      type: String,
      required: [true, "Business name is required."],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, "Business email is required."],
      trim: true,
      lowercase: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: [true, "Telephone number is required."],
      trim: true,
      maxlength: 40,
    },
    addressLine1: {
      type: String,
      required: [true, "Address line 1 is required."],
      trim: true,
      maxlength: 160,
    },
    addressLine2: {
      type: String,
      trim: true,
      default: "",
      maxlength: 160,
    },
    openingHours: {
      type: [openingHourSchema],
      default: [],
    },
    instagramUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 250,
    },
    facebookUrl: {
      type: String,
      trim: true,
      default: "",
      maxlength: 250,
    },
  },
  {
    timestamps: true,
  }
);

export const Settings: Model<ISettings> =
  (mongoose.models.Settings as Model<ISettings> | undefined) ??
  mongoose.model<ISettings>("Settings", settingsSchema);
