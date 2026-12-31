"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { resolveMedia, useSettings } from "../../../lib/settings";
import { formatPrice } from "../../../lib/format";
import {
  applyDiscount,
  clearCart,
  hydrateCart,
  removeDiscount,
  useAppliedDiscount,
  useCartItems,
} from "../../../lib/cart";
import { createOrder } from "../../../lib/orders";
import { CartIcon, CheckIcon } from "./icons";

type PaymentKey = "cod" | "instapay" | "vodafone_cash";

export function ClassicCheckout() {
  const settings = useSettings();
  const checkout = settings.checkout;
  const cart = settings.cart;
  const items = useCartItems();
  const applied = useAppliedDiscount();

  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    notes: "",
  });
  const [payment, setPayment] = useState<PaymentKey>("cod");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  useEffect(() => {
    hydrateCart();
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
    [items]
  );
  const itemCount = items.reduce((n, i) => n + i.qty, 0);
  const discountAmount =
    applied && cart.discountEnabled
      ? Math.round(subtotal * (cart.discountPercent / 100) * 100) / 100
      : 0;

  const regionFee = useMemo(
    () =>
      checkout.governorates.find((g) => g.name === form.city)?.fee ??
      checkout.standardFee,
    [form.city, checkout]
  );

  const shippingFee = useMemo(() => {
    if (
      checkout.freeStandardEnabled &&
      subtotal >= cart.freeShippingThreshold
    ) {
      return 0;
    }
    return regionFee;
  }, [regionFee, checkout, subtotal, cart.freeShippingThreshold]);

  const total = subtotal - discountAmount + shippingFee;

  const patch = (part: Partial<typeof form>) => {
    setForm((current) => ({ ...current, ...part }));
    setErrors((current) => {
      const next = { ...current };
      for (const key of Object.keys(part)) delete next[key];
      return next;
    });
  };

  const pickReceipt = (file: File | undefined) => {
    if (!file) return;
    setReceipt(file);
    setErrors((current) => ({ ...current, receipt: "" }));
    if (receiptPreview) URL.revokeObjectURL(receiptPreview);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const needsReceipt = payment === "instapay" || payment === "vodafone_cash";

  const tryApply = (raw?: string) => {
    const code = (raw ?? codeInput).trim();
    if (!code || !cart.discountCode) {
      setCodeError(cart.discountInvalid);
      return;
    }
    if (code.toLowerCase() === cart.discountCode.toLowerCase()) {
      applyDiscount(cart.discountCode);
      setCodeInput("");
      setCodeError("");
    } else {
      setCodeError(cart.discountInvalid);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const next: Record<string, string> = {};
    if (!form.name.trim()) next.name = "Required";
    if (!form.phone.trim()) next.phone = "Required";
    if (!form.city) next.city = "Choose your governorate";
    if (!form.address.trim()) next.address = "Required";
    if (needsReceipt && !receipt) next.receipt = "Upload the payment receipt.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const data = new FormData();
    data.append("name", form.name.trim());
    data.append("phone", form.phone.trim());
    data.append("email", form.email.trim());
    data.append("address", form.address.trim());
    data.append("city", form.city.trim());
    data.append("notes", form.notes.trim());
    data.append("shippingMethod", "standard");
    data.append("paymentMethod", payment);
    data.append("subtotal", String(subtotal));
    data.append("shippingFee", String(shippingFee));
    data.append("discountAmount", String(discountAmount));
    data.append("total", String(total));
    data.append(
      "items",
      JSON.stringify(
        items.map((item) => ({
          productId: item.productId,
          name: item.name,
          size: item.size,
          price: item.price,
          qty: item.qty,
        }))
      )
    );
    if (receipt) data.append("receipt", receipt);

    setSubmitting(true);
    try {
      const orderId = await createOrder(data);
      clearCart();
      setDone(orderId);
    } catch {
      setErrors({ form: "Something went wrong. Please try again." });
    } finally {
      setSubmitting(false);
    }
  };

  if (!checkout.enabled) {
    return (
      <main className="c-page c-checkout-wrap">
        <div className="c-checkout__empty">
          <p>Checkout is disabled.</p>
          <Link className="c-cart__continue" href="/">
            Back to home
          </Link>
        </div>
      </main>
    );
  }

  if (done !== null) {
    return (
      <main className="c-page c-checkout-wrap">
        <div className="c-checkout__done">
          <span className="c-checkout__done-icon">
            <CheckIcon size={34} />
          </span>
          <h1 className="c-checkout__title">{checkout.successTitle}</h1>
          <p className="c-checkout__done-text">
            {checkout.successText.replace("{order}", String(done))}
          </p>
          <Link className="c-cart__continue" href="/">
            {checkout.backHome}
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="c-page c-checkout-wrap">
        <div className="c-checkout__empty">
          <span className="c-cart__empty-icon">
            <CartIcon size={30} />
          </span>
          <p className="c-checkout__empty-title">Your cart is empty</p>
          <p className="c-checkout__empty-text">
            Add products to your cart before checking out.
          </p>
          <Link className="c-cart__continue" href="/shop">
            Go to the shop
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="c-page c-checkout-wrap">
      <div className="c-checkout">
        <h1 className="c-checkout__title">{checkout.title}</h1>

        <div className="c-checkout__layout">
          <form className="c-checkout__form" onSubmit={handleSubmit} noValidate>
            {errors.form && (
              <p className="c-checkout__error c-checkout__error--form">
                {errors.form}
              </p>
            )}

            <section className="c-checkout__section">
              <h2 className="c-checkout__section-title">
                <span className="c-checkout__step">1</span>
                {checkout.infoTitle}
              </h2>
              <div className="c-checkout__grid">
                <label className="c-checkout__field">
                  <span>{checkout.nameLabel}</span>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                  {errors.name && (
                    <small className="c-checkout__field-error">
                      {errors.name}
                    </small>
                  )}
                </label>
                <label className="c-checkout__field">
                  <span>{checkout.phoneLabel}</span>
                  <input
                    type="tel"
                    value={form.phone}
                    onChange={(e) => patch({ phone: e.target.value })}
                  />
                  {errors.phone && (
                    <small className="c-checkout__field-error">
                      {errors.phone}
                    </small>
                  )}
                </label>
                <label className="c-checkout__field">
                  <span>{checkout.emailLabel}</span>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => patch({ email: e.target.value })}
                  />
                </label>
                <label className="c-checkout__field">
                  <span>{checkout.cityLabel}</span>
                  <select
                    value={form.city}
                    onChange={(e) => patch({ city: e.target.value })}
                  >
                    <option value="">Select…</option>
                    {checkout.governorates.map((g) => (
                      <option key={g.name} value={g.name}>
                        {g.name}
                      </option>
                    ))}
                  </select>
                  {errors.city && (
                    <small className="c-checkout__field-error">
                      {errors.city}
                    </small>
                  )}
                </label>
                <label className="c-checkout__field c-checkout__field--full">
                  <span>{checkout.addressLabel}</span>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => patch({ address: e.target.value })}
                  />
                  {errors.address && (
                    <small className="c-checkout__field-error">
                      {errors.address}
                    </small>
                  )}
                </label>
                <label className="c-checkout__field c-checkout__field--full">
                  <span>{checkout.notesLabel}</span>
                  <textarea
                    rows={2}
                    value={form.notes}
                    onChange={(e) => patch({ notes: e.target.value })}
                  />
                </label>
              </div>
            </section>

            <section className="c-checkout__section">
              <h2 className="c-checkout__section-title">
                <span className="c-checkout__step">2</span>
                {checkout.paymentTitle}
              </h2>
              <div className="c-checkout__options">
                <button
                  type="button"
                  className={`c-checkout__option${
                    payment === "cod" ? " c-checkout__option--active" : ""
                  }`}
                  onClick={() => {
                    setPayment("cod");
                    setErrors((current) => ({ ...current, receipt: "" }));
                  }}
                >
                  <span className="c-checkout__option-dot" />
                  <span className="c-checkout__option-label">
                    {checkout.codLabel}
                  </span>
                </button>
                <button
                  type="button"
                  className={`c-checkout__option${
                    payment === "instapay" ? " c-checkout__option--active" : ""
                  }`}
                  onClick={() => setPayment("instapay")}
                >
                  <span className="c-checkout__option-dot" />
                  <span className="c-checkout__option-label">
                    {checkout.instapayLabel}
                  </span>
                </button>
                <button
                  type="button"
                  className={`c-checkout__option${
                    payment === "vodafone_cash"
                      ? " c-checkout__option--active"
                      : ""
                  }`}
                  onClick={() => setPayment("vodafone_cash")}
                >
                  <span className="c-checkout__option-dot" />
                  <span className="c-checkout__option-label">
                    {checkout.vodafoneLabel}
                  </span>
                </button>
              </div>

              {payment === "instapay" && (
                <div className="c-checkout__pay-info">
                  <p className="c-checkout__pay-account">
                    {checkout.instapayHint.replace(
                      "{account}",
                      checkout.instapayAccount
                    )}
                  </p>
                </div>
              )}
              {payment === "vodafone_cash" && (
                <div className="c-checkout__pay-info">
                  <p className="c-checkout__pay-account">
                    {checkout.vodafoneHint.replace(
                      "{number}",
                      checkout.vodafoneNumber
                    )}
                  </p>
                </div>
              )}

              {needsReceipt && (
                <label className="c-checkout__receipt">
                  <span className="c-checkout__receipt-title">
                    {checkout.receiptLabel}
                  </span>
                  {receiptPreview ? (
                    <span className="c-checkout__receipt-preview">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={receiptPreview} alt="Receipt preview" />
                    </span>
                  ) : (
                    <span className="c-checkout__receipt-drop">
                      <span>{checkout.receiptHint}</span>
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    hidden
                    onChange={(e) => pickReceipt(e.target.files?.[0])}
                  />
                </label>
              )}
              {errors.receipt && (
                <p className="c-checkout__field-error c-checkout__receipt-error">
                  {errors.receipt}
                </p>
              )}
            </section>

            <button
              type="submit"
              className="c-checkout__submit"
              disabled={submitting}
            >
              {submitting ? "…" : checkout.placeOrder}
            </button>
          </form>

          <aside className="c-checkout__summary">
            <button
              type="button"
              className="c-checkout__summary-head"
              aria-expanded={summaryOpen}
              onClick={() => setSummaryOpen((o) => !o)}
            >
              <span className="c-checkout__summary-copy">
                <span className="c-checkout__summary-title">Your order</span>
                <span className="c-checkout__summary-count">
                  {itemCount} {itemCount === 1 ? "item" : "items"}
                </span>
              </span>
              <span className="c-checkout__summary-total">
                {formatPrice(total)}
              </span>
              <span
                className={`c-checkout__summary-chevron${
                  summaryOpen ? " is-open" : ""
                }`}
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none">
                  <path
                    d="M6 9l6 6 6-6"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>
            <div
              className={`c-checkout__summary-body${
                summaryOpen ? "" : " is-closed"
              }`}
            >
              <ul className="c-checkout__lines">
              {items.map((item) => (
                <li className="c-checkout__line" key={item.key}>
                  <span className="c-checkout__line-thumb">
                    {item.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolveMedia(item.image)}
                        alt={item.name}
                        loading="lazy"
                      />
                    ) : (
                      <span className="c-checkout__line-placeholder" />
                    )}
                  </span>
                  <span className="c-checkout__line-body">
                    <span className="c-checkout__line-name">{item.name}</span>
                    <span className="c-checkout__line-meta">
                      {item.size && (
                        <span className="c-checkout__line-size">
                          Size: {item.size}
                        </span>
                      )}
                      <span className="c-checkout__line-qty">
                        {item.qty} × {formatPrice(item.price)}
                      </span>
                    </span>
                  </span>
                  <span className="c-checkout__line-sub">
                    {formatPrice(item.price * item.qty)}
                  </span>
                </li>
              ))}
            </ul>

            {cart.discountEnabled && (
              <div className="c-checkout__discount">
                {applied ? (
                  <div className="c-checkout__discount-applied">
                    <span className="c-checkout__discount-badge">
                      {applied}
                    </span>
                    <span className="c-checkout__discount-note">
                      {cart.discountTitle} applied
                    </span>
                    <button
                      type="button"
                      className="c-checkout__discount-remove"
                      onClick={removeDiscount}
                    >
                      {cart.discountRemove}
                    </button>
                  </div>
                ) : (
                  <>
                    <p className="c-checkout__discount-title">
                      {cart.discountTitle}
                    </p>
                    <div className="c-checkout__discount-form">
                      <input
                        type="text"
                        value={codeInput}
                        placeholder={cart.discountPlaceholder}
                        onChange={(e) => {
                          setCodeInput(e.target.value);
                          setCodeError("");
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            tryApply();
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="c-checkout__discount-btn"
                        onClick={() => tryApply()}
                      >
                        {cart.discountApply}
                      </button>
                    </div>
                    {codeError && (
                      <p className="c-checkout__discount-error">{codeError}</p>
                    )}
                  </>
                )}
              </div>
            )}

            <div className="c-checkout__totals">
              <div className="c-checkout__total-row">
                <span>{cart.subtotal}</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              {discountAmount > 0 && (
                <div className="c-checkout__total-row">
                  <span>{cart.discountTitle}</span>
                  <strong>-{formatPrice(discountAmount)}</strong>
                </div>
              )}
              <div className="c-checkout__total-row">
                <span>{checkout.deliveryTitle}</span>
                <strong>
                  {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                </strong>
              </div>
              <div className="c-checkout__total-row c-checkout__total-row--final">
                <span>Total</span>
                <strong>{formatPrice(total)}</strong>
              </div>
            </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}