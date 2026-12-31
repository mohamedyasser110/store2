"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "noviq_wishlist";

let ids: number[] = [];
let hydrated = false;
const EMPTY: number[] = [];
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function subscribeWishlist(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function hydrateWishlist() {
  if (hydrated) return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        ids = parsed.map(Number).filter((n) => Number.isFinite(n));
      }
    }
  } catch {
    /* ignore bad data */
  }
  emit();
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* private mode */
  }
}

export function getWishlistIds(): number[] {
  return ids;
}

export function getWishlistCount(): number {
  return ids.length;
}

export function isWishlisted(productId: number): boolean {
  return ids.includes(productId);
}

export function toggleWishlist(productId: number) {
  ids = ids.includes(productId)
    ? ids.filter((id) => id !== productId)
    : [...ids, productId];
  persist();
  emit();
}

export function removeFromWishlist(productId: number) {
  ids = ids.filter((id) => id !== productId);
  persist();
  emit();
}

export function useWishlistIds(): number[] {
  return useSyncExternalStore(subscribeWishlist, getWishlistIds, () => EMPTY);
}

export function useWishlistCount(): number {
  return useSyncExternalStore(subscribeWishlist, getWishlistCount, () => 0);
}