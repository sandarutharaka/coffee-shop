import mongoose, {
  Schema,
  type Document,
  type Model,
  type Types,
} from "mongoose";

export interface IProduct extends Document {
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: Types.ObjectId;
  image: string;
  imagePublicId?: string | null;
  featured: boolean;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, "Product name is required."],
      trim: true,
      minlength: [2, "Product name must be at least 2 characters."],
      maxlength: [100, "Product name cannot exceed 100 characters."],
    },
    slug: {
      type: String,
      required: [true, "Product slug is required."],
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Product description is required."],
      trim: true,
      minlength: [8, "Description must be at least 8 characters."],
      maxlength: [500, "Description cannot exceed 500 characters."],
    },
    price: {
      type: Number,
      required: [true, "Price is required."],
      validate: {
        validator: (value: number) => Number.isFinite(value) && value > 0,
        message: "Price must be a valid positive finite number in LKR.",
      },
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Category is required."],
    },
    image: {
      type: String,
      required: [true, "Product image URL or path is required."],
      trim: true,
    },
    imagePublicId: {
      type: String,
      trim: true,
      default: null,
    },
    featured: {
      type: Boolean,
      default: false,
    },
    isAvailable: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index({ isAvailable: 1, featured: 1 });
productSchema.index({ categoryId: 1 });
productSchema.index({ imagePublicId: 1 }, { sparse: true });

export const Product: Model<IProduct> =
  (mongoose.models.Product as Model<IProduct> | undefined) ??
  mongoose.model<IProduct>("Product", productSchema);
