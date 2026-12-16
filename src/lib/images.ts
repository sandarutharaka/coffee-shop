/**
 * Approved local product & café image paths in `public/assets/images/`.
 * Storing only validated local asset paths prevents temporary blob URLs or large
 * Base64 strings from entering MongoDB until cloud object storage is integrated.
 */
export const APPROVED_LOCAL_IMAGES = [
  { label: "Espresso", src: "/assets/images/espresso.jpg" },
  { label: "Espresso Alt", src: "/assets/images/espresso-alt.jpg" },
  { label: "Cappuccino", src: "/assets/images/product-cappuccino.jpg" },
  { label: "Café Latte", src: "/assets/images/product-latte.jpg" },
  { label: "Iced Coffee", src: "/assets/images/product-iced-coffee.jpg" },
  { label: "Flat White", src: "/assets/images/flat-white.jpg" },
  { label: "Mocha", src: "/assets/images/mocha.jpg" },
  { label: "Matcha Latte", src: "/assets/images/matcha-latte.jpg" },
  { label: "Ceylon Tea", src: "/assets/images/tea-cup.jpg" },
  { label: "Espresso Tart", src: "/assets/images/dessert-tart.jpg" },
  { label: "Morning Pastry", src: "/assets/images/pastry.jpg" },
  { label: "Artisanal Croissant", src: "/assets/images/about-hero.jpg" },
  { label: "Brewing Pour", src: "/assets/images/process-brewing.jpg" },
  { label: "Café Interior", src: "/assets/images/cafe-interior.jpg" },
] as const;

export const APPROVED_IMAGE_PATH_SET: ReadonlySet<string> = new Set(
  APPROVED_LOCAL_IMAGES.map((item) => item.src)
);

export const PLACEHOLDER_PRODUCT_IMAGE = "/assets/images/espresso.jpg";

export function isApprovedLocalImagePath(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed.startsWith("/assets/images/")) return false;
  if (trimmed.includes("..") || trimmed.startsWith("data:") || trimmed.startsWith("blob:")) {
    return false;
  }
  return APPROVED_IMAGE_PATH_SET.has(trimmed);
}
