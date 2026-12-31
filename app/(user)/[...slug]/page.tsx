import { notFound } from "next/navigation";
import { ThemeTokens } from "../themes/classic/ThemeTokens";
import { ClassicHeader } from "../themes/classic/Header";
import { ClassicFooter } from "../themes/classic/Footer";
import { ClassicCartDrawer } from "../themes/classic/CartDrawer";
import { BurstLayer } from "../themes/classic/HeartsBurst";
import { ClassicProductPage } from "../themes/classic/ProductPage";
import { THEME_PAGES } from "../themes/classic/pages";
import "../themes/classic/theme.css";
import "../themes/classic/classic.css";

type Params = { params: Promise<{ slug?: string[] }> };

export default async function ThemePage({ params }: Params) {
  const { slug } = await params;
  const key = slug?.[0] ?? "";
  const PageComponent = key ? THEME_PAGES[key] : undefined;

  const chrome = (children: React.ReactNode) => (
    <>
      <ThemeTokens />
      {children}
      <ClassicFooter />
      <ClassicCartDrawer />
      <BurstLayer />
    </>
  );

  if (key === "product") {
    const id = Number(slug?.[1]);
    if (!Number.isInteger(id) || id <= 0) notFound();
    return chrome(
      <>
        <ClassicHeader />
        <ClassicProductPage productId={id} />
      </>
    );
  }

  if (!PageComponent) notFound();

  return chrome(
    <>
      <ClassicHeader />
      <PageComponent />
    </>
  );
}