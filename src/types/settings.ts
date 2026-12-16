import type { BusinessHoursEntry } from "@/data/siteConfig";

export interface BusinessSettings {
  shopName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  openingHours: BusinessHoursEntry[];
  instagramUrl: string;
  facebookUrl: string;
  updatedAt: string;
}
