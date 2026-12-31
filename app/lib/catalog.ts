"use client";

import { useCallback, useEffect, useState } from "react";

export const CATALOG_EVENT = "noviq-catalog-changed";
const BACKEND_BASE = "/api/backend";

export type Section = {
  id: number;
  name: string;
  sortOrder: number;
};

export type Product = {
  id: number;
  sectionId: number | null;
  name: string;
  type: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sizes: string;
  image: string;
  gallery: string[];
  sizeGuideImage: string;
  sortOrder: number;
};

export type SectionInput = { name: string; sortOrder: number };
export type ProductInput = {
  sectionId: number | null;
  name: string;
  type: string;
  description: string;
  price: number;
  compareAtPrice: number | null;
  sizes: string;
  image: string;
  gallery: string[];
  sizeGuideImage: string;
  sortOrder: number;
};

function announce() {
  window.dispatchEvent(new Event(CATALOG_EVENT));
}

export async function fetchSections(signal?: AbortSignal): Promise<Section[]> {
  const res = await fetch(`${BACKEND_BASE}/sections.php`, {
    signal,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Sections request failed (${res.status})`);
  const body = (await res.json()) as { success: boolean; sections?: Section[] };
  return body.success && body.sections ? body.sections : [];
}

export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const res = await fetch(`${BACKEND_BASE}/products.php`, {
    signal,
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Products request failed (${res.status})`);
  const body = (await res.json()) as { success: boolean; products?: Product[] };
  return body.success && body.products ? body.products : [];
}

async function mutate<T>(url: string, payload: Record<string, unknown>): Promise<T> {
  const res = await fetch(url, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return (await res.json()) as T;
}

export async function createSection(input: SectionInput): Promise<Section[]> {
  const body = await mutate<{ success: boolean; sections: Section[] }>(
    `${BACKEND_BASE}/sections.php`,
    { action: "create", ...input }
  );
  announce();
  return body.sections ?? [];
}

export async function updateSection(id: number, input: SectionInput): Promise<Section[]> {
  const body = await mutate<{ success: boolean; sections: Section[] }>(
    `${BACKEND_BASE}/sections.php`,
    { action: "update", id, ...input }
  );
  announce();
  return body.sections ?? [];
}

export async function deleteSection(id: number): Promise<Section[]> {
  const body = await mutate<{ success: boolean; sections: Section[] }>(
    `${BACKEND_BASE}/sections.php`,
    { action: "delete", id }
  );
  announce();
  return body.sections ?? [];
}

export async function createProduct(input: ProductInput): Promise<Product[]> {
  const body = await mutate<{ success: boolean; products: Product[] }>(
    `${BACKEND_BASE}/products.php`,
    { action: "create", ...input }
  );
  announce();
  return body.products ?? [];
}

export async function updateProduct(id: number, input: ProductInput): Promise<Product[]> {
  const body = await mutate<{ success: boolean; products: Product[] }>(
    `${BACKEND_BASE}/products.php`,
    { action: "update", id, ...input }
  );
  announce();
  return body.products ?? [];
}

export async function deleteProduct(id: number): Promise<Product[]> {
  const body = await mutate<{ success: boolean; products: Product[] }>(
    `${BACKEND_BASE}/products.php`,
    { action: "delete", id }
  );
  announce();
  return body.products ?? [];
}

export function useCatalog() {
  const [sections, setSections] = useState<Section[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    return Promise.all([fetchSections(), fetchProducts()])
      .then(([nextSections, nextProducts]) => {
        setSections(nextSections);
        setProducts(nextProducts);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchSections(controller.signal), fetchProducts(controller.signal)])
      .then(([nextSections, nextProducts]) => {
        setSections(nextSections);
        setProducts(nextProducts);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    const apply = () => {
      refresh();
    };
    window.addEventListener(CATALOG_EVENT, apply);
    window.addEventListener("storage", apply);
    return () => {
      controller.abort();
      window.removeEventListener(CATALOG_EVENT, apply);
      window.removeEventListener("storage", apply);
    };
  }, [refresh]);

  return { sections, products, loading, refresh };
}
