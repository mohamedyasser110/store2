"use client";

import { useEffect, useRef } from "react";
import { useCatalog } from "../../../lib/catalog";
import { ProductCard } from "./ProductCard";

export function ClassicProducts() {
  const { sections, products } = useCatalog();
  const innerRef = useRef<HTMLDivElement | null>(null);
  const ready = sections.length > 0 && products.length > 0;

  useEffect(() => {
    if (!ready) return;
    const grids = Array.from(
      innerRef.current?.querySelectorAll<HTMLElement>(".c-products__grid") ?? []
    );
    const reduced =
      typeof window.matchMedia !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof IntersectionObserver === "undefined") {
      grids.forEach((grid) => grid.classList.add("is-inview"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-inview");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    grids.forEach((grid) => io.observe(grid));
    return () => io.disconnect();
  }, [ready]);

  const grouped = sections
    .map((section) => ({
      section,
      items: products.filter((product) => product.sectionId === section.id),
    }))
    .filter((group) => group.items.length > 0);

  if (grouped.length === 0) return null;

  return (
    <section className="c-products" id="shop">
      <div className="c-products__inner" ref={innerRef}>
        {grouped.map(({ section, items }) => (
          <div className="c-products__section" key={section.id}>
            <div className="c-products__head">
              <h2 className="c-products__title">{section.name}</h2>
              <span className="c-products__rule" />
            </div>
            <div className="c-products__grid">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}