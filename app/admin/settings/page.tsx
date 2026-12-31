"use client";

import { SiteSettingsEditor } from "../components/SiteSettingsEditor";
import { useAdminShell } from "../admin-context";

export default function AdminSettingsPage() {
  const { language } = useAdminShell();
  return <SiteSettingsEditor language={language} />;
}
