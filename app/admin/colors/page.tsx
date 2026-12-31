"use client";

import { ColorsEditor } from "../components/ColorsEditor";
import { useAdminShell } from "../admin-context";

export default function AdminColorsPage() {
  const { language } = useAdminShell();
  return <ColorsEditor language={language} />;
}