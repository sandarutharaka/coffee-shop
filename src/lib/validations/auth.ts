import { z } from "zod";

/**
 * Validates Sri Lankan phone numbers (e.g. 0771234567, +94771234567, 0112345678)
 * as well as standard international E.164 numbers (+ followed by 7-15 digits).
 */
export function isValidPhoneNumber(raw: string): boolean {
  const cleaned = raw.trim().replace(/[\s\-().]/g, "");
  if (!cleaned) return false;

  // Sri Lankan mobile (07X XXXXXXX) or landline (0XX XXXXXXX)
  if (/^0[1-9]\d{8}$/.test(cleaned)) {
    return true;
  }

  // Sri Lankan international (+947XXXXXXXX or +94XXXXXXXXX)
  if (/^\+94[1-9]\d{8}$/.test(cleaned)) {
    return true;
  }

  // General international E.164 format (+countrycode + number, 7 to 15 digits)
  if (/^\+[1-9]\d{6,14}$/.test(cleaned)) {
    return true;
  }

  return false;
}

export function normalizePhoneNumber(raw: string): string {
  return raw.trim().replace(/\s+/g, " ");
}

export const signInSchema = z
  .object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address."),
    password: z
      .string()
      .min(6, "Password must be at least 6 characters.")
      .max(128, "Password is too long."),
  })
  .strict();

export const customerSignUpSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters.")
      .max(80, "Full name cannot exceed 80 characters."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(120, "Email address cannot exceed 120 characters.")
      .email("Please enter a valid email address."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(128, "Password cannot exceed 128 characters.")
      .refine(
        (val) => /[A-Z]/.test(val) && /[a-z]/.test(val) && /\d/.test(val),
        "Password must include at least one uppercase letter, one lowercase letter, and one number."
      ),
    confirmPassword: z
      .string()
      .min(1, "Please confirm your password."),
    address: z
      .string()
      .trim()
      .min(5, "Please enter a complete delivery or residential address.")
      .max(300, "Address cannot exceed 300 characters."),
    phoneNumber: z
      .string()
      .trim()
      .min(1, "Phone number is required.")
      .max(25, "Phone number is too long.")
      .refine(
        isValidPhoneNumber,
        "Please enter a valid Sri Lankan (e.g. 077 123 4567) or international phone number."
      )
      .transform(normalizePhoneNumber),
  })
  .strict()
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type CustomerSignUpInput = z.infer<typeof customerSignUpSchema>;
