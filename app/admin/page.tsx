"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "../components/Icon";
import { fetchProducts, fetchSections } from "../lib/catalog";
import { fetchOrders, type Order } from "../lib/orders";
import { formatPrice } from "../lib/format";
import { useAdminShell } from "./admin-context";

const DAYS = 30;
const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

const STATUS_META: Record<string, { ar: string; en: string; color: string }> = {
  pending: { ar: "قيد الانتظار", en: "Pending", color: "#f59e0b" },
  accept: { ar: "مقبول", en: "Accepted", color: "#16a34a" },
  reject: { ar: "مرفوض", en: "Rejected", color: "#ef4444" },
};

const PAYMENT_META: Record<string, { ar: string; en: string; color: string }> = {
  cod: { ar: "الدفع عند الاستلام", en: "Cash on delivery", color: "#10b981" },
  instapay: { ar: "إنستاباي", en: "InstaPay", color: "#8b5cf6" },
  vodafone_cash: { ar: "فودافون كاش", en: "Vodafone Cash", color: "#3b82f6" },
};

function legendLabel(key: string, meta: Record<string, { ar: string; en: string; color: string }>, t: boolean): string {
  const item = meta[key];
  return item ? (t ? item.ar : item.en) : key;
}

export default function AdminOverviewPage() {
  const { language, isArabic } = useAdminShell();
  const t = language === "ar";
  const locale = isArabic ? "ar-EG" : "en-US";

  const [productCount, setProductCount] = useState(0);
  const [sectionCount, setSectionCount] = useState(0);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all([fetchSections(), fetchProducts(), fetchOrders()])
      .then(([sections, products, nextOrders]) => {
        if (!alive) return;
        setSectionCount(sections.length);
        setProductCount(products.length);
        setOrders(nextOrders);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setError(
          t
            ? "تعذر تحميل البيانات. تأكد من تسجيل الدخول وأن الخادم يعمل."
            : "Could not load data. Make sure you are logged in and the server is running."
        );
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  const stats = useMemo(() => {
    const orderCount = orders.length;
    const totalSales = orders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    const itemsSold = orders.reduce(
      (sum, order) =>
        sum + (order.items ?? []).reduce((s, item) => s + (Number(item.qty) || 0), 0),
      0
    );
    const shippingCollected = orders.reduce(
      (sum, order) => sum + (Number(order.shippingFee) || 0),
      0
    );
    const discounts = orders.reduce(
      (sum, order) => sum + (Number(order.discountAmount) || 0),
      0
    );
    const codTotal = orders.reduce(
      (sum, order) =>
        sum + ((order.paymentMethod === "cod" ? Number(order.total) || 0 : 0)),
      0
    );
    const shipped = orders.filter((order) => (order.tracking || "").trim() !== "").length;
    return {
      orderCount,
      totalSales,
      avgOrder: orderCount > 0 ? totalSales / orderCount : 0,
      itemsSold,
      shippingCollected,
      discounts,
      codTotal,
      shipped,
    };
  }, [orders]);

  const chart = useMemo(() => {
    const today = new Date();
    const days = Array.from({ length: DAYS }, (_, i) => {
      const d = new Date(today);
      d.setDate(d.getDate() - (DAYS - 1 - i));
      return { key: dayKey(d), label: d.getDate(), sales: 0 };
    });
    const byKey = new Map(days.map((d) => [d.key, d]));
    for (const order of orders) {
      const k = (order.createdAt || "").slice(0, 10);
      const bucket = byKey.get(k);
      if (bucket) bucket.sales += Number(order.total) || 0;
    }
    const max = Math.max(1, ...days.map((d) => d.sales));
    return { days, max, hasSales: max > 1 };
  }, [orders]);

  const statusSplit = useMemo(() => {
    const counts: Record<string, number> = { pending: 0, accept: 0, reject: 0 };
    for (const order of orders) {
      const s = order.status ?? "pending";
      counts[s in counts ? s : "pending"] += 1;
    }
    return counts;
  }, [orders]);

  const paymentSplit = useMemo(() => {
    const rows: Record<string, { count: number; total: number }> = {};
    for (const order of orders) {
      const p = order.paymentMethod ?? "cod";
      const r = (rows[p] ??= { count: 0, total: 0 });
      r.count += 1;
      r.total += Number(order.total) || 0;
    }
    return rows;
  }, [orders]);

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; amount: number }>();
    for (const order of orders) {
      for (const item of order.items ?? []) {
        const key = item.productId != null ? `p${item.productId}` : `n${item.name}`;
        const qty = Number(item.qty) || 0;
        const amount = qty * (Number(item.price) || 0);
        const existing = map.get(key);
        if (existing) {
          existing.qty += qty;
          existing.amount += amount;
        } else {
          map.set(key, { name: item.name || "#" + (item.productId ?? ""), qty, amount });
        }
      }
    }
    return [...map.values()].sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [orders]);

  const citySplit = useMemo(() => {
    const map = new Map<string, { count: number; total: number }>();
    for (const order of orders) {
      const c = (order.city || "").trim() || "—";
      const r = map.get(c) ?? { count: 0, total: 0 };
      r.count += 1;
      r.total += Number(order.total) || 0;
      map.set(c, r);
    }
    const rows = [...map.entries()].sort((a, b) => b[1].count - a[1].count);
    const top = rows.slice(0, 6);
    const rest = rows.slice(6).reduce(
      (acc, [, r]) => {
        acc.count += r.count;
        acc.total += r.total;
        return acc;
      },
      { count: 0, total: 0 }
    );
    if (rest.count > 0) top.push(["other", rest] as [string, { count: number; total: number }]);
    return top;
  }, [orders]);

  const cards = [
    {
      key: "sales",
      label: t ? "إجمالي المبيعات" : "Total sales",
      value: loading ? "—" : formatPrice(stats.totalSales),
      icon: "document" as const,
      href: "/admin/orders",
      tone: "tone-emerald",
    },
    {
      key: "orders",
      label: t ? "الطلبات" : "Orders",
      value: loading ? "—" : stats.orderCount.toLocaleString(locale),
      icon: "bag" as const,
      href: "/admin/orders",
      tone: "tone-amber",
    },
    {
      key: "aov",
      label: t ? "متوسط قيمة الطلب" : "Avg order value",
      value: loading ? "—" : formatPrice(stats.avgOrder),
      icon: "grid" as const,
      href: "/admin/orders",
      tone: "tone-indigo",
    },
    {
      key: "items",
      label: t ? "القطع المباعة" : "Items sold",
      value: loading ? "—" : stats.itemsSold.toLocaleString(locale),
      icon: "layers" as const,
      href: "/admin/catalog",
      tone: "tone-teal",
    },
  ];

  const bestDay = chart.days.reduce((best, day) => (day.sales > best.sales ? day : best), chart.days[0]);

  const pct = (value: number, total: number) =>
    total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="admin-page">
      <div className="admin-page-head">
        <div>
          <h1>{t ? "نظرة عامة" : "Overview"}</h1>
          <p>
            {t
              ? "لوحة إحصائيات متجرك — المبيعات والطلبات والمنتجات والتوصيل في مكان واحد."
              : "Your store dashboard — sales, orders, products and delivery in one place."}
          </p>
        </div>
        <div className="admin-page-actions">
          <Link className="admin-action" href="/admin/orders">
            <Icon name="bag" />
            <span>{t ? "الطلبات" : "Orders"}</span>
          </Link>
          <Link className="admin-action admin-action--primary" href="/admin/settings">
            <Icon name="settings" />
            <span>{t ? "إعدادات الموقع" : "Site settings"}</span>
          </Link>
        </div>
      </div>

      {error && <p className="settings-error">{error}</p>}

      <div className="admin-stats">
        {cards.map((card) => (
          <Link className={`admin-stat ${card.tone}`} href={card.href} key={card.key}>
            <span className="admin-stat__icon">
              <Icon name={card.icon} />
            </span>
            <span className="admin-stat__value">{card.value}</span>
            <span className="admin-stat__label">{card.label}</span>
          </Link>
        ))}
      </div>

      <div className="admin-cols">
        <section className="settings-card tone-slate">
          <div className="admin-card-head">
            <h3>{t ? "المبيعات — آخر 30 يوم" : "Sales — last 30 days"}</h3>
            <span className="admin-muted">
              {loading ? "—" : formatPrice(stats.totalSales)}
            </span>
          </div>
          {loading ? (
            <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
          ) : !chart.hasSales ? (
            <span className="settings-hero-empty">
              {t ? "لا توجد مبيعات في آخر 30 يوم." : "No sales in the last 30 days."}
            </span>
          ) : (
            <>
              <div className="admin-chart">
                {chart.days.map((day, i) => (
                  <div className="admin-chart-col" key={day.key}>
                    <div className="admin-chart-track">
                      <div
                        className="admin-chart-bar"
                        style={{ height: `${(day.sales / chart.max) * 100}%` }}
                        title={`${day.key} · ${formatPrice(day.sales)}`}
                      />
                    </div>
                    {(i % 5 === 0 || i === DAYS - 1) && (
                      <span className="admin-chart-x">{day.label}</span>
                    )}
                  </div>
                ))}
              </div>
              <div className="admin-chart-summary">
                <span>
                  {t ? "أفضل يوم:" : "Best day:"}{" "}
                  <strong>{formatPrice(bestDay.sales)}</strong>
                </span>
                <span>
                  {t ? "متوسط يومي:" : "Daily average:"}{" "}
                  <strong>{formatPrice(stats.totalSales / DAYS)}</strong>
                </span>
              </div>
            </>
          )}
        </section>

        <section className="settings-card tone-slate">
          <div className="admin-card-head">
            <h3>{t ? "حالات الطلبات" : "Order statuses"}</h3>
            <Link className="admin-link" href="/admin/orders">
              {t ? "عرض الكل" : "View all"}
            </Link>
          </div>
          {loading ? (
            <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
          ) : stats.orderCount === 0 ? (
            <span className="settings-hero-empty">{t ? "لا توجد طلبات بعد." : "No orders yet."}</span>
          ) : (
            <>
              <div className="admin-stacked">
                {(["pending", "accept", "reject"] as const).map((key) => {
                  const count = statusSplit[key];
                  if (count === 0) return null;
                  return (
                    <span
                      key={key}
                      style={{ flexGrow: count, background: STATUS_META[key].color }}
                      title={`${legendLabel(key, STATUS_META, t)} · ${count}`}
                    />
                  );
                })}
              </div>
              <ul className="admin-split">
                {(["pending", "accept", "reject"] as const).map((key) => {
                  const count = statusSplit[key];
                  if (count === 0) return null;
                  return (
                    <li className="admin-hbar" key={key}>
                      <span className="admin-hbar__dot" style={{ background: STATUS_META[key].color }} />
                      <span className="admin-hbar__label">{legendLabel(key, STATUS_META, t)}</span>
                      <span className="admin-hbar__value">
                        {count.toLocaleString(locale)} · {pct(statusSplit[key], stats.orderCount)}%
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="admin-chart-summary">
                <span>
                  {t ? "إجمالي:" : "Total:"}{" "}
                  <strong>{stats.orderCount.toLocaleString(locale)}</strong>
                </span>
                <span>
                  {t ? "استلام نقدي (COD):" : "Cash on delivery:"}{" "}
                  <strong>{formatPrice(stats.codTotal)}</strong>
                </span>
              </div>
            </>
          )}
        </section>
      </div>

      <div className="admin-cols">
        <section className="settings-card tone-slate">
          <div className="admin-card-head">
            <h3>{t ? "أفضل المنتجات مبيعًا" : "Top products"}</h3>
            <Link className="admin-link" href="/admin/catalog">
              {t ? "المنتجات" : "Products"}
            </Link>
          </div>
          {loading ? (
            <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
          ) : topProducts.length === 0 ? (
            <span className="settings-hero-empty">{t ? "لا مبيعات بعد." : "No sold items yet."}</span>
          ) : (
            <ul className="admin-list">
              {topProducts.map((product, i) => (
                <li className="admin-row" key={product.name}>
                  <span className="admin-row__rank">{i + 1}</span>
                  <span className="admin-row__main">
                    <span className="admin-row__name">{product.name}</span>
                    <span className="admin-row__sub">
                      {t ? "الكمية المبيعة:" : "Qty sold:"}{" "}
                      {product.qty.toLocaleString(locale)}
                    </span>
                  </span>
                  <strong className="admin-row__value">{formatPrice(product.amount)}</strong>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="settings-card tone-slate">
          <div className="admin-card-head">
            <h3>{t ? "طرق الدفع" : "Payment methods"}</h3>
          </div>
          {loading ? (
            <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
          ) : stats.orderCount === 0 ? (
            <span className="settings-hero-empty">{t ? "لا توجد طلبات بعد." : "No orders yet."}</span>
          ) : (
            <ul className="admin-split">
              {Object.entries(paymentSplit).map(([key, row]) => (
                <li className="admin-hbar" key={key}>
                  <span
                    className="admin-hbar__dot"
                    style={{ background: PAYMENT_META[key]?.color ?? "#94a3b8" }}
                  />
                  <span className="admin-hbar__label">
                    {legendLabel(key, PAYMENT_META, t)}
                    <span className="admin-hbar__count">
                      {row.count.toLocaleString(locale)}
                    </span>
                  </span>
                  <span className="admin-hbar__value">{formatPrice(row.total)}</span>
                </li>
              ))}
              <li className="admin-total-line">
                <span>
                  {t ? "رسوم التوصيل المحصّلة:" : "Delivery fees collected:"}{" "}
                  <strong>{formatPrice(stats.shippingCollected)}</strong>
                </span>
                <span>
                  {t ? "الخصومات:" : "Discounts:"}{" "}
                  <strong>-{formatPrice(stats.discounts)}</strong>
                </span>
              </li>
            </ul>
          )}
        </section>
      </div>

      <div className="admin-cols">
        <section className="settings-card tone-slate">
          <div className="admin-card-head">
            <h3>{t ? "المحافظات" : "Governorates"}</h3>
            <span className="admin-muted">
              {t ? "حسب عدد الطلبات" : "by order count"}
            </span>
          </div>
          {loading ? (
            <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
          ) : citySplit.length === 0 ? (
            <span className="settings-hero-empty">{t ? "لا توجد طلبات بعد." : "No orders yet."}</span>
          ) : (
            <ul className="admin-split">
              {citySplit.map(([city, row]) => (
                <li className="admin-hbar" key={city}>
                  <span className="admin-hbar__label">
                    {city === "other"
                      ? t
                        ? "أخرى"
                        : "Other"
                      : city}
                    <span className="admin-hbar__count">{row.count.toLocaleString(locale)}</span>
                  </span>
                  <span className="admin-hbar__value">{formatPrice(row.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="settings-card tone-slate">
          <div className="admin-card-head">
            <h3>{t ? "الشحن مع Bosta" : "Bosta shipping"}</h3>
            <Link className="admin-link" href="/admin/shipping">
              {t ? "الشحن" : "Shipping"}
            </Link>
          </div>
          {loading ? (
            <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
          ) : (
            <>
              <div className="admin-big">
                <strong>{stats.shipped.toLocaleString(locale)}</strong>
                <span>
                  {t ? "من" : "of"} {stats.orderCount.toLocaleString(locale)}{" "}
                  {t ? "شحنة مرسلة للشركة" : "shipments sent"}
                </span>
              </div>
              <div className="admin-stacked">
                <span
                  style={{
                    width: `${pct(stats.shipped, stats.orderCount)}%`,
                    background: "var(--accent)",
                  }}
                />
              </div>
              <div className="admin-chart-summary">
                <span>
                  {t ? "رقم تتبع متاح" : "With tracking"}{" "}
                  <strong>
                    {pct(stats.shipped, stats.orderCount)}%
                  </strong>
                </span>
              </div>
              <div className="admin-chart-summary">
                <span>
                  {t ? "القطع المباعة" : "Items sold"}{" "}
                  <strong>{stats.itemsSold.toLocaleString(locale)}</strong>
                </span>
                <span>
                  {t ? "المنتجات:" : "Products:"}{" "}
                  <strong>{productCount.toLocaleString(locale)}</strong>
                </span>
                <span>
                  {t ? "السكاشن:" : "Sections:"}{" "}
                  <strong>{sectionCount.toLocaleString(locale)}</strong>
                </span>
              </div>
            </>
          )}
        </section>
      </div>

      <section className="settings-card tone-slate">
        <div className="admin-card-head">
          <h3>{t ? "أحدث الطلبات" : "Recent orders"}</h3>
          <Link className="admin-link" href="/admin/orders">
            {t ? "عرض الكل" : "View all"}
          </Link>
        </div>

        {loading ? (
          <span className="settings-hero-empty">{t ? "جارٍ التحميل…" : "Loading…"}</span>
        ) : orders.length === 0 ? (
          <span className="settings-hero-empty">{t ? "لا توجد طلبات بعد." : "No orders yet."}</span>
        ) : (
          <ul className="admin-orders">
            {orders.slice(0, 8).map((order) => (
              <li className="admin-order" key={order.id}>
                <span className="admin-order__id">#{order.id}</span>
                <span className="admin-order__name">{order.name}</span>
                <span className="admin-order__date">{order.createdAt}</span>
                <span className="admin-order__total">{formatPrice(order.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}