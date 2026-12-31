import type { ComponentType } from "react";
import { ShopListing } from "./ShopListing";
import { CollectionListing } from "./CollectionListing";
import { ClassicWishlist } from "./Wishlist";
import { ClassicCheckout } from "./Checkout";
import { ClassicContentPage } from "./ContentPage";

const ShopPage = () => <ShopListing title="Shop" />;

const BestsellersPage = () => (
  <CollectionListing title="Bestsellers" sectionName="Bestsellers" />
);

const SalePage = () => (
  <CollectionListing title="Sale" sectionName="On Sale" />
);

const contentPage = (slug: string) => {
  const Page = () => <ClassicContentPage slug={slug} />;
  Page.displayName = `ContentPage(${slug})`;
  return Page;
};

export const THEME_PAGES: Record<string, ComponentType> = {
  shop: ShopPage,
  wishlist: ClassicWishlist,
  bestseller: BestsellersPage,
  sale: SalePage,
  checkout: ClassicCheckout,
  about: contentPage("about"),
  contact: contentPage("contact"),
  faqs: contentPage("faqs"),
  "privacy-policy": contentPage("privacy-policy"),
  returns: contentPage("returns"),
  "store-locator": contentPage("store-locator"),
  terms: contentPage("terms"),
};