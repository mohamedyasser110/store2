"use client";

import { FontEditor } from "../components/FontEditor";
import { useAdminShell } from "../admin-context";

export default function AdminFontsPage() {
  const { language } = useAdminShell();
  return <FontEditor language={language} />;
}