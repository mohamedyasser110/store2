"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCatalog } from "../../../lib/catalog";
import { useSettings, resolveMedia } from "../../../lib/settings";
import { addToCart, openCart } from "../../../lib/cart";
import { toggleWishlist, useWishlistIds } from "../../../lib/wishlist";
import { burstHearts } from "./HeartsBurst";
import { formatPrice } from "../../../lib/format";
import { ProductCard } from "./ProductCard";
import { CartIcon, HeartIcon } from "./icons";

export function ClassicProductPage({ productId }: { productId: number }) {
  const settings = useSettings();
  const product = settings.product;
  const { products, sections } = useCatalog();
  const wishlistIds = useWishlistIds();

  const item = products.find((p) => p.id === productId);
  const active = wishlistIds.includes(productId);

  const sizes = (item?.sizes || "")
    .split(",")
    .map((size) => size.trim())
    .filter(Boolean);
  const [selectedSize, setSelectedSize] = useState("");
  const [sizeError, setSizeError] = useState(false);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [openDesc, setOpenDesc] = useState(true);
  const [openReviews, setOpenReviews] = useState(false);

  const images = (() => {
    if (!item) return [];
    const gallery = Array.isArray(item.gallery) ? item.gallery : [];
    const all = gallery.length > 0 ? gallery : item.image ? [item.image] : [];
    const unique: string[] = [];
    for (const img of all) {
      if (img && !unique.includes(img)) unique.push(img);
    }
    if (unique.length === 0 && item.image) unique.push(item.image);
    return unique;
  })();

  const currentImage = images[Math.min(activeImg, images.length - 1)] ?? "";

  const productType =
    item?.type?.trim() ||
    sections.find((s) => s.id === item?.sectionId)?.name ||
    "";

  const sizeGuideImage = item?.sizeGuideImage || "";
  const sizeGuideLabel = "Size guide";

  useEffect(() => {
    if (lightbox === null && !showSizeGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightbox(null);
        setShowSizeGuide(false);
      }
      if (lightbox !== null && images.length > 1) {
        if (e.key === "ArrowLeft") {
          setLightbox((i) => (i === 0 ? images.length - 1 : i! - 1));
        }
        if (e.key === "ArrowRight") {
          setLightbox((i) => (i === null ? 0 : (i + 1) % images.length));
        }
      }
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightbox, showSizeGuide, images.length]);

  const related = product.showRelated
    ? products.filter(
        (p) => p.id !== productId && p.sectionId === item?.sectionId
      )
    : [];

  return (
    <main className="c-page c-pd-wrap">
      {item === undefined && products.length === 0 ? (
        <div className="c-pd__loading" />
      ) : item === undefined || product.enabled === false ? (
        <div className="c-pd__notfound">
          <h1 className="c-pd__notfound-title">{product.notFoundTitle}</h1>
          <p className="c-pd__notfound-text">{product.notFoundText}</p>
          <Link className="c-cart__continue" href="/shop">
            {product.backShop}
          </Link>
        </div>
      ) : (
        <div className="c-pd">
          {product.showBreadcrumb && (
            <nav className="c-pd__breadcrumb" aria-label="Breadcrumb">
              <Link className="c-pd__crumb" href="/">
                {product.breadcrumbHome}
              </Link>
              <span className="c-pd__crumb-sep">›</span>
              <span className="c-pd__crumb-current">{item.name}</span>
            </nav>
          )}

          <div className="c-pd__layout">
            <div className="c-pd__media">
              <div className="c-pd__gallery">
                <div className="c-pd__stage">
                  {currentImage ? (
                    <button
                      type="button"
                      className="c-pd__zoom"
                      aria-label="View fullscreen"
                      onClick={() => setLightbox(activeImg)}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        className="c-pd__image"
                        src={resolveMedia(currentImage)}
                        alt={item.name}
                      />
                    </button>
                  ) : (
                    <div className="c-pd__image c-pd__image--placeholder" />
                  )}
                  {images.length > 1 && (
                    <>
                      <button
                        type="button"
                        className="c-pd__arrow c-pd__arrow--prev"
                        aria-label="Previous image"
                        onClick={() =>
                          setActiveImg((i) =>
                            i === 0 ? images.length - 1 : i - 1
                          )
                        }
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="c-pd__arrow c-pd__arrow--next"
                        aria-label="Next image"
                        onClick={() =>
                          setActiveImg((i) => (i + 1) % images.length)
                        }
                      >
                        ›
                      </button>
                    </>
                  )}
                </div>
                {images.length > 1 && (
                  <div className="c-pd__thumbs">
                    {images.map((img, index) => (
                      <button
                        key={img}
                        type="button"
                        className={`c-pd__thumb${
                          index === activeImg ? " is-active" : ""
                        }`}
                        onClick={() => setActiveImg(index)}
                        aria-label={`Image ${index + 1}`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={resolveMedia(img)} alt="" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="c-pd__info">
              <div className="c-pd__title-row">
                <h1 className="c-pd__title">{item.name}</h1>
                <button
                  type="button"
                  className={`c-pd__wish${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  aria-label={
                    active ? "Remove from wishlist" : "Add to wishlist"
                  }
                  title={active ? "Remove from wishlist" : "Add to wishlist"}
                  onClick={() => {
                    const adding = !active;
                    toggleWishlist(productId);
                    if (adding) burstHearts({ count: 8, spread: 80 });
                  }}
                >
                  <HeartIcon size={19} />
                </button>
              </div>

              {productType && (
                <p className="c-pd__type">
                  <span className="c-pd__type-label">Product Type:</span>{" "}
                  {productType}
                </p>
              )}

              <div className="c-pd__price">
                <span className="c-pd__price-current">
                  {formatPrice(item.price)}
                </span>
                {item.compareAtPrice !== null &&
                  item.compareAtPrice > item.price && (
                    <>
                      <s className="c-pd__price-compare">
                        {formatPrice(item.compareAtPrice)}
                      </s>
                      <span className="c-pd__price-badge">
                        -
                        {Math.round(
                          (1 - item.price / item.compareAtPrice) * 100
                        )}
                        %
                      </span>
                    </>
                  )}
              </div>

              {product.showSizes && sizes.length > 0 && (
                <div className="c-pd__sizes">
                  <div className="c-pd__sizes-head">
                    <span className="c-pd__label">
                      {product.sizeLabel}
                      {selectedSize && (
                        <span className="c-pd__label-value">
                          {selectedSize}
                        </span>
                      )}
                    </span>
                    {sizeGuideImage && (
                      <button
                        type="button"
                        className={`c-pd__guide${
                          showSizeGuide ? " is-open" : ""
                        }`}
                        aria-expanded={showSizeGuide}
                        onClick={() => setShowSizeGuide((s) => !s)}
                      >
                        {sizeGuideLabel}
                      </button>
                    )}
                  </div>
                  <div className="c-pd__size-list">
                    {sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        className={`c-pd__size${
                          selectedSize === size ? " is-active" : ""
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
                  {sizeError && (
                    <p className="c-pd__error">{product.sizeError}</p>
                  )}
                </div>
              )}

              <div className="c-pd__buy">
                <div className="c-pd__buy-row">
                  {product.showQuantity && (
                    <div className="c-pd__stepper">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                      >
                        −
                      </button>
                      <span className="c-pd__stepper-value">{qty}</span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => q + 1)}
                      >
                        +
                      </button>
                    </div>
                  )}

                  {product.showQuantity && (
                    <div className="c-pd__total">
                      <span className="c-pd__total-label">Total</span>
                      <span className="c-pd__total-value">
                        {formatPrice(item.price * qty)}
                      </span>
                    </div>
                  )}

                  <button
                    type="button"
                    className="c-pd__add"
                    onClick={() => {
                      if (
                        product.showSizes &&
                        sizes.length > 0 &&
                        !selectedSize
                      ) {
                        setSizeError(true);
                        return;
                      }
                      addToCart({
                        productId: item.id,
                        size: selectedSize,
                        name: item.name,
                        price: item.price,
                        compareAtPrice: item.compareAtPrice,
                        image: item.image ?? "",
                        qty,
                      });
                      burstHearts({ count: 9 });
                      openCart();
                    }}
                  >
                    <CartIcon size={16} />
                    <span>{product.addToCart}</span>
                  </button>
                </div>

                <p className="c-pd__note">{settings.cart.note}</p>
              </div>

              {product.showDescription && (
                <div className="c-pd__acc">
                  <div
                    className={`c-pd__acc-item${openDesc ? " is-open" : ""}`}
                  >
                    <button
                      type="button"
                      className="c-pd__acc-head"
                      aria-expanded={openDesc}
                      onClick={() => setOpenDesc((o) => !o)}
                    >
                      <span>Description</span>
                      <span className="c-pd__acc-icon">+</span>
                    </button>
                    <div className="c-pd__acc-body">
                      <div className="c-pd__acc-inner">
                        <p className="c-pd__acc-text">{item.description}</p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`c-pd__acc-item${
                      openReviews ? " is-open" : ""
                    }`}
                  >
                    <button
                      type="button"
                      className="c-pd__acc-head"
                      aria-expanded={openReviews}
                      onClick={() => setOpenReviews((o) => !o)}
                    >
                      <span>Customer Reviews</span>
                      <span className="c-pd__acc-icon">+</span>
                    </button>
                    <div className="c-pd__acc-body">
                      <div className="c-pd__acc-inner">
                        <p className="c-pd__acc-text">
                          No reviews yet — be the first to review this product.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {related.length > 0 && (
            <div className="c-pd__related">
              <h2 className="c-pd__related-title">{product.relatedTitle}</h2>
              <div className="c-pd__related-grid">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {showSizeGuide && sizeGuideImage && (
        <div
          className="c-pd__sg"
          role="dialog"
          aria-modal="true"
          aria-label={sizeGuideLabel}
          onClick={() => setShowSizeGuide(false)}
        >
          <button
            type="button"
            className="c-pd__sg-close"
            aria-label="Close"
            onClick={() => setShowSizeGuide(false)}
          >
            ×
          </button>
          <div
            className="c-pd__sg-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="c-pd__sg-title">{sizeGuideLabel}</h2>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="c-pd__sg-img"
              src={resolveMedia(sizeGuideImage)}
              alt={sizeGuideLabel}
            />
          </div>
        </div>
      )}

      {lightbox !== null && images[lightbox] && (
        <div
          className="c-pd__lb"
          role="dialog"
          aria-modal="true"
          aria-label={item?.name ?? "Product image"}
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            className="c-pd__lb-close"
            aria-label="Close"
            onClick={() => setLightbox(null)}
          >
            ×
          </button>

          <img
            className="c-pd__lb-img"
            src={resolveMedia(images[lightbox])}
            alt={item?.name ?? ""}
            onClick={(e) => e.stopPropagation()}
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                className="c-pd__lb-nav c-pd__lb-nav--prev"
                aria-label="Previous image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((i) =>
                    i === 0 ? images.length - 1 : i! - 1
                  );
                }}
              >
                ‹
              </button>
              <button
                type="button"
                className="c-pd__lb-nav c-pd__lb-nav--next"
                aria-label="Next image"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightbox((i) =>
                    i === null ? 0 : (i + 1) % images.length
                  );
                }}
              >
                ›
              </button>
              <span className="c-pd__lb-count">
                {lightbox + 1} / {images.length}
              </span>
            </>
          )}
        </div>
      )}
    </main>
  );
}