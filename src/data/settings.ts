import { siteConfig } from "@/data/siteConfig";
import type { BusinessSettings } from "@/types/settings";

/**
 * Initial business settings seeded directly from `siteConfig` and used as a
 * safe fallback until `GET /api/settings` completes.
 */
export const initialBusinessSettings: BusinessSettings = {
  shopName: siteConfig.brand.name,
  email: siteConfig.contact.email,
  phone: siteConfig.contact.phone,
  addressLine1: siteConfig.contact.addressLine1,
  addressLine2: siteConfig.contact.addressLine2,
  openingHours: siteConfig.contact.hours.map((entry) => ({ ...entry })),
  instagramUrl: siteConfig.social.instagram,
  facebookUrl: siteConfig.social.facebook,
  updatedAt: "2026-01-01T08:00:00.000Z",
};
