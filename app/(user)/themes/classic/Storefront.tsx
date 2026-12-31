"use client";

import { useEffect } from "react";
import { hydrateCart } from "../../../lib/cart";
import { hydrateWishlist } from "../../../lib/wishlist";
import { ClassicHeader } from "./Header";
import { ClassicHero } from "./Hero";
import { ClassicProducts } from "./Products";
import { ClassicLookbook } from "./Lookbook";
import { ClassicFooter } from "./Footer";
import { ClassicCartDrawer } from "./CartDrawer";
import { BurstLayer } from "./HeartsBurst";

export function ClassicStorefront() {
  useEffect(() => {
    hydrateCart();
    hydrateWishlist();
  }, []);

  return (
    <>
      <ClassicHeader />
      <main className="c-page">
        <ClassicHero />
        <ClassicProducts />
        <ClassicLookbook />
      </main>
      <ClassicFooter />
      <ClassicCartDrawer />
      <BurstLayer />
    </>
  );
}