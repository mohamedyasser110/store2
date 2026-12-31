"use client";

export type OrderItem = {
  productId: number | null;
  name: string;
  size: string;
  price: number;
  qty: number;
};

export type OrderStatus = "pending" | "accept" | "reject";

export type Order = {
  id: number;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  notes: string;
  shippingMethod: string;
  shippingFee: number;
  subtotal: number;
  discountAmount: number;
  total: number;
  paymentMethod: string;
  receiptImage: string;
  bolety: string;
  carrier: string;
  tracking: string;
  carrierRef: string;
  status: OrderStatus;
  createdAt: string;
  items: OrderItem[];
};

const BACKEND_BASE = "/api/backend";

export async function createOrder(form: FormData): Promise<number> {
  const res = await fetch(`${BACKEND_BASE}/orders.php`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error(`Order failed (${res.status})`);
  const body = (await res.json()) as { success: boolean; orderId?: number };
  if (!body.success || !body.orderId) throw new Error("Order failed.");
  return body.orderId;
}

export async function fetchOrders(): Promise<Order[]> {
  const res = await fetch(`${BACKEND_BASE}/orders.php`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Orders request failed (${res.status})`);
  const body = (await res.json()) as { success: boolean; orders?: Order[] };
  return body.success && body.orders ? body.orders : [];
}

export async function updateOrder(
  id: number,
  status: OrderStatus,
  bolety = ""
): Promise<void> {
  const body = new FormData();
  body.append("action", "update");
  body.append("id", String(id));
  body.append("status", status);
  body.append("bolety", bolety);
  const res = await fetch(`${BACKEND_BASE}/orders.php`, {
    method: "POST",
    credentials: "include",
    body,
  });
  if (!res.ok) throw new Error(`Order update failed (${res.status})`);
  const json = (await res.json()) as { success: boolean };
  if (!json.success) throw new Error("Order update failed.");
}