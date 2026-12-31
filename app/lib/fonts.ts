export type FontPreset = {
  id: string;
  nameAr: string;
  nameEn: string;
  tag: string;
  heading: string;
  body: string;
};

export const FONT_PRESETS: FontPreset[] = [
  { id: "classic", nameAr: "كلاسيك", nameEn: "Classic", tag: "أنيق / تقليدي", heading: "Playfair Display", body: "Jost" },
  { id: "marker", nameAr: "ماركر", nameEn: "Marker", tag: "شبابي / جرافيتي", heading: "Permanent Marker", body: "Permanent Marker" },
  { id: "girly", nameAr: "بناتي", nameEn: "Girly", tag: "خط يد كيرلي", heading: "Dancing Script", body: "Nunito" },
  { id: "soft", nameAr: "ناعم", nameEn: "Soft", tag: "مدور ودود", heading: "Quicksand", body: "Quicksand" },
  { id: "elegant", nameAr: "راقي", nameEn: "Elegant", tag: "رفيع فخم", heading: "Cormorant Garamond", body: "Jost" },
  { id: "sporty", nameAr: "رياضي", nameEn: "Sporty", tag: "جريء طاقة", heading: "Anton", body: "Inter" },
  { id: "handwritten", nameAr: "خط يد", nameEn: "Handwritten", tag: "مخطوط يومي", heading: "Caveat", body: "Comfortaa" },
  { id: "modern", nameAr: "مودرن", nameEn: "Modern", tag: "نظيف عصري", heading: "Montserrat", body: "Montserrat" },
  { id: "fancy", nameAr: "فخم", nameEn: "Fancy", tag: "خط حفلات", heading: "Great Vibes", body: "Poppins" },
  { id: "playful", nameAr: "لعوب", nameEn: "Playful", tag: "مبهج كاجوال", heading: "Baloo 2", body: "Baloo 2" },
];

export const SHOPIFY_PRESETS: FontPreset[] = [
  { id: "sh-assistant", nameAr: "أسيستنت", nameEn: "Assistant", tag: "شوبيفاي الأساسي", heading: "Assistant", body: "Assistant" },
  { id: "sh-manrope", nameAr: "مانروب", nameEn: "Manrope", tag: "شوبيفاي عصري", heading: "Manrope", body: "Manrope" },
  { id: "sh-inter", nameAr: "إنتر", nameEn: "Inter", tag: "الأشهر عالميًا", heading: "Inter", body: "Inter" },
  { id: "sh-poppins", nameAr: "بوبينس", nameEn: "Poppins", tag: "مستدير مشهور", heading: "Poppins", body: "Poppins" },
  { id: "sh-roboto", nameAr: "روبوتو", nameEn: "Roboto", tag: "أندرويد الكلاسيكي", heading: "Roboto", body: "Roboto" },
  { id: "sh-opensans", nameAr: "أوبن سانس", nameEn: "Open Sans", tag: "واضح للقراءة", heading: "Open Sans", body: "Open Sans" },
  { id: "sh-lato", nameAr: "لاتو", nameEn: "Lato", tag: "خفيف نظيف", heading: "Lato", body: "Lato" },
  { id: "sh-nunito", nameAr: "نونيتو", nameEn: "Nunito", tag: "مدور ودود", heading: "Nunito Sans", body: "Nunito" },
  { id: "sh-raleway", nameAr: "ريل واي", nameEn: "Raleway", tag: "أنيقة خفيفة", heading: "Raleway", body: "Raleway" },
  { id: "sh-worksans", nameAr: "ورك سانس", nameEn: "Work Sans", tag: "شوبيفاي حديث", heading: "Work Sans", body: "Work Sans" },
  { id: "sh-sourcesans", nameAr: "سورس سانس", nameEn: "Source Sans 3", tag: "سهل القراءة", heading: "Source Sans 3", body: "Source Sans 3" },
  { id: "sh-karla", nameAr: "كارلا", nameEn: "Karla", tag: "ودود بسيط", heading: "Karla", body: "Karla" },
  { id: "sh-cabin", nameAr: "كابن", nameEn: "Cabin", tag: "متوازن", heading: "Cabin", body: "Cabin" },
  { id: "sh-dmsans", nameAr: "دي إم سانس", nameEn: "DM Sans", tag: "مودرن ناعم", heading: "DM Sans", body: "DM Sans" },
  { id: "sh-urbanist", nameAr: "أوربانست", nameEn: "Urbanist", tag: "عصري طويل", heading: "Urbanist", body: "Urbanist" },
  { id: "sh-archivo", nameAr: "أرشيفو", nameEn: "Archivo", tag: "عنواني قوي", heading: "Archivo", body: "Archivo" },
  { id: "sh-bebasneue", nameAr: "بيباس نيويو", nameEn: "Bebas Neue", tag: "عناوين ضخمة", heading: "Bebas Neue", body: "Inter" },
  { id: "sh-oswald", nameAr: "أوزوالد", nameEn: "Oswald", tag: "عنواني عريض", heading: "Oswald", body: "Roboto" },
  { id: "sh-lora", nameAr: "لورا", nameEn: "Lora", tag: "سيريف دافئ", heading: "Lora", body: "Lora" },
  { id: "sh-dmserif", nameAr: "دي إم سيريف", nameEn: "DM Serif Display", tag: "سيريف أنيق", heading: "DM Serif Display", body: "DM Serif Display" },
];

export const ALL_FONTS: FontPreset[] = [...FONT_PRESETS, ...SHOPIFY_PRESETS];

export function getFontPreset(id: string): FontPreset {
  return ALL_FONTS.find((f) => f.id === id) ?? FONT_PRESETS[0];
}

export function googleFontsHref(heading: string, body: string): string {
  const families = Array.from(new Set([heading, body]))
    .map((f) => f.replace(/ /g, "+"))
    .join("&family=");
  return `https://fonts.googleapis.com/css2?family=${families}&display=swap`;
}

export function googleFontsHrefForPreset(preset: FontPreset): string {
  return googleFontsHref(preset.heading, preset.body);
}