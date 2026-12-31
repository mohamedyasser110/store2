"use client";

import { ShippingEditor } from "../components/ShippingEditor";
import { useAdminShell } from "../admin-context";

export default function AdminShippingPage() {
  const { language } = useAdminShell();
  return <ShippingEditor language={language} />;
}