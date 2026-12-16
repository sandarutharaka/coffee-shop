export type DefaultProductCategory =
  | "Hot Coffee"
  | "Iced Coffee"
  | "Specialty Drinks"
  | "Tea"
  | "Desserts";

/**
 * Allows built-in category literals as well as custom categories
 * created by the admin in the dashboard.
 */
export type ProductCategory = DefaultProductCategory | (string & {});

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  categoryId: string;
  category: ProductCategory;
  image: string;
  imagePublicId?: string | null;
  featured: boolean;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProductInput {
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image: string;
  imagePublicId?: string | null;
  featured: boolean;
  isAvailable: boolean;
}
