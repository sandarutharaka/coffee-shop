import { z } from "zod";

export const categoryCreateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters.")
      .max(60, "Category name cannot exceed 60 characters."),
    description: z
      .string()
      .trim()
      .max(300, "Description cannot exceed 300 characters.")
      .default(""),
  })
  .strict();

export const categoryUpdateSchema = categoryCreateSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide a category name or description to update.",
  });
