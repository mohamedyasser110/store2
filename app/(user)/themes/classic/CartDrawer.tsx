"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { resolveMedia, useSettings } from "../../../lib/settings";
import { formatPrice } from "../../../lib/format";
import {
  applyDiscount,
  closeCart,
  removeDiscount,
  removeFromCart,
  setCartQty,
  useAppliedDiscount,
  useCartItems,
  useCartOpen,
  useCartTotal,
} from "../../../lib/cart";
import { CartIcon, ChevronDownIcon, CloseIcon, TruckIcon } from "./icons";

export function ClassicCartDrawer() {
  const settings = useSettings();
  const cart = settings.cart;
  const open = useCartOpen();
  const items = useCartItems();
  const total = useCartTotal();
  const applied = useAppliedDiscount();
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountInput, setDiscountInput] = useState("");
  const [discountError, setDiscountError] = useState("");

  const discountAmount =
    applied && cart.discountEnabled
      ? Math.round(total * (cart.discountPercent / 100) * 100) / 100
      : 0;

  const handleApplyDiscount = () => {
    const code = discountInput.trim();
    const valid =
      cart.discountEnabled &&
      code.length > 0 &&
      code.toLowerCase() === cart.discountCode.trim().toLowerCase();
    if (!valid) {
      setDiscountError(cart.discountInvalid);
      return;
    }
    applyDiscount(code);
    setDiscountInput("");
    setDiscountOpen(false);
    setDiscountError("");
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeCart();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!cart.enabled || !open) return null;

  return (
    <div className="c-cart">
      <div className="c-cart__overlay" onClick={closeCart} role="presentation" />
      <aside className="c-cart__drawer" role="dialog" aria-modal="true" aria-label={cart.title}>
        <header className="c-cart__head">
          <h2 className="c-cart__title">{cart.title}</h2>
          <button
            type="button"
            className="c-cart__close"
            onClick={closeCart}
            aria-label="Close cart"
          >
            <CloseIcon size={20} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="c-cart__empty">
            <span className="c-cart__empty-icon">
              <CartIcon size={30} />
            </span>
            <p className="c-cart__empty-title">{cart.emptyTitle}</p>
            <p className="c-cart__empty-text">{cart.emptyText}</p>
            <button
              type="button"
              className="c-cart__continue"
              onClick={closeCart}
            >
              {cart.continueShopping}
            </button>
          </div>
        ) : (
          <>
            {cart.freeShippingEnabled && (
              <div
                className={`c-cart__shipping${
                  total >= cart.freeShippingThreshold
                    ? " c-cart__shipping--done"
                    : ""
                }`}
              >
                <p className="c-cart__shipping-text">
                  <TruckIcon size={16} />
                  <span>
                    {total >= cart.freeShippingThreshold
                      ? cart.freeShippingDone
                      : cart.freeShippingPrompt.replace(
                          "{left}",
                          formatPrice(cart.freeShippingThreshold - total)
                        )}
                  </span>
                </p>
                <div className="c-cart__shipping-bar">
                  <div
                    className="c-cart__shipping-fill"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((total / cart.freeShippingThreshold) * 100)
                      )}%`,
                    }}
                  />
                </div>
              </div>
            )}
            <div className="c-cart__items">
              {items.map((item) => (
                <div className="c-cart__item" key={item.key}>
                  <div className="c-cart__item-media">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={resolveMedia(item.image)} alt={item.name} />
                    ) : (
                      <div className="c-cart__item-media--empty" />
                    )}
                  </div>
                  <div className="c-cart__item-body">
                    <h3 className="c-cart__item-name">{item.name}</h3>
                    {item.size && (
                      <p className="c-cart__item-size">Size: {item.size}</p>
                    )}
                    <div className="c-cart__item-price">
                      {item.compareAtPrice != null && item.compareAtPrice > item.price && (
                        <s className="c-cart__item-compare">
                          {formatPrice(item.compareAtPrice)}
                        </s>
                      )}
                      <span className="c-cart__item-now">
                        {formatPrice(item.price)}
                      </span>
                    </div>
                    <div className="c-cart__item-row">
                      <div className="c-cart__qty">
                        <button
                          type="button"
                          onClick={() => setCartQty(item.key, item.qty - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => setCartQty(item.key, item.qty + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <button
                        type="button"
                        className="c-cart__remove"
                        onClick={() => removeFromCart(item.key)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            {cart.discountEnabled && (
              <div className="c-cart__discount">
                {applied ? (
                  <div className="c-cart__discount-applied">
                    <span className="c-cart__discount-code">
                      {cart.discountTitle} — {applied}
                    </span>
                    <button
                      type="button"
                      onClick={removeDiscount}
                      className="c-cart__discount-remove"
                    >
                      {cart.discountRemove}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    className="c-cart__discount-toggle"
                    onClick={() => {
                      setDiscountOpen((value) => !value);
                      setDiscountError("");
                    }}
                  >
                    {cart.discountPrompt}
                    <ChevronDownIcon
                      size={14}
                      className={`c-cart__discount-chevron${
                        discountOpen ? " is-open" : ""
                      }`}
                    />
                  </button>
                )}
                {!applied && discountOpen && (
                  <form
                    className="c-cart__discount-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleApplyDiscount();
                    }}
                  >
                    <input
                      type="text"
                      value={discountInput}
                      maxLength={30}
                      placeholder={cart.discountPlaceholder}
                      onChange={(e) => {
                        setDiscountInput(e.target.value);
                        setDiscountError("");
                      }}
                    />
                    <button type="submit">{cart.discountApply}</button>
                  </form>
                )}
                {discountError && (
                  <p className="c-cart__discount-error">{discountError}</p>
                )}
              </div>
            )}
            <footer className="c-cart__foot">
              <div className="c-cart__subtotal">
                <span>{cart.subtotal}</span>
                <strong>{formatPrice(total)}</strong>
              </div>
              {applied && cart.discountEnabled && (
                <div className="c-cart__discount-line">
                  <span>
                    {cart.discountTitle} ({applied})
                  </span>
                  <strong>-{formatPrice(discountAmount)}</strong>
                </div>
              )}
              <p className="c-cart__note">{cart.note}</p>
              <Link
                className="c-cart__checkout"
                href="/checkout"
                onClick={closeCart}
              >
                {cart.checkout}
              </Link>
              <Link
                className="c-cart__continue-link"
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  closeCart();
                }}
              >
                {cart.continueShopping}
              </Link>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}