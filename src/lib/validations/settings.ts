import { z } from "zod";

const optionalHttpUrl = z
  .string()
  .trim()
  .max(250, "URL cannot exceed 250 characters.")
  .refine(
    (value) => {
      if (!value) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    "Please enter a valid URL starting with http:// or https://"
  );

export const openingHourSchema = z
  .object({
    days: z.string().trim().min(1, "Days label is required.").max(80),
    hours: z.string().trim().min(1, "Opening hours are required.").max(80),
  })
  .strict();

export const settingsUpdateSchema = z
  .object({
    shopName: z
      .string()
      .trim()
      .min(2, "Coffee shop name is required.")
      .max(100, "Coffee shop name cannot exceed 100 characters."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid business email address.")
      .max(120),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid telephone number.")
      .max(40),
    addressLine1: z
      .string()
      .trim()
      .min(3, "Street address is required.")
      .max(160),
    addressLine2: z.string().trim().max(160).default(""),
    openingHours: z
      .array(openingHourSchema)
      .min(1, "Provide at least one opening hours entry.")
      .max(7),
    instagramUrl: optionalHttpUrl.default(""),
    facebookUrl: optionalHttpUrl.default(""),
  })
  .strict();
