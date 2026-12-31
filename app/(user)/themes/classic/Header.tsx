"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CartIcon,
  CloseIcon,
  HeartIcon,
  MenuIcon,
  SparkleIcon,
  UserIcon,
} from "./icons";
import { useSettings } from "../../../lib/settings";
import { applyDiscount, openCart, useCartCount } from "../../../lib/cart";
import { useWishlistCount } from "../../../lib/wishlist";
import { burstHearts } from "./HeartsBurst";
import { AnnouncementBar } from "./AnnouncementBar";

export function ClassicHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [secretOpen, setSecretOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [beat, setBeat] = useState(false);
  const settings = useSettings();
  const cartCount = useCartCount();
  const wishlistCount = useWishlistCount();
  const isArabic = /[\u0600-\u06FF]/.test(settings.announcement || "");
  const prevWishlist = useRef(wishlistCount);

  useEffect(() => {
    if (wishlistCount > prevWishlist.current) {
      setBeat(true);
      const id = window.setTimeout(() => setBeat(false), 900);
      prevWishlist.current = wishlistCount;
      return () => window.clearTimeout(id);
    }
    prevWishlist.current = wishlistCount;
  }, [wishlistCount]);

  const secretEnabled = settings.cart.discountEnabled && settings.cart.discountCode;

  function copyCode() {
    const code = settings.cart.discountCode || "";
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => undefined);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  function openSecret() {
    burstHearts({ count: 10, texts: ["💝", "💌", "💖", "🌸", "✨"] });
    setSecretOpen(true);
  }

  return (
    <header className="c-h">
      <AnnouncementBar />

      <div className="c-h__bar">
        <button
          className="c-h__menu-btn"
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <MenuIcon />
        </button>

        <Link className="c-h__logo" href="/">
          <span>{settings.brand}</span>
        </Link>

        <nav className="c-h__nav" aria-label="Primary">
          <ul>
            {settings.nav.map((item) => (
              <li key={item.label} className="c-h__nav-li">
                <Link className="c-h__nav-link" href={item.href || "/"}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="c-h__icons">
          <a className="c-h__icon c-h__icon--label" href="#" aria-label="Account">
            <UserIcon size={24} />
            <span className="c-h__icon-text">Account</span>
          </a>
          {secretEnabled && (
            <button
              type="button"
              className="c-h__icon c-h__icon--secret"
              onClick={openSecret}
              aria-label="Secret surprise"
            >
              <SparkleIcon size={24} />
            </button>
          )}
          <Link
            className={`c-h__icon${beat ? " is-beat" : ""}`}
            href="/wishlist"
            aria-label="Wishlist"
          >
            <HeartIcon size={24} />
            <span className="c-h__badge">{wishlistCount}</span>
          </Link>
          <button
            type="button"
            className="c-h__icon c-h__icon--cart"
            onClick={openCart}
            aria-label="Open cart"
          >
            <CartIcon size={24} />
            <span className="c-h__badge">{cartCount}</span>
          </button>
        </div>
      </div>

      {secretOpen && secretEnabled && (
        <div
          className="c-secret"
          onClick={() => setSecretOpen(false)}
          role="presentation"
        >
          <div
            className="c-secret__card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Secret coupon"
          >
            <button
              type="button"
              className="c-secret__close"
              onClick={() => setSecretOpen(false)}
              aria-label="Close"
            >
              <CloseIcon size={18} />
            </button>
            <span className="c-secret__emoji">💝</span>
            <h3>{isArabic ? "مفاجأة مخصوصة ليكي!" : "A little surprise for you!"}</h3>
            <p>
              {isArabic
                ? "وجدتي كود الخصم السري — اتكتبيه وقت الدفع وخدي خصمك:"
                : "You found the secret discount code — use it at checkout:"}
            </p>
            <div className="c-secret__code">{settings.cart.discountCode}</div>
            <div className="c-secret__actions">
              <button
                type="button"
                className="c-secret__apply"
                onClick={() => {
                  applyDiscount(settings.cart.discountCode);
                  openCart();
                  burstHearts({ count: 8 });
                  setSecretOpen(false);
                }}
              >
                {isArabic ? "طبقيه في السلة" : "Apply to cart"}
              </button>
              <button type="button" onClick={copyCode}>
                {copied
                  ? isArabic
                    ? "تم النسخ ✓"
                    : "Copied ✓"
                  : isArabic
                    ? "نسخ الكود"
                    : "Copy code"}
              </button>
            </div>
          </div>
        </div>
      )}

      {mobileOpen && (
        <div
          className="c-h__overlay"
          onClick={() => setMobileOpen(false)}
          role="presentation"
        >
          <div
            className="c-h__drawer"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Menu"
          >
            <div className="c-h__drawer-head">
              <span>Menu</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <CloseIcon size={20} />
              </button>
            </div>

            <nav className="c-h__drawer-nav" aria-label="Mobile menu">
              {settings.nav.map((item) => (
                <Link
                  key={item.label}
                  className="c-h__drawer-link"
                  href={item.href || "/"}
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <div className="c-h__drawer-footer">
              <a href="#" onClick={() => setMobileOpen(false)}>
                <UserIcon size={16} /> Sign in / Register
              </a>
              <Link href="/wishlist" onClick={() => setMobileOpen(false)}>
                <HeartIcon size={16} /> Wishlist
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}