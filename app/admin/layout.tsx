"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Header } from "../components/Header";
import { Sidebar } from "../components/Sidebar";
import { AdminShellContext, type AdminLanguage } from "./admin-context";
import "./admin.css";

let cachedUserRaw = "";
let cachedUser: { name: string; email: string } | null = null;

type PageMeta = { key: string; ar: string; en: string };

const PAGE_META: Record<string, PageMeta> = {
  "/admin": { key: "overview", ar: "نظرة عامة", en: "Overview" },
  "/admin/settings": { key: "settings", ar: "إعدادات الموقع", en: "Site settings" },
  "/admin/catalog": { key: "catalog", ar: "السكاشن والمنتجات", en: "Sections & Products" },
  "/admin/orders": { key: "orders", ar: "الطلبات", en: "Orders" },
  "/admin/shipping": { key: "shipping", ar: "الشحن", en: "Shipping" },
  "/admin/delivery": { key: "delivery", ar: "التوصيل والرسوم", en: "Delivery & fees" },
  "/admin/colors": { key: "colors", ar: "الألوان", en: "Colors" },
  "/admin/fonts": { key: "fonts", ar: "الخطوط", en: "Fonts" },
};

const FALLBACK_META: PageMeta = { key: "", ar: "لوحة التحكم", en: "Dashboard" };

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [language, setLanguage] = useState<AdminLanguage>("ar");

  const user = useSyncExternalStore(
    () => () => {},
    (): { name: string; email: string } | null => {
      const raw = localStorage.getItem("noviq_user") ?? "";
      if (raw !== cachedUserRaw) {
        cachedUserRaw = raw;
        cachedUser = raw ? (JSON.parse(raw) as { name: string; email: string }) : null;
      }
      return cachedUser;
    },
    () => null
  );

  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const isArabic = language === "ar";

  useEffect(() => {
    if (!hydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    const timer = window.setTimeout(() => {
      setSidebarOpen(!window.matchMedia("(max-width: 767px)").matches);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [hydrated, router, user]);

  function handleLogout() {
    localStorage.removeItem("noviq_user");
    document.cookie = "noviq_auth=; path=/; max-age=0";
    router.push("/login");
  }

  if (!user) return null;

  const meta = PAGE_META[pathname] ?? FALLBACK_META;

  return (
    <AdminShellContext.Provider value={{ language, isArabic, setLanguage }}>
      <div className="app-shell" dir={isArabic ? "rtl" : "ltr"}>
        <Sidebar
          language={language}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          userName={user.name}
          activeKey={meta.key}
        />
        <Header
          language={language}
          sidebarOpen={sidebarOpen}
          onLanguageChange={() => setLanguage((current) => (current === "ar" ? "en" : "ar"))}
          onMenu={() => setSidebarOpen((open) => !open)}
          onLogout={handleLogout}
          userName={user.name}
          title={isArabic ? meta.ar : meta.en}
        />
        <main className={`main-content admin-content${sidebarOpen ? "" : " is-sidebar-collapsed"}`}>
          {children}
        </main>
      </div>
    </AdminShellContext.Provider>
  );
}
