import type { Category as CategoryDto } from "@/types/category";
import type { AdminCustomer } from "@/types/customer";
import type { Product as ProductDto } from "@/types/product";
import type { BusinessSettings } from "@/types/settings";

interface RawCategoryDoc {
  _id: unknown;
  name: string;
  slug: string;
  description?: string;
  createdAt?: Date | string;
}

interface RawPopulatedCategory {
  _id: unknown;
  name?: string;
}

interface RawProductDoc {
  _id: unknown;
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: unknown | RawPopulatedCategory;
  image: string;
  imagePublicId?: string | null;
  featured?: boolean;
  isAvailable?: boolean;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

interface RawSettingsDoc {
  businessName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  openingHours?: Array<{ days: string; hours: string }>;
  instagramUrl?: string;
  facebookUrl?: string;
  updatedAt?: Date | string;
}

function toIsoString(value: Date | string | undefined): string {
  if (!value) return new Date(0).toISOString();
  return value instanceof Date ? value.toISOString() : String(value);
}

export function serializeCategory(doc: RawCategoryDoc): CategoryDto {
  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description ?? "",
    createdAt: toIsoString(doc.createdAt),
  };
}

export function serializeProduct(
  doc: RawProductDoc,
  categoryNameFallback = "Coffee"
): ProductDto {
  const populatedCategory =
    typeof doc.categoryId === "object" &&
    doc.categoryId !== null &&
    "_id" in doc.categoryId
      ? (doc.categoryId as RawPopulatedCategory)
      : null;

  const categoryId = populatedCategory
    ? String(populatedCategory._id)
    : String(doc.categoryId);

  const categoryName =
    populatedCategory?.name ?? categoryNameFallback;

  return {
    id: String(doc._id),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: doc.price,
    categoryId,
    category: categoryName,
    image: doc.image,
    imagePublicId: doc.imagePublicId ?? null,
    featured: Boolean(doc.featured),
    isAvailable: Boolean(doc.isAvailable),
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}

export function serializeSettings(doc: RawSettingsDoc): BusinessSettings {
  return {
    shopName: doc.businessName,
    email: doc.email,
    phone: doc.phone,
    addressLine1: doc.addressLine1,
    addressLine2: doc.addressLine2 ?? "",
    openingHours: (doc.openingHours ?? []).map((slot) => ({
      days: slot.days,
      hours: slot.hours,
    })),
    instagramUrl: doc.instagramUrl ?? "",
    facebookUrl: doc.facebookUrl ?? "",
    updatedAt: toIsoString(doc.updatedAt),
  };
}

interface RawCustomerDoc {
  _id: unknown;
  name: string;
  email: string;
  profilePicture?: string | null;
  phoneNumber?: string;
  address?: string;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export function serializeCustomer(doc: RawCustomerDoc): AdminCustomer {
  const id = String(doc._id);
  return {
    _id: id,
    id,
    name: doc.name,
    email: doc.email,
    profilePicture: doc.profilePicture ?? null,
    phoneNumber: doc.phoneNumber ?? "",
    address: doc.address ?? "",
    role: "customer",
    createdAt: toIsoString(doc.createdAt),
    updatedAt: toIsoString(doc.updatedAt),
  };
}
