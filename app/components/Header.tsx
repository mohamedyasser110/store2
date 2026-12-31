import { Icon } from "./Icon";

export function Header({ onMenu, sidebarOpen, language, onLanguageChange, onLogout, userName, title }: { onMenu: () => void; sidebarOpen: boolean; language: "ar" | "en"; onLanguageChange: () => void; onLogout: () => void; userName?: string; title?: string }) {
  const isArabic = language === "ar";
  const displayName = userName || (isArabic ? "محمد ياسر" : "Mohamed Yasser");
  const initials = displayName.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const contextTitle = title || (isArabic ? "نظرة عامة" : "Overview");
  return <header className="header">
    <div className="header-left"><button className="icon-button menu-button" onClick={onMenu} aria-label={sidebarOpen ? (isArabic ? "إغلاق القائمة" : "Close navigation") : (isArabic ? "فتح القائمة" : "Open navigation")}><Icon name="menu" /></button><div className="header-context"><span className="context-title">{contextTitle}</span></div></div>
    <div className="header-actions"><button className="logout-button" type="button" onClick={onLogout}><Icon name="logout" /><span>{isArabic ? "تسجيل الخروج" : "Logout"}</span></button><button className="language-toggle" type="button" onClick={onLanguageChange} aria-label={isArabic ? "Switch to English" : "التبديل إلى العربية"}>{isArabic ? "EN" : "ع"}</button><div className="header-user"><span>{displayName}</span><span className="header-avatar">{initials}</span></div></div>
  </header>;
}
