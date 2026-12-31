"use client";

import { useMemo, useState } from "react";
import { useCatalog } from "../../../lib/catalog";
import { ProductCard } from "./ProductCard";

type SectionFilter = number | "all";
type SortKey = "featured" | "price-asc" | "price-desc";

const SORT_LABEL: Record<SortKey, string> = {
  featured: "Featured",
  "price-asc": "Price: Low to High",
  "price-desc": "Price: High to Low",
};

export function ShopListing({
  title,
  defaultSectionName,
}: {
  title: string;
  defaultSectionName?: string;
}) {
  const { sections, products } = useCatalog();
  const [touched, setTouched] = useState(false);
  const [sectionFilter, setSectionFilter] = useState<SectionFilter>("all");
  const [sort, setSort] = useState<SortKey>("featured");

  const counts = useMemo(() => {
    const map = new Map<number, number>();
    for (const product of products) {
      if (product.sectionId !== null) {
        map.set(product.sectionId, (map.get(product.sectionId) ?? 0) + 1);
      }
    }
    return map;
  }, [products]);

  const activeSection = useMemo<SectionFilter>(() => {
    if (touched) return sectionFilter;
    if (!defaultSectionName) return "all";
    const match = sections.find(
      (s) => s.name.toLowerCase() === defaultSectionName.toLowerCase()
    );
    return match ? match.id : "all";
  }, [touched, sectionFilter, sections, defaultSectionName]);

  const filtered = useMemo(() => {
    const visible =
      activeSection === "all"
        ? products
        : products.filter((p) => p.sectionId === activeSection);
    if (sort === "price-asc") {
      return [...visible].sort((a, b) => a.price - b.price);
    }
    if (sort === "price-desc") {
      return [...visible].sort((a, b) => b.price - a.price);
    }
    return visible;
  }, [products, activeSection, sort]);

  const pickSection = (id: SectionFilter) => {
    setTouched(true);
    setSectionFilter(id);
  };

  return (
    <main className="c-page c-shop-wrap">
      <div className="c-shop">
        <header className="c-shop__head">
          <h1 className="c-shop__title">{title}</h1>
          <p className="c-shop__lead">
            {filtered.length} {filtered.length === 1 ? "product" : "products"}
          </p>
        </header>

        <div className="c-shop__toolbar">
          <div className="c-shop__cats" role="list" aria-label="Filter by category">
            <button
              type="button"
              className={`c-shop__cat${activeSection === "all" ? " c-shop__cat--active" : ""}`}
              onClick={() => pickSection("all")}
            >
              All
            </button>
            {sections.map((section) => {
              const count = counts.get(section.id) ?? 0;
              if (count === 0) return null;
              return (
                <button
                  key={section.id}
                  type="button"
                  className={`c-shop__cat${
                    activeSection === section.id ? " c-shop__cat--active" : ""
                  }`}
                  onClick={() => pickSection(section.id)}
                >
                  {section.name}
                </button>
              );
            })}
          </div>

          <div className="c-shop__sort">
            <label className="c-shop__sort-label" htmlFor="shop-sort">
              Sort
            </label>
            <div className="c-shop__select">
              <select
                id="shop-sort"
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
            <p>No products in this category yet.</p>
            <button
              type="button"
              className="c-lookbook__cta"
              onClick={() => pickSection("all")}
            >
              View all products
            </button>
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