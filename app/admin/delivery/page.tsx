"use client";

import { DeliveryEditor } from "../components/DeliveryEditor";
import { useAdminShell } from "../admin-context";

export default function AdminDeliveryPage() {
  const { language } = useAdminShell();
  return <DeliveryEditor language={language} />;
}