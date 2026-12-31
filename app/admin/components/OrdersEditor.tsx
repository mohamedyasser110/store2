"use client";

import { useEffect, useState } from "react";
import { fetchOrders, updateOrder, type Order, type OrderStatus } from "../../lib/orders";
import {
  createShipment,
  trackShipment,
  type TrackingState,
} from "../../lib/shipping";
import { resolveMedia } from "../../lib/settings";
import { formatPrice } from "../../lib/format";

const SHIPPING_LABEL: Record<string, string> = {
  standard: "Standard",
  express: "Express",
};

const PAYMENT_LABEL: Record<string, string> = {
  cod: "Cash on delivery",
  instapay: "InstaPay",
  vodafone_cash: "Vodafone Cash",
};

const CARRIER_LABEL: Record<string, string> = {
  bosta: "Bosta",
};

const TRACK_STATE_LABEL: Record<string, { ar: string; en: string }> = {
  delivered: { ar: "تم التسليم", en: "Delivered" },
  picked_up: { ar: "تم الاستلام", en: "Picked up" },
  in_transit: { ar: "في الطريق", en: "In transit" },
  "Pickup requested": { ar: "في انتظار الاستلام", en: "Waiting for pickup" },
  "Picked up": { ar: "تم الاستلام من المتجر", en: "Picked up from store" },
  "Received at warehouse": { ar: "وصل إلى المستودع", en: "Received at warehouse" },
  "In transit between Hubs": { ar: "في الطريق بين الفروع", en: "In transit between hubs" },
  Delivering: { ar: "خارج للتوصيل", en: "Out for delivery" },
  "Arrived at customer": { ar: "وصل إلى العميل", en: "Arrived at customer" },
  Delivered: { ar: "تم التسليم", en: "Delivered" },
  "Returned to business": { ar: "رجع إلى المتجر", en: "Returned to business" },
  Canceled: { ar: "تم الإلغاء", en: "Cancelled" },
  Terminated: { ar: "تم الإنهاء", en: "Terminated" },
  Exception: { ar: "مشكلة في التسليم", en: "Delivery exception" },
  Lost: { ar: "مفقود", en: "Lost" },
  Damaged: { ar: "تالف", en: "Damaged" },
};

function trackStateLabel(state: string, t: boolean): string {
  const label = TRACK_STATE_LABEL[state];
  if (!label) return state;
  return t ? label.ar : label.en;
}

function formatTrackTime(raw: string, t: boolean): string {
  if (!raw) return "";
  const date = new Date(raw);
  if (Number.isNaN(date.getTime())) return raw;
  try {
    return date.toLocaleString(t ? "ar-EG" : "en-GB", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return raw;
  }
}

const STATUS_ORDER: OrderStatus[] = ["pending", "accept", "reject"];

const STATUS_LABEL: Record<OrderStatus, { ar: string; en: string }> = {
  pending: { ar: "قيد الانتظار", en: "Pending" },
  accept: { ar: "مقبول", en: "Accepted" },
  reject: { ar: "مرفوض", en: "Rejected" },
};

function OrderCard({
  order,
  language,
  onViewReceipt,
  onOrderChange,
}: {
  order: Order;
  language: "ar" | "en";
  onViewReceipt: (image: string) => void;
  onOrderChange: (id: number, patch: Partial<Order>) => void;
}) {
  const t = language === "ar";
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [tracking, setTracking] = useState(order.tracking);
  const [carrier, setCarrier] = useState(order.carrier);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [trackingPane, setTrackingPane] = useState<{
    loading: boolean;
    states: TrackingState[];
    error: string;
  } | null>(null);

  async function setOrderStatus(next: OrderStatus) {
    setBusy(true);
    setError("");
    try {
      await updateOrder(order.id, next);
      setStatus(next);
      onOrderChange(order.id, { status: next });
    } catch {
      setError(t ? "تعذر الحفظ." : "Could not save.");
    } finally {
      setBusy(false);
    }
  }

  async function sendToCarrier() {
    setBusy(true);
    setError("");
    try {
      const result = await createShipment(order.id);
      setTracking(result.tracking);
      setCarrier("bosta");
      onOrderChange(order.id, { tracking: result.tracking, carrier: "bosta" });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : t
            ? "تعذر إرسال الشحنة."
            : "Could not create the shipment."
      );
    } finally {
      setBusy(false);
    }
  }

  async function loadTracking() {
    if (!trackingPane || trackingPane.states.length === 0) {
      setTrackingPane({ loading: true, states: [], error: "" });
    }
    try {
      const result = await trackShipment(order.id);
      setTrackingPane({ loading: false, states: result.states, error: "" });
    } catch (e) {
      setTrackingPane({
        loading: false,
        states: [],
        error: e instanceof Error ? e.message : "Tracking failed.",
      });
    }
  }

  return (
    <section className="settings-card orders-card tone-amber" key={order.id}>
      <div className="orders-head">
        <div className="orders-head-info">
          <h3 className="orders-id">#{order.id}</h3>
          <span className={`orders-status orders-status--${status}`}>
            {t ? STATUS_LABEL[status].ar : STATUS_LABEL[status].en}
          </span>
          <span className="orders-date">{order.createdAt}</span>
        </div>
        <div className="orders-badges">
          <span className="orders-badge">
            {SHIPPING_LABEL[order.shippingMethod] ?? order.shippingMethod}{" "}
            · {formatPrice(order.shippingFee)}
          </span>
          <span className="orders-badge">
            {PAYMENT_LABEL[order.paymentMethod] ?? order.paymentMethod}
          </span>
        </div>
      </div>

      <div className="orders-grid">
        <div className="orders-col">
          <p className="orders-label">{t ? "العميل" : "Customer"}</p>
          <p className="orders-value">{order.name}</p>
          <p className="orders-sub">{order.phone}</p>
          {order.email && <p className="orders-sub">{order.email}</p>}
          <p className="orders-sub">
            {order.address}
            {order.city ? `, ${order.city}` : ""}
          </p>
          {order.notes && <p className="orders-sub">{order.notes}</p>}
        </div>

        <div className="orders-col">
          <p className="orders-label">{t ? "المنتجات" : "Items"}</p>
          <ul className="orders-items">
            {order.items.map((item, index) => (
              <li className="orders-sub" key={index}>
                {item.name}
                {item.size ? ` — ${item.size}` : ""} × {item.qty} ·{" "}
                {formatPrice(item.price * item.qty)}
              </li>
            ))}
          </ul>
          <div className="orders-totals">
            <p className="orders-sub">
              {t ? "المجموع" : "Subtotal"}: {formatPrice(order.subtotal)}
            </p>
            {order.discountAmount > 0 && (
              <p className="orders-sub">
                {t ? "الخصم" : "Discount"}: -{formatPrice(order.discountAmount)}
              </p>
            )}
            <p className="orders-total">
              {t ? "الإجمالي" : "Total"}: {formatPrice(order.total)}
            </p>
          </div>
        </div>
      </div>

      <div className="orders-manage">
        <div className="orders-status-btns">
          {STATUS_ORDER.map((s) => (
            <button
              key={s}
              type="button"
              className={`orders-status-btn${status === s ? " is-active" : ""}${
                status === s ? ` orders-status-btn--${s}` : ""
              }`}
              disabled={busy}
              onClick={() => setOrderStatus(s)}
            >
              {t ? STATUS_LABEL[s].ar : STATUS_LABEL[s].en}
            </button>
          ))}
        </div>

        <div className="orders-shipment">
          {tracking ? (
            <>
              <button
                type="button"
                className={`orders-track-link${trackingPane && trackingPane.states.length > 0 ? " is-open" : ""}`}
                onClick={loadTracking}
                disabled={busy}
              >
                {CARRIER_LABEL[carrier] ?? carrier} · {tracking}
                {trackingPane && trackingPane.loading ? " …" : ""}
              </button>
              {trackingPane && trackingPane.states.length === 0 && !trackingPane.loading && (
                <button type="button" className="orders-track-btn" onClick={loadTracking}>
                  {t ? "تتبع" : "Track"}
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className="orders-ship-btn"
              onClick={sendToCarrier}
              disabled={busy}
            >
              {t ? "إرسال للشركة" : "Send to carrier"}
            </button>
          )}
          {trackingPane && trackingPane.error && (
            <p className="settings-error">{trackingPane.error}</p>
          )}
          {trackingPane && trackingPane.states.length > 0 && (
            <ul className="orders-timeline">
              {trackingPane.states.map((s, index) => (
                <li key={index}>
                  <span className="orders-timeline-dot" />
                  <span className="orders-timeline-state">
                    {trackStateLabel(s.state, t)}
                  </span>
                  <span className="orders-timeline-time">{formatTrackTime(s.timestamp, t)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && <p className="settings-error">{error}</p>}
      </div>

      {order.receiptImage && (
        <button
          type="button"
          className="orders-receipt"
          onClick={() => onViewReceipt(order.receiptImage)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolveMedia(order.receiptImage)} alt="Receipt" />
          <span>{t ? "عرض إيصال الدفع" : "View payment receipt"}</span>
        </button>
      )}
    </section>
  );
}

export function OrdersEditor({ language }: { language: "ar" | "en" }) {
  const t = language === "ar";
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [receiptImg, setReceiptImg] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchOrders()
      .then((rows) => {
        if (!alive) return;
        setOrders(rows);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setError(
          t
            ? "تعذر تحميل الطلبات. تأكد من تسجيل الدخول."
            : "Could not load orders. Make sure you are logged in."
        );
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  if (loading) {
    return (
      <div className="settings-editor">
        {t ? "جارٍ التحميل…" : "Loading…"}
      </div>
    );
  }

  if (error) {
    return (
      <div className="settings-editor">
        <p className="settings-error">{error}</p>
      </div>
    );
  }

  function handleOrderChange(id: number, patch: Partial<Order>) {
    setOrders((current) =>
      current.map((order) => (order.id === id ? { ...order, ...patch } : order))
    );
  }

  return (
    <div className="settings-editor">
      <div className="settings-editor-head">
        <h2>{t ? "الطلبات" : "Orders"}</h2>
        <p>
          {t
            ? "الطلبات اللي عليت من صفحة الشراء، مع إيصالات الدفع للإنستاباي وفودافون كاش."
            : "Orders placed from the checkout page, including payment receipts for InstaPay and Vodafone Cash."}
        </p>
      </div>

      {orders.length === 0 && (
        <div className="settings-card tone-amber">
          <span className="settings-hero-empty">
            {t ? "لا توجد طلبات بعد." : "No orders yet."}
          </span>
        </div>
      )}

      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          language={language}
          onViewReceipt={setReceiptImg}
          onOrderChange={handleOrderChange}
        />
      ))}

      {receiptImg && (
        <div className="orders-lightbox" onClick={() => setReceiptImg(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={resolveMedia(receiptImg)} alt="Receipt" />
          <button type="button" className="orders-lightbox-close" aria-label="Close">
            ×
          </button>
        </div>
      )}
    </div>
  );
}