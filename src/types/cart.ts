import type { Product } from "@/types/product";

export interface StoredCartEntry {
  productId: string;
  quantity: number;
  snapshot: {
    name: string;
    image: string;
    price: number;
    category: string;
  };
}

export interface CartItem {
  productId: string;
  name: string;
  image: string;
  category: string;
  unitPrice: number;
  storedPrice: number;
  priceChanged: boolean;
  quantity: number;
  subtotal: number;
  isAvailable: boolean;
}

export interface CartToast {
  id: string;
  title: string;
  message?: string;
  tone: "success" | "info" | "warning" | "error";
  showViewCart?: boolean;
}

export interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  isSyncing: boolean;
  syncError: string | null;
  toasts: CartToast[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getCartCount: () => number;
  getCartSubtotal: () => number;
  syncCartWithCatalog: () => Promise<void>;
  dismissToast: (id: string) => void;
}
