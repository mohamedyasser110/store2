const BACKEND_BASE = "/api/backend";
const SHIPPING_URL = `${BACKEND_BASE}/shipping.php`;

export type ShippingConfig = {
  provider: string;
  apiKey: string;
  baseUrl: string;
  pickupFrom: string;
  pickupTo: string;
  senderName: string;
  senderPhone: string;
};

export const DEFAULT_SHIPPING_CONFIG: ShippingConfig = {
  provider: "bosta",
  apiKey: "",
  baseUrl: "https://app.bosta.co/api/v2",
  pickupFrom: "10:00",
  pickupTo: "22:00",
  senderName: "",
  senderPhone: "",
};

export type TrackingState = {
  state: string;
  timestamp: string;
};

export type TrackResult = {
  tracking: string;
  states: TrackingState[];
};

async function post(action: string, body: Record<string, unknown> = {}) {
  const res = await fetch(SHIPPING_URL, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...body }),
  });
  const json = (await res.json().catch(() => ({}))) as {
    success: boolean;
    message?: string;
  };
  if (!res.ok || !json.success) {
    throw new Error(json.message ?? `Request failed (${res.status})`);
  }
  return json;
}

export async function fetchShippingConfig(): Promise<ShippingConfig> {
  const res = await fetch(SHIPPING_URL, { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new Error(`Shipping config request failed (${res.status})`);
  const body = (await res.json()) as {
    success: boolean;
    config?: ShippingConfig;
  };
  if (!body.success || !body.config) return DEFAULT_SHIPPING_CONFIG;
  return { ...DEFAULT_SHIPPING_CONFIG, ...body.config };
}

export async function saveShippingConfig(config: ShippingConfig): Promise<void> {
  await post("save_config", { ...config });
}

export async function testShipping(): Promise<string> {
  const json = (await post("test")) as { message?: string };
  return json.message ?? "OK";
}

export async function syncGovernorates(): Promise<{ count: number; total: number; message: string }> {
  const json = (await post("sync_cities")) as {
    count?: number;
    total?: number;
    message?: string;
  };
  return {
    count: json.count ?? 0,
    total: json.total ?? 0,
    message: json.message ?? "Synced",
  };
}

export async function createShipment(orderId: number): Promise<{ tracking: string }> {
  const json = (await post("create", { orderId })) as { tracking?: string };
  if (!json.tracking) throw new Error("No tracking number returned.");
  return { tracking: json.tracking };
}

export async function trackShipment(orderId: number): Promise<TrackResult> {
  const json = (await post("track", { orderId })) as {
    tracking?: string;
    states?: TrackingState[];
  };
  return {
    tracking: json.tracking ?? "",
    states: Array.isArray(json.states) ? json.states : [],
  };
}