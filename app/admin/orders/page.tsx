"use client";

import { OrdersEditor } from "../components/OrdersEditor";
import { useAdminShell } from "../admin-context";

export default function AdminOrdersPage() {
  const { language } = useAdminShell();
  return <OrdersEditor language={language} />;
}
