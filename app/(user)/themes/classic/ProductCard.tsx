"use client";

import { useState } from "react";
import Link from "next/link";
import type { Product } from "../../../lib/catalog";
import { resolveMedia, useSettings } from "../../../lib/settings";
import { addToCart, openCart } from "../../../lib/cart";
import {
  removeFromWishlist,
  toggleWishlist,
  useWishlistIds,
} from "../../../lib/wishlist";
import { ProductPrice } from "./ProductPrice";
import { burstHearts } from "./HeartsBurst";
import { CloseIcon, HeartIcon } from "./icons";

export function ProductCard({
  product,
  link = true,
  wishButton = "toggle",
}: {
  product: Product;
  link?: boolean;
  wishButton?: "toggle" | "remove";
}) {
  const settings = useSettings();
  const wishlistIds = useWishlistIds();
  const active = wishlistIds.includes(product.id);
  const sizes = (product.sizes || "")
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [heartPop, setHeartPop] = useState(false);

  const gallery = Array.isArray(product.gallery) ? product.gallery : [];
  const hoverImage =
    gallery.find((img) => img !== product.image) || gallery[0] || "";

  const handleAdd = () => {
    if (sizes.length > 0 && !selectedSize) {
      setSizeError(true);
      return;
    }
    addToCart({
      productId: product.id,
      size: selectedSize,
      name: product.name,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      image: product.image ?? "",
      qty: 1,
    });
    burstHearts({ count: 9 });
    openCart();
  };

  const handleWishlist = () => {
    if (wishButton === "remove") {
      removeFromWishlist(product.id);
      return;
    }
    const adding = !active;
    setHeartPop(adding);
    if (adding) {
      window.setTimeout(() => setHeartPop(false), 650);
    }
    toggleWishlist(product.id);
    if (adding) burstHearts({ count: 6, spread: 70 });
  };

  return (
    <div className="card-wrapper">
      <div className="card card--product">
        <div className="card__media">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="card__image"
              src={resolveMedia(product.image)}
              alt={product.name}
              loading="lazy"
            />
          ) : (
            <div className="card__image card__image--placeholder" />
          )}
          {hoverImage && hoverImage !== product.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              className="card__image card__image--hover"
              src={resolveMedia(hoverImage)}
              alt=""
              loading="lazy"
            />
          )}
          <button
            type="button"
            className={
              wishButton === "remove" || active
                ? `card__wishlist card__wishlist--active${heartPop ? " card__wishlist--pop" : ""}`
                : `card__wishlist${heartPop ? " card__wishlist--pop" : ""}`
            }
            onClick={handleWishlist}
            aria-label={`Toggle ${product.name} in wishlist`}
          >
            {wishButton === "remove" ? (
              <CloseIcon size={16} />
            ) : (
              <HeartIcon size={17} />
            )}
          </button>
        </div>
        <div className="card__content">
          <div className="card__information">
            <h3 className="card__heading">
              {link ? (
                <Link
                  className="card__link full-unstyled-link"
                  href={`/product/${product.id}`}
                >
                  {product.name}
                </Link>
              ) : (
                product.name
              )}
            </h3>
            {product.description && (
              <p className="card__desc">{product.description}</p>
            )}
            <ProductPrice
              price={product.price}
              compareAtPrice={product.compareAtPrice}
            />
            {sizes.length > 0 && (
              <div className="card__sizes">
                <span className="card__sizes-label">Size</span>
                {sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    className={`card__sizes-item${
                      selectedSize === size ? " card__sizes-item--active" : ""
                    }`}
                    onClick={() => {
                      setSelectedSize((current) =>
                        current === size ? "" : size
                      );
                      setSizeError(false);
                    }}
                    aria-pressed={selectedSize === size}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
            {sizeError && (
              <p className="card__sizes-error">{"Select a size"}</p>
            )}
          </div>
          <button type="button" className="card__add" onClick={handleAdd}>
            {settings.cart.addToCart}
          </button>
        </div>
      </div>
    </div>
  );
}