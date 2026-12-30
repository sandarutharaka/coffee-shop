"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useSession } from "next-auth/react";
import { apiRequest } from "@/lib/api-client";
import type { CartContextValue, CartItem, CartToast } from "@/types/cart";
import type { Product } from "@/types/product";

const MAX_ITEM_QUANTITY = 99;
const emptySubscribe = () => () => {};

function clampQuantity(qty: number): number {
  if (!Number.isFinite(qty) || qty < 1) return 1;
  return Math.min(MAX_ITEM_QUANTITY, Math.floor(qty));
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, status: sessionStatus } = useSession();
  const isCustomer =
    sessionStatus === "authenticated" && session?.user?.role === "customer";

  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Guest in-memory items (no localStorage) or server-hydrated items for logged-in customers
  const [items, setItems] = useState<CartItem[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<CartToast[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const toggleCart = useCallback(() => setIsCartOpen((prev) => !prev), []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<CartToast, "id">) => {
    const id = `cart-toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const syncCartWithCatalog = useCallback(async () => {
    if (!isCustomer) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const payload = await apiRequest<{ items: CartItem[] }>("/api/cart");
      setItems(payload.items);
    } catch {
      setSyncError("Unable to load your saved cart right now.");
    } finally {
      setIsSyncing(false);
    }
  }, [isCustomer]);

  // Load MongoDB cart when authenticated as customer; clear when signed out
  useEffect(() => {
    if (sessionStatus === "loading") return;
    let cancelled = false;

    queueMicrotask(() => {
      if (cancelled) return;
      if (isCustomer) {
        void syncCartWithCatalog();
      } else {
        setItems([]);
        setSyncError(null);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [sessionStatus, isCustomer, syncCartWithCatalog]);

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (!product.isAvailable) {
        pushToast({
          title: `${product.name} is currently unavailable`,
          tone: "warning",
        });
        return;
      }

      const safeQty = clampQuantity(quantity);

      // Optimistic UI update
      setItems((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = clampQuantity(updated[idx].quantity + safeQty);
          updated[idx] = {
            ...updated[idx],
            unitPrice: product.price,
            quantity: nextQty,
            subtotal: product.price * nextQty,
            isAvailable: true,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            image: product.image,
            category: product.category,
            unitPrice: product.price,
            storedPrice: product.price,
            priceChanged: false,
            quantity: safeQty,
            subtotal: product.price * safeQty,
            isAvailable: true,
          },
        ];
      });

      pushToast({
        title: `${product.name} added to your cart!`,
        message: safeQty > 1 ? `Quantity: ${safeQty}` : undefined,
        tone: "success",
        showViewCart: true,
      });

      if (isCustomer) {
        void apiRequest<{ items: CartItem[] }>("/api/cart", {
          method: "POST",
          body: JSON.stringify({ productId: product.id, quantity: safeQty }),
        })
          .then((payload) => {
            setItems(payload.items);
          })
          .catch(() => {
            setSyncError("Could not sync cart update to database.");
          });
      }
    },
    [isCustomer, pushToast]
  );

  const removeFromCart = useCallback(
    (productId: string) => {
      let removedName = "Item";
      setItems((prev) => {
        const target = prev.find((i) => i.productId === productId);
        if (target) removedName = target.name;
        return prev.filter((item) => item.productId !== productId);
      });

      pushToast({
        title: `${removedName} removed from your cart`,
        tone: "info",
      });

      if (isCustomer) {
        void apiRequest<{ items: CartItem[] }>("/api/cart", {
          method: "DELETE",
          body: JSON.stringify({ productId }),
        })
          .then((payload) => {
            setItems(payload.items);
          })
          .catch(() => {
            setSyncError("Could not sync item removal to database.");
          });
      }
    },
    [isCustomer, pushToast]
  );

  const updateQuantity = useCallback(
    (productId: string, quantity: number) => {
      const safeQty = clampQuantity(quantity);

      setItems((prev) =>
        prev.map((item) =>
          item.productId === productId
            ? {
                ...item,
                quantity: safeQty,
                subtotal: item.isAvailable ? item.unitPrice * safeQty : 0,
              }
            : item
        )
      );

      if (isCustomer) {
        void apiRequest<{ items: CartItem[] }>("/api/cart", {
          method: "PATCH",
          body: JSON.stringify({ productId, quantity: safeQty }),
        })
          .then((payload) => {
            setItems(payload.items);
          })
          .catch(() => {
            setSyncError("Could not sync quantity update to database.");
          });
      }
    },
    [isCustomer]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    pushToast({
      title: "Your cart has been cleared",
      tone: "info",
    });

    if (isCustomer) {
      void apiRequest<{ items: CartItem[] }>("/api/cart", {
        method: "DELETE",
      }).catch(() => {
        setSyncError("Could not clear database cart.");
      });
    }
  }, [isCustomer, pushToast]);

  const getCartCount = useCallback(() => {
    return items.reduce(
      (sum, item) => (item.isAvailable ? sum + item.quantity : sum),
      0
    );
  }, [items]);

  const getCartSubtotal = useCallback(() => {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      isSyncing,
      syncError,
      toasts,
      isCartOpen,
      openCart,
      closeCart,
      toggleCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartCount,
      getCartSubtotal,
      syncCartWithCatalog,
      dismissToast,
    }),
    [
      items,
      isHydrated,
      isSyncing,
      syncError,
      toasts,
      isCartOpen,
      openCart,
      closeCart,
      toggleCart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      getCartCount,
      getCartSubtotal,
      syncCartWithCatalog,
      dismissToast,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return ctx;
}
