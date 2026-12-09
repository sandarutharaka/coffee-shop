export type ProductCategory =
  | "Hot Coffee"
  | "Iced Coffee"
  | "Specialty Drinks"
  | "Tea"
  | "Desserts";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  image: string;
  featured: boolean;
}
