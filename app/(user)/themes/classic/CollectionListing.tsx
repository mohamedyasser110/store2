"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCatalog } from "../../../lib/catalog";
import { ProductCard } from "./ProductCard";

type SortKey = "featured" | "price-asc" | "price-desc";

const SORT_LABEL: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
};

export function CollectionListing({
  title,
  sectionName,
}: {
  title: string;
  sectionName: string;
}) {
  const { sections, products } = useCatalog();
  const [sort, setSort] = useState<SortKey>("featured");

  const section = sections.find(
    (s) => s.name.toLowerCase() === sectionName.toLowerCase()
  );
  const sectionId = section?.id ?? null;

  const filtered = useMemo(() => {
    const visible =
      sectionId === null
        ? []
        : products.filter((p) => p.sectionId === sectionId);
    if (sort === "price-asc") {
      return [...visible].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-desc") {
      return [...visible].sort((a, b) => b.price - a.price);
    }
    return visible;
  }, [products, sectionId, sort]);

  return (
    <main className="c-page c-shop-wrap">
      <div className="c-shop">
        <header className="c-shop__head">
          <h1 className="c-shop__title">{title}</h1>
          <p className="c-shop__lead">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
        </header>

        <div className="c-collection__row">
          <p className="c-shop__lead">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>

          <div className="c-shop__sort">
            <label className="c-shop__sort-label" htmlFor="collection-sort">
              Sort
            </label>
            <div className="c-shop__select">
              <select
                id="collection-sort"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
              >
                {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORT_LABEL[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="c-shop__empty">
            <p>No products in this collection yet.</p>
            <Link className="c-lookbook__cta" href="/shop">
              Shop all products
            </Link>
          </div>
        ) : (
          <div className="c-shop__grid">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}