"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useCatalog } from "../../../lib/catalog";
import { hydrateCart } from "../../../lib/cart";
import { hydrateWishlist, useWishlistIds } from "../../../lib/wishlist";
import { ProductCard } from "./ProductCard";
import { HeartIcon } from "./icons";

export function ClassicWishlist() {
  const ids = useWishlistIds();
  const { products } = useCatalog();

  useEffect(() => {
    hydrateCart();
    hydrateWishlist();
  }, []);

  const items = products.filter((product) => ids.includes(product.id));

  return (
    <main className="c-page c-wishlist-wrap">
      <div className="c-wishlist">
        <header className="c-wishlist__head">
          <h1 className="c-wishlist__title">Wishlist</h1>
          <p className="c-wishlist__count">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </header>

        {items.length === 0 ? (
          <div className="c-wishlist__empty">
            <span className="c-cart__empty-icon">
              <HeartIcon size={30} />
            </span>
            <p className="c-wishlist__empty-title">Your wishlist is empty</p>
            <p className="c-wishlist__empty-text">
              Tap the heart on any product to save it here.
            </p>
            <Link className="c-cart__continue" href="/">
              Start shopping
            </Link>
          </div>
        ) : (
          <div className="c-wishlist__grid">
            {items.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                link={false}
                wishButton="remove"
              />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}