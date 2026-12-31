"use client";

import { useSyncExternalStore } from "react";

export type CartItem = {
  key: string;
  productId: number;
  size: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  image: string;
  qty: number;
};

export function lineKey(productId: number, size: string): string {
  return `${productId}:${size}`;
}

const STORAGE_KEY = "noviq_cart";
const DISCOUNT_KEY = "noviq_cart_discount";

let items: CartItem[] = [];
let appliedDiscount: string | null = null;
let isOpen = false;
let hydrated = false;
const EMPTY: CartItem[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeCart(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* private mode */
  }
}

function persistDiscount() {
  try {
    if (appliedDiscount) {
      localStorage.setItem(DISCOUNT_KEY, appliedDiscount);
    } else {
      localStorage.removeItem(DISCOUNT_KEY);
    }
  } catch {
    /* private mode */
  }
}

export function hydrateCart() {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const normalized = parsed.map((item) => {
          const productId = Number(item?.productId) || 0;
          const size = String(item?.size ?? "");
          return {
            key: lineKey(productId, size),
            productId,
            size,
            name: String(item?.name ?? ""),
            price: Number(item?.price) || 0,
            compareAtPrice:
              item?.compareAtPrice !== null && item?.compareAtPrice !== undefined
                ? Number(item.compareAtPrice) || 0
                : null,
            image: String(item?.image ?? ""),
            qty: Math.max(1, Number(item?.qty) || 1),
          };
        });
        items = normalized.filter(
          (item) =>
            item.size !== "" ||
            !normalized.some(
              (other) =>
                other.productId === item.productId && other.size !== ""
            )
        );
      }
    }
    const discount = localStorage.getItem(DISCOUNT_KEY);
    if (discount) appliedDiscount = discount;
  } catch {
    /* ignore bad data */
  }
  emit();
}

export function getCartItems(): CartItem[] {
  return items;
}

export function getCartOpen(): boolean {
  return isOpen;
}

export function getCartCount(): number {
  return items.reduce((n, i) => n + i.qty, 0);
}

export function getCartTotal(): number {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

export function openCart() {
  isOpen = true;
  emit();
}

export function closeCart() {
  isOpen = false;
  emit();
}

export function toggleCart() {
  isOpen = !isOpen;
  emit();
}

export function addToCart(item: Omit<CartItem, "key">) {
  const key = lineKey(item.productId, item.size);
  const existing = items.find((i) => i.key === key);
  if (existing) {
    items = items.map((i) =>
      i.key === key ? { ...i, qty: i.qty + item.qty } : i
    );
  } else {
    items = [...items, { ...item, key }];
  }
  persist();
  emit();
}

export function setCartQty(key: string, qty: number) {
  if (qty <= 0) {
    items = items.filter((i) => i.key !== key);
  } else {
    items = items.map((i) => (i.key === key ? { ...i, qty } : i));
  }
  persist();
  emit();
}

export function removeFromCart(key: string) {
  items = items.filter((i) => i.key !== key);
  persist();
  emit();
}

export function clearCart() {
  items = [];
  appliedDiscount = null;
  persist();
  persistDiscount();
  emit();
}

export function getAppliedDiscount(): string | null {
  return appliedDiscount;
}

export function applyDiscount(code: string) {
  appliedDiscount = code;
  persistDiscount();
  emit();
}

export function removeDiscount() {
  appliedDiscount = null;
  persistDiscount();
  emit();
}

export function useAppliedDiscount(): string | null {
  return useSyncExternalStore(subscribeCart, getAppliedDiscount, () => null);
}

export function useCartItems(): CartItem[] {
  return useSyncExternalStore(subscribeCart, getCartItems, () => EMPTY);
}

export function useCartOpen(): boolean {
  return useSyncExternalStore(subscribeCart, getCartOpen, () => false);
}

export function useCartCount(): number {
  return useSyncExternalStore(subscribeCart, getCartCount, () => 0);
}

export function useCartTotal(): number {
  return useSyncExternalStore(subscribeCart, getCartTotal, () => 0);
}