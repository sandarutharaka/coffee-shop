import { z } from "zod";

export const contactSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Please enter your full name (at least 2 characters).")
      .max(100, "Full name cannot exceed 100 characters."),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .max(120, "Email address is too long."),
    subject: z
      .string()
      .trim()
      .min(2, "Please enter a subject.")
      .max(150, "Subject cannot exceed 150 characters."),
    message: z
      .string()
      .trim()
      .min(10, "Message must be at least 10 characters long.")
      .max(2000, "Message cannot exceed 2000 characters."),
    // Simple honeypot field to reject automated bots silently
    website: z.string().max(0).optional(),
  })
  .strict();
