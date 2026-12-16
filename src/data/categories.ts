import type { Category } from "@/types/category";

/**
 * Initial coffee shop menu categories.
 * Used to seed the browser localStorage mock store on first visit.
 * Will be replaced by `GET /api/categories` when MongoDB is connected.
 */
export const initialCategories: Category[] = [
  {
    id: "cat-hot-coffee",
    name: "Hot Coffee",
    slug: "hot-coffee",
    description:
      "Classic espresso extractions and velvety steamed-milk preparations served warm.",
    createdAt: "2026-01-01T08:00:00.000Z",
  },
  {
    id: "cat-iced-coffee",
    name: "Iced Coffee",
    slug: "iced-coffee",
    description:
      "Slow-steeped cold brews and chilled layered espresso drinks over ice.",
    createdAt: "2026-01-02T08:00:00.000Z",
  },
  {
    id: "cat-specialty-drinks",
    name: "Specialty Drinks",
    slug: "specialty-drinks",
    description:
      "House-crafted infusions blending single-origin espresso with botanicals and spices.",
    createdAt: "2026-01-03T08:00:00.000Z",
  },
  {
    id: "cat-tea",
    name: "Tea",
    slug: "tea",
    description:
      "Highland single-estate Ceylon teas and ceremonial stone-ground matcha.",
    createdAt: "2026-01-04T08:00:00.000Z",
  },
  {
    id: "cat-desserts",
    name: "Desserts",
    slug: "desserts",
    description:
      "Artisanal tarts and morning pastries baked fresh to pair with espresso.",
    createdAt: "2026-01-05T08:00:00.000Z",
  },
];
