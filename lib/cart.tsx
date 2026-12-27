"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { CartItem, Product } from "@/models";

export interface CartContextValue {
  items: CartItem[];
  count: number;
  /** Sum of the listed retailer prices of the bag items (BDT). Not a checkout total. */
  subtotal: number;
  total: number;
  addItem: (productId: string, size: string, color: string, qty?: number) => void;
  /**
   * Move an existing bag line to a different size (e.g. giving a size to an
   * item that was added without one). If a line with the target size already
   * exists, quantities are merged so no duplicate entry is created.
   */
  changeSize: (productId: string, fromSize: string, color: string, toSize: string) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQty: (productId: string, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  addingItem: string | null;
  setAddingItem: (id: string | null) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const STORAGE_KEY = "vanta-cart";
const EMPTY: CartItem[] = [];

function isValidItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Partial<CartItem>;
  return (
    typeof item.productId === "string" &&
    typeof item.size === "string" &&
    typeof item.color === "string" &&
    typeof item.quantity === "number" &&
    item.quantity > 0
  );
}

function readStorage(): CartItem[] {
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY;
    return parsed
      .filter(isValidItem)
      .map((item) => ({ ...item, selectedImageIndex: 0 }));
  } catch {
    return EMPTY;
  }
}

function saveStorage(items: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

/**
 * Tiny module-level store backed by localStorage, consumed through
 * useSyncExternalStore so hydration stays consistent and the bag persists
 * across reloads without setState-in-effect.
 */
let snapshot: CartItem[] | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartItem[] {
  if (snapshot === null) snapshot = readStorage();
  return snapshot;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function commit(next: CartItem[]) {
  snapshot = next;
  saveStorage(next);
  listeners.forEach((listener) => listener());
}

function update(updater: (prev: CartItem[]) => CartItem[]) {
  commit(updater(getSnapshot()));
}

export function CartProvider({
  children,
  products,
}: {
  children: React.ReactNode;
  products?: Product[];
}) {
  const rawItems = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [addingItem, setAddingItem] = useState<string | null>(null);

  const validIds = useMemo(
    () => (products ? new Set(products.map((p) => p.id)) : null),
    [products]
  );

  // Prune items whose product no longer exists in the catalog
  // (e.g. entries left over from the earlier mock catalog).
  useEffect(() => {
    if (!validIds) return;
    const current = getSnapshot();
    if (current.some((item) => !validIds.has(item.productId))) {
      commit(current.filter((item) => validIds.has(item.productId)));
    }
  }, [validIds, rawItems]);

  const items = useMemo(
    () => (validIds ? rawItems.filter((item) => validIds.has(item.productId)) : rawItems),
    [rawItems, validIds]
  );

  const addItem = useCallback(
    (productId: string, size: string, color: string, qty = 1) => {
      update((prev) => {
        const existing = prev.find(
          (i) => i.productId === productId && i.size === size && i.color === color
        );
        if (existing) {
          return prev.map((i) =>
            i.productId === productId && i.size === size && i.color === color
              ? { ...i, quantity: i.quantity + qty }
              : i
          );
        }
        return [...prev, { productId, size, color, quantity: qty, selectedImageIndex: 0 }];
      });
    },
    []
  );

  const changeSize = useCallback(
    (productId: string, fromSize: string, color: string, toSize: string) => {
      if (!toSize || toSize === fromSize) return;
      update((prev) => {
        const source = prev.find(
          (i) => i.productId === productId && i.size === fromSize && i.color === color
        );
        if (!source) return prev;
        const target = prev.find(
          (i) => i.productId === productId && i.size === toSize && i.color === color
        );
        if (target) {
          return prev
            .filter((i) => i !== source)
            .map((i) => (i === target ? { ...i, quantity: i.quantity + source.quantity } : i));
        }
        return prev.map((i) => (i === source ? { ...i, size: toSize } : i));
      });
    },
    []
  );

  const removeItem = useCallback(
    (productId: string, size: string, color: string) => {
      update((prev) =>
        prev.filter(
          (i) => !(i.productId === productId && i.size === size && i.color === color)
        )
      );
    },
    []
  );

  const updateQty = useCallback(
    (productId: string, size: string, color: string, qty: number) => {
      update((prev) =>
        prev.map((i) =>
          i.productId === productId && i.size === size && i.color === color
            ? { ...i, quantity: Math.max(1, qty) }
            : i
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => commit([]), []);

  const count = items.reduce((s, i) => s + i.quantity, 0);

  const subtotal = items.reduce((s, i) => {
    const p = products?.find((x) => x.id === i.productId);
    return s + (p ? p.price * i.quantity : 0);
  }, 0);

  const total = subtotal;

  return (
    <CartContext.Provider
      value={{ items, count, subtotal, total, addItem, changeSize, removeItem, updateQty, clearCart, addingItem, setAddingItem }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
