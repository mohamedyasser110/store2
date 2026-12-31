"use client";



import { useEffect, useState } from "react";



export type ThemeKey = "classic";



export type Theme = {

  key: ThemeKey;

  labelAr: string;

  labelEn: string;

};



export const THEMES: Theme[] = [

  { key: "classic", labelAr: "كلاسيك", labelEn: "Classic" },

];



export const SETTINGS_EVENT = "noviq-settings-changed";

const BACKEND_BASE = "/api/backend";

const SETTINGS_URL = `${BACKEND_BASE}/settings.php`;



function eventName(theme: ThemeKey): string {

  return `${SETTINGS_EVENT}:${theme}`;

}



export type NavLink = { label: string; href: string };



export type SocialLinks = {

  facebook: string;

  instagram: string;

  x: string;

  youtube: string;

};



export type HeroImage = { src: string; alt: string; srcMobile: string };



export type HeroSettings = {

  mode: "image" | "video";

  fit: "contain" | "cover";

  delay: number;

  images: HeroImage[];

  video: string;

  videoPoster: string;

  autoplay: boolean;

  loop: boolean;

  mute: boolean;

  heading: string;

  subheading: string;

  ctaText: string;

  ctaHref: string;

};



export type LookbookSettings = {

  enabled: boolean;

  eyebrow: string;

  title: string;

  text: string;

  ctaText: string;

  ctaHref: string;

  image: string;

  tag: string;

};



export type CartSettings = {

  enabled: boolean;

  title: string;

  emptyTitle: string;

  emptyText: string;

  continueShopping: string;

  subtotal: string;

  checkout: string;

  note: string;

  addToCart: string;

  freeShippingEnabled: boolean;

  freeShippingThreshold: number;

  freeShippingPrompt: string;

  freeShippingDone: string;

  discountEnabled: boolean;

  discountTitle: string;

  discountPrompt: string;

  discountPlaceholder: string;

  discountApply: string;

  discountInvalid: string;

  discountRemove: string;

  discountCode: string;

  discountPercent: number;

};



export type Governorate = { name: string; fee: number };



export type ContentPage = {

  slug: string;

  title: string;

  content: string;

};



export type CheckoutSettings = {

  enabled: boolean;

  title: string;

  infoTitle: string;

  nameLabel: string;

  phoneLabel: string;

  emailLabel: string;

  addressLabel: string;

  cityLabel: string;

  notesLabel: string;

  deliveryTitle: string;

  standardFee: number;

  freeStandardEnabled: boolean;

  freeStandardNote: string;

  governorates: Governorate[];

  paymentTitle: string;

  codLabel: string;

  instapayLabel: string;

  instapayAccount: string;

  instapayHint: string;

  vodafoneLabel: string;

  vodafoneNumber: string;

  vodafoneHint: string;

  receiptLabel: string;

  receiptHint: string;

  placeOrder: string;

  successTitle: string;

  successText: string;

  backHome: string;

};



export type ProductPageSettings = {

  enabled: boolean;

  breadcrumbHome: string;

  sizeLabel: string;

  sizeError: string;

  qtyLabel: string;

  addToCart: string;

  detailTitle: string;

  relatedTitle: string;

  notFoundTitle: string;

  notFoundText: string;

  backShop: string;

  showBreadcrumb: boolean;

  showSizes: boolean;

  showQuantity: boolean;

  showDescription: boolean;

  showRelated: boolean;

};



export type ThemeColors = {

  bg: string;

  bgSoft: string;

  bgInverse: string;

  ink: string;

  muted: string;

  soft: string;

  faint: string;

  onInverse: string;

  line: string;

  lineInverse: string;

  accent: string;

  accentDk: string;

};



export type ClassicSettings = {

  announcement: string;

  brand: string;

  font: string;

  colors: ThemeColors;

  nav: NavLink[];

  shopTitle: string;

  shopLinks: NavLink[];

  helpTitle: string;

  helpLinks: NavLink[];

  contactTitle: string;

  address: string;

  phone: string;

  email: string;

  social: SocialLinks;

  legalLinks: NavLink[];

  payments: string[];

  copyright: string;

  hero: HeroSettings;

  lookbook: LookbookSettings;

  cart: CartSettings;

  checkout: CheckoutSettings;

  product: ProductPageSettings;

  pages: ContentPage[];

};



export const DEFAULT_SETTINGS: ClassicSettings = {

  announcement:

    "🎀 FREE SHIPPING OVER 1,000 EGP 🎀",

  brand: "NOVIQ",

  font: "marker",

  colors: {

    bg: "#fffafc",

    bgSoft: "#fff0f5",

    bgInverse: "#a32f61",

    ink: "#4a1f33",

    muted: "#a2697f",

    soft: "#d98bad",

    faint: "#dfa0bb",

    onInverse: "#fff6fa",

    line: "#ffd7e5",

    lineInverse: "rgba(255, 255, 255, 0.32)",

    accent: "#e0518a",

    accentDk: "#c93b74",

  },

  nav: [

    { label: "Home", href: "/" },

    { label: "Shop", href: "/shop" },

    { label: "Bestseller", href: "/bestseller" },

    { label: "Sale", href: "/sale" },

  ],

  shopTitle: "Shop",

  shopLinks: [

    { label: "Home", href: "/" },

    { label: "Shop", href: "/shop" },

    { label: "Bestseller", href: "/bestseller" },

    { label: "Sale", href: "/sale" },

  ],

  helpTitle: "Help",

  helpLinks: [

    { label: "About us", href: "/about" },

    { label: "Contact us", href: "/contact" },

    { label: "Store Locator", href: "/store-locator" },

    { label: "FAQs", href: "/faqs" },

  ],

  contactTitle: "Contact",

  address: "New York, NY",

  phone: "+1 (212) 555-0134",

  email: "care@noviq.solutions",

  social: {

    facebook: "#",

    instagram: "#",

    x: "#",

    youtube: "#",

  },

  legalLinks: [

    { label: "Privacy Policy", href: "/privacy-policy" },

    { label: "Returns & Exchanges Policy", href: "/returns" },

    { label: "Terms of Services", href: "/terms" },

  ],

  payments: ["Visa", "Mastercard", "Amex", "PayPal", "Apple Pay"],

  copyright: "",

  hero: {

    mode: "image",

    fit: "cover",

    delay: 5,

    images: [

      {

        src: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=2000&q=80",

        alt: "Tailored wardrobe",

        srcMobile: "",

      },

    ],

    video: "",

    videoPoster: "",

    autoplay: true,

    loop: true,

    mute: true,

    heading: "New Season, Timeless Style",

    subheading:

      "Discover the classic essentials reimagined for every day, crafted from premium fabrics.",

    ctaText: "Shop Now",

    ctaHref: "/shop",

  },

  lookbook: {

    enabled: true,

    eyebrow: "The Lookbook",

    title: "Quiet luxury, made to last.",

    text: "A considered edit of timeless silhouettes and natural fibres — pieces designed to be worn season after season, not just for one.",

    ctaText: "Explore the collection",

    ctaHref: "/shop",

    image: "/uploads/39dadcd132861472.webp",

    tag: "Autumn / Winter 2026",

  },

  cart: {

    enabled: true,

    title: "Your cart",

    emptyTitle: "Your cart is empty",

    emptyText: "Continue browsing to add items to your cart.",

    continueShopping: "Continue shopping",

    subtotal: "Subtotal",

    checkout: "Check out",

    note: "Taxes included. Shipping calculated at checkout.",

    addToCart: "Add to cart",

    freeShippingEnabled: false,

    freeShippingThreshold: 3000,

    freeShippingPrompt: "Add {left} more to unlock free shipping",

    freeShippingDone: "You've unlocked free shipping!",

    discountEnabled: true,

    discountTitle: "Discount",

    discountPrompt: "Apply a discount code",

    discountPlaceholder: "Discount code",

    discountApply: "Apply",

    discountInvalid: "Invalid discount code",

    discountRemove: "Remove",

    discountCode: "SAVE10",

    discountPercent: 10,

  },

  checkout: {

    enabled: true,

    title: "Checkout",

    infoTitle: "Personal details",

    nameLabel: "Full name",

    phoneLabel: "Phone number",

    emailLabel: "Email (optional)",

    addressLabel: "Address",

    cityLabel: "Governorate",

    notesLabel: "Order notes (optional)",

    deliveryTitle: "Delivery",

    standardFee: 80,

    freeStandardEnabled: true,

    freeStandardNote: "Free standard delivery on orders over {free}.",

    governorates: [

      { name: "Cairo", fee: 40 },

      { name: "Giza", fee: 40 },

      { name: "Alexandria", fee: 60 },

      { name: "Delta", fee: 70 },

      { name: "Upper Egypt", fee: 90 },

      { name: "Red Sea", fee: 100 },

    ],

    paymentTitle: "Payment method",

    codLabel: "Cash on delivery",

    instapayLabel: "InstaPay",

    instapayAccount: "01000000000",

    instapayHint: "Send the amount to InstaPay account {account}.",

    vodafoneLabel: "Vodafone Cash",

    vodafoneNumber: "01000000000",

    vodafoneHint: "Send the amount to the Vodafone Cash number {number}.",

    receiptLabel: "Upload payment receipt",

    receiptHint: "JPG or PNG",

    placeOrder: "Place order",

    successTitle: "Thank you!",

    successText: "We've received your order #{order}. We'll contact you soon to confirm the delivery details.",

    backHome: "Back to home",

  },

  product: {

    enabled: true,

    breadcrumbHome: "Home",

    sizeLabel: "Size",

    sizeError: "Please select a size",

    qtyLabel: "Quantity",

    addToCart: "Add to cart",

    detailTitle: "Product details",

    relatedTitle: "You may also like",

    notFoundTitle: "Product not found",

    notFoundText: "This product is no longer available.",

    backShop: "Back to shop",

    showBreadcrumb: true,

    showSizes: true,

    showQuantity: true,

    showDescription: true,

    showRelated: true,

  },

  pages: [

    {

      slug: "about",

      title: "About us",

      content:

        "We are an independent fashion house dedicated to timeless, well-made essentials. Every piece is designed in-house and produced in small batches by makers we know and trust.\n\n## Our story\nFounded in 2020, NOVIQ began with a simple belief: that quality clothing should be accessible, honest and built to last beyond a single season.\n\n## What we stand for\n- Considered design over fast trends\n- Natural, responsibly sourced fabrics\n- Fair and transparent production",

    },

    {

      slug: "contact",

      title: "Contact us",

      content:

        "We would love to hear from you. Our team is available Sunday to Thursday, 10:00 to 18:00.\n\n## Customer care\nEmail: care@noviq.solutions\nPhone: +1 (212) 555-0134\n\n## Wholesale & press\nFor partnerships and press enquiries, email partners@noviq.solutions.",

    },

    {

      slug: "faqs",

      title: "FAQs",

      content:

        "## How long does delivery take?\nStandard delivery takes 2 to 5 business days depending on your governorate.\n\n## Can I change or cancel my order?\nOrders can be changed or cancelled before they are dispatched.\n\n## How do I choose the right size?\nUse the size guide on each product page. If you are between sizes, we recommend sizing up.\n\n## Which payment methods do you accept?\nWe accept cash on delivery, InstaPay and Vodafone Cash.",

    },

    {

      slug: "privacy-policy",

      title: "Privacy Policy",

      content:

        "Your privacy matters to us. This policy explains what information we collect, how we use it, and the choices you have.\n\n## Information we collect\nWe collect the details you provide at checkout, such as your name, phone number, email and delivery address, along with basic usage data that helps us improve the store.\n\n## How we use your information\n- To process and deliver your orders\n- To provide customer support\n- To send updates you have opted into\n\n## Your rights\nYou may request access to, correction of, or deletion of your personal data at any time by contacting us.",

    },

    {

      slug: "returns",

      title: "Returns & Exchanges Policy",

      content:

        "We want you to love your purchase. If something is not right, you can return or exchange eligible items within 14 days of delivery.\n\n## Return conditions\n- Items must be unworn, unwashed and in their original packaging\n- Tags and labels must still be attached\n- Sale items and accessories may not be eligible\n\n## How to start a return\nContact our customer care team with your order number and we will guide you through the process.\n\n## Refunds\nOnce your return is received and inspected, refunds are issued to your original payment method within 5 to 7 business days.",

    },

    {

      slug: "store-locator",

      title: "Store Locator",

      content:

        "Visit us in person to explore the collection and get styling advice from our team.\n\n## Flagship store\n12 Garden Street, New Cairo, Cairo\nSunday to Thursday, 10:00 to 22:00\n\n## Mall kiosk\nCity Stars Mall, Level 1, Nasr City\nOpen daily, 11:00 to 23:00\n\nFor directions or to book a private appointment, contact us at care@noviq.solutions.",

    },

    {

      slug: "terms",

      title: "Terms of Services",

      content:

        "By using this website and placing an order you agree to the following terms. Please read them carefully.\n\n## Orders\nAll orders are subject to acceptance and availability. We reserve the right to cancel an order if an item is out of stock or if pricing is incorrect.\n\n## Pricing\nAll prices are shown in EGP and include applicable taxes unless stated otherwise. Shipping is calculated at checkout.\n\n## Intellectual property\nAll content on this site, including text, images and logos, is owned by us and may not be reproduced without permission.\n\n## Governing law\nThese terms are governed by the laws of your country of residence.",

    },

  ],

};



export async function fetchSettings(

  theme: ThemeKey = "classic",

  signal?: AbortSignal

): Promise<ClassicSettings> {

  const url = `${SETTINGS_URL}?key=${encodeURIComponent(theme)}`;

  const res = await fetch(url, { signal, cache: "no-store" });

  if (!res.ok) throw new Error(`Settings request failed (${res.status})`);

  const body = (await res.json()) as { success: boolean; data: ClassicSettings | null };

  if (!body.success || !body.data) return DEFAULT_SETTINGS;

  return {

    ...DEFAULT_SETTINGS,

    ...body.data,

    colors: { ...DEFAULT_SETTINGS.colors, ...body.data.colors },

    hero: { ...DEFAULT_SETTINGS.hero, ...body.data.hero },

    lookbook: { ...DEFAULT_SETTINGS.lookbook, ...body.data.lookbook },

    cart: { ...DEFAULT_SETTINGS.cart, ...body.data.cart },

    checkout: { ...DEFAULT_SETTINGS.checkout, ...body.data.checkout },

    product: { ...DEFAULT_SETTINGS.product, ...body.data.product },

  };

}



export async function saveSettings(

  settings: ClassicSettings,

  theme: ThemeKey = "classic"

): Promise<void> {

  const res = await fetch(SETTINGS_URL, {

    method: "POST",

    credentials: "include",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({ key: theme, data: settings }),

  });

  if (!res.ok) throw new Error(`Settings save failed (${res.status})`);

  window.dispatchEvent(new Event(eventName(theme)));

}



export async function uploadMedia(

  file: File,

  signal?: AbortSignal

): Promise<string> {

  const form = new FormData();

  form.append("file", file);

  const res = await fetch(`${BACKEND_BASE}/upload.php`, {

    method: "POST",

    credentials: "include",

    body: form,

    signal,

  });

  if (!res.ok) throw new Error(`Upload failed (${res.status})`);

  const body = (await res.json()) as { success: boolean; path?: string };

  if (!body.success || !body.path) throw new Error("Upload failed.");

  return body.path;

}



export const MEDIA_BASE = BACKEND_BASE;



export function resolveMedia(src: string): string {

  if (!src) return "";

  if (/^https?:\/\//.test(src) || src.startsWith("data:")) return src;

  return `${MEDIA_BASE}${src.startsWith("/") ? src : `/${src}`}`;

}



export async function resetSettings(theme: ThemeKey = "classic"): Promise<void> {

  const res = await fetch(SETTINGS_URL, {

    method: "POST",

    credentials: "include",

    headers: { "Content-Type": "application/json" },

    body: JSON.stringify({ key: theme, data: DEFAULT_SETTINGS }),

  });

  if (!res.ok) throw new Error(`Settings reset failed (${res.status})`);

  window.dispatchEvent(new Event(eventName(theme)));

}



export function useSettings(theme: ThemeKey = "classic"): ClassicSettings {

  const [settings, setSettings] = useState<ClassicSettings>(DEFAULT_SETTINGS);



  useEffect(() => {

    const controller = new AbortController();



    fetchSettings(theme, controller.signal)

      .then(setSettings)

      .catch(() => {

        if (!controller.signal.aborted) setSettings(DEFAULT_SETTINGS);

      });



    const apply = () => {

      fetchSettings(theme)

        .then(setSettings)

        .catch(() => undefined);

    };

    window.addEventListener(eventName(theme), apply);

    window.addEventListener("storage", apply);



    return () => {

      controller.abort();

      window.removeEventListener(eventName(theme), apply);

      window.removeEventListener("storage", apply);

    };

  }, [theme]);



  return settings;

}

