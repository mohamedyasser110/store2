import Image from "next/image";
import Link from "next/link";
import { Icon } from "./Icon";
import logo from "../noviqlogo.jpg";

const navigation = [
  { key: "overview", ar: "نظرة عامة", en: "Overview", icon: "grid" as const, href: "/admin" },
  { key: "settings", ar: "إعدادات الموقع", en: "Site settings", icon: "settings" as const, href: "/admin/settings" },
  { key: "catalog", ar: "السكاشن والمنتجات", en: "Sections & Products", icon: "layers" as const, href: "/admin/catalog" },
  { key: "orders", ar: "الطلبات", en: "Orders", icon: "bag" as const, href: "/admin/orders" },
  { key: "shipping", ar: "الشحن", en: "Shipping", icon: "truck" as const, href: "/admin/shipping" },
  { key: "delivery", ar: "التوصيل والرسوم", en: "Delivery & fees", icon: "pin" as const, href: "/admin/delivery" },
  { key: "colors", ar: "الألوان", en: "Colors", icon: "palette" as const, href: "/admin/colors" },
  { key: "fonts", ar: "الخطوط", en: "Fonts", icon: "document" as const, href: "/admin/fonts" },
];

export function Sidebar({ open, onClose, language, userName, activeKey }: { open: boolean; onClose: () => void; language: "ar" | "en"; userName?: string; activeKey?: string }) {
  const isArabic = language === "ar";
  const displayName = userName || (isArabic ? "محمد ياسر" : "Mohamed Yasser");
  const role = isArabic ? "مدير النظام" : "Administrator";
  const initials = displayName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  return (
    <>
      <button className={`sidebar-backdrop${open ? " is-visible" : ""}`} aria-label={isArabic ? "إغلاق القائمة" : "Close navigation"} onClick={onClose} />
      <aside className={`sidebar${open ? " is-open" : " is-collapsed"}`} aria-label={isArabic ? "القائمة الرئيسية" : "Primary navigation"}>
        <div className="sidebar-brand-area">
          <Link className="brand brand-sidebar" href="/admin" aria-label={isArabic ? "الصفحة الرئيسية لنوفيق" : "Noviq solutions home"}><Image className="brand-mark" src={logo} alt="" width={36} height={36} priority /></Link>
          <button className="icon-button sidebar-close" onClick={onClose} aria-label={isArabic ? "إغلاق القائمة" : "Close navigation"}><Icon name="close" /></button>
        </div>
        <div className="sidebar-rule" />
        <nav className="navigation">
          {navigation.map((item) => { const isActive = item.key === activeKey; return <Link className={`navigation-item${isActive ? " is-active" : ""}`} href={item.href} key={item.key}><Icon name={item.icon} /><span>{isArabic ? item.ar : item.en}</span>{isActive && <span className="active-indicator" />}</Link>; })}
        </nav>
        <div className="sidebar-bottom">
          <Link className="navigation-item" href="/admin/settings"><Icon name="settings" /><span>{isArabic ? "الإعدادات" : "Settings"}</span></Link>
          <a className="navigation-item" href="#"><Icon name="help" /><span>{isArabic ? "مركز المساعدة" : "Help center"}</span></a>
          <div className="profile-card"><span className="avatar">{initials}</span><span className="profile-copy"><strong>{displayName}</strong><small>{role}</small></span><span className="profile-dot" /></div>
        </div>
      </aside>
    </>
  );
}
