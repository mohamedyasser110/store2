import type { Metadata } from "next";
import localFont from "next/font/local";
import { Cormorant_Garamond, Jost, Permanent_Marker, Playfair_Display } from "next/font/google";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

const strichpunktSans = localFont({
  src: "./StrichpunktSans-VariableFont_wdth,wght.ttf",
  variable: "--font-strichpunkt-sans",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const classicSerif = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-classic-serif",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const classicSans = Jost({
  subsets: ["latin"],
  variable: "--font-classic-sans",
  display: "swap",
  weight: ["300", "400", "500", "600"],
});

const marker = Permanent_Marker({
  subsets: ["latin"],
  variable: "--font-marker",
  display: "swap",
  weight: "400",
});

export const FALLBACK_TITLE = "Marble";

async function resolveBrand(): Promise<string> {
  try {
    const res = await fetch("http://[::1]:8000/settings.php?key=classic", {
      cache: "no-store",
    });
    if (!res.ok) return FALLBACK_TITLE;
    const body = (await res.json()) as {
      success?: boolean;
      data?: { brand?: string };
    };
    const brand = body?.success ? String(body?.data?.brand ?? "").trim() : "";
    return brand || FALLBACK_TITLE;
  } catch {
    return FALLBACK_TITLE;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const brand = await resolveBrand();
  return {
    title: brand,
    description: "Modern e-commerce store.",
  };
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} ${strichpunktSans.variable} ${playfair.variable} ${classicSerif.variable} ${classicSans.variable} ${marker.variable} h-full antialiased`}
    >
      <body>{children}</body>
    </html>
  );
}
