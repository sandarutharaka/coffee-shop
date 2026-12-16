import { z } from "zod";
import { isApprovedLocalImagePath } from "@/lib/images";

export const objectIdSchema = z
  .string()
  .trim()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid identifier format.");

export const productBaseFieldsSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Product name must be at least 2 characters.")
      .max(100, "Product name cannot exceed 100 characters."),
    description: z
      .string()
      .trim()
      .min(8, "Description must be at least 8 characters.")
      .max(500, "Description cannot exceed 500 characters."),
    price: z
      .number({ message: "Price must be a valid number." })
      .finite("Price must be a finite number.")
      .positive("Price must be greater than 0 LKR.")
      .max(1000000, "Price is unusually large."),
    categoryId: objectIdSchema,
    featured: z.boolean().default(false),
    isAvailable: z.boolean().default(true),
  })
  .strict();

export const productCreateSchema = productBaseFieldsSchema
  .extend({
    image: z
      .string()
      .trim()
      .refine(
        isApprovedLocalImagePath,
        "Image must reference an approved local product asset under /assets/images/."
      ),
  })
  .strict();

export const productUpdateSchema = productCreateSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one valid field must be provided for update.",
  });

export const publicProductsQuerySchema = z.object({
  category: z.string().trim().max(80).optional(),
  search: z.string().trim().max(100).optional(),
  featured: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(50),
  sort: z
    .enum(["recent", "name-asc", "price-asc", "price-desc"])
    .default("recent"),
});

export const adminProductsQuerySchema = z.object({
  category: z.string().trim().max(80).optional(),
  search: z.string().trim().max(100).optional(),
  availability: z.enum(["all", "available", "unavailable"]).default("all"),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  sort: z
    .enum(["recent", "name-asc", "price-asc", "price-desc"])
    .default("recent"),
});
