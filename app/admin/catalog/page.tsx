"use client";

import { CatalogEditor } from "../components/CatalogEditor";
import { useAdminShell } from "../admin-context";

export default function AdminCatalogPage() {
  const { language } = useAdminShell();
  return <CatalogEditor language={language} />;
}
