export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
}

export interface CategoryInput {
  name: string;
  description: string;
}
