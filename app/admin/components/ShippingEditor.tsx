"use client";

import { useEffect, useState } from "react";
import {
  fetchShippingConfig,
  saveShippingConfig,
  testShipping,
  syncGovernorates,
  DEFAULT_SHIPPING_CONFIG,
  type ShippingConfig,
} from "../../lib/shipping";

const PROVIDERS: { key: string; labelAr: string; labelEn: string; ready: boolean }[] = [
  { key: "bosta", labelAr: "Bosta", labelEn: "Bosta", ready: true },
  { key: "smsa", labelAr: "SMSA Express", labelEn: "SMSA Express", ready: false },
  { key: "aramex", labelAr: "Aramex", labelEn: "Aramex", ready: false },
  { key: "postegy", labelAr: "البريد المصري (Postegy)", labelEn: "Egyptian Post", ready: false },
];

export function ShippingEditor({ language }: { language: "ar" | "en" }) {
  const t = language === "ar";
  const [config, setConfig] = useState<ShippingConfig>(DEFAULT_SHIPPING_CONFIG);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    fetchShippingConfig()
      .then((c) => {
        if (!alive) return;
        setConfig({ ...DEFAULT_SHIPPING_CONFIG, ...c });
        setLoaded(true);
      })
      .catch(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  function patch(p: Partial<ShippingConfig>) {
    setConfig((current) => ({ ...current, ...p }));
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveShippingConfig(config);
      setNotice(t ? "تم الحفظ." : "Saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleTest() {
    setTesting(true);
    setError("");
    setNotice("");
    try {
      const msg = await testShipping();
      setNotice(msg);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Test failed.");
    } finally {
      setTesting(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    setError("");
    setNotice("");
    try {
      const result = await syncGovernorates();
      setNotice(result.message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Sync failed.");
    } finally {
      setSyncing(false);
    }
  }

  if (!loaded) {
    return <div className="settings-editor">{t ? "جارٍ التحميل…" : "Loading…"}</div>;
  }

  return (
    <div className="settings-editor">
      <div className="settings-editor-head">
        <h2>{t ? "الشحن مع شركات التوصيل" : "Shipping carriers"}</h2>
        <p>
          {t
            ? "اربط المتجر بشركة الشحن عشان بيانات الطلب تروح لها مباشرة وترجع رقم التتبع تلقائيًا."
            : "Connect the store to a shipping carrier so order details go directly to it and a tracking number comes back automatically."}
        </p>
      </div>

      <section className="settings-card tone-sky">
        <h3>{t ? "الشركة" : "Carrier"}</h3>
        <label className="settings-field settings-field-inline">
          <span>{t ? "شركة الشحن" : "Carrier"}</span>
          <select
            value={config.provider}
            disabled
            onChange={(e) => patch({ provider: e.target.value })}
          >
            {PROVIDERS.map((p) => (
              <option key={p.key} value={p.key} disabled={!p.ready}>
                {t ? p.labelAr : p.labelEn}
                {!p.ready ? (t ? " — قريبًا" : " — soon") : ""}
              </option>
            ))}
          </select>
        </label>
        <p className="settings-hint">
          {t
            ? "Bosta متاح دلوقتي. باقي الشركات (SMSA – Aramex – البريد المصري) هنبدأ نربطها بنفس الطريقة قريب."
            : "Bosta is live. SMSA, Aramex and Egyptian Post will follow with the same setup."}
        </p>
      </section>

      <section className="settings-card tone-blue">
        <h3>Bosta API</h3>
        <p className="settings-hint">
          {t
            ? "جي بالـ API key من dashboard بتاعك في app.bosta.co → الملف الشخصي / الإعدادات. ابعتلي تفاصيل الحساب عشان نضبط sandbox أو الـ live."
            : "Get an API key from your Bosta dashboard (app.bosta.co → profile/settings). Share your account details so we can set up sandbox or live."}
        </p>
        <div className="settings-grid">
          <label className="settings-field">
            <span>API Key</span>
            <input
              type="password"
              value={config.apiKey}
              placeholder={t ? "اكتب الـ API key" : "Paste your API key"}
              onChange={(e) => patch({ apiKey: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>Base URL</span>
            <input
              type="text"
              value={config.baseUrl}
              onChange={(e) => patch({ baseUrl: e.target.value })}
            />
          </label>
          <label className="settings-field settings-field-inline">
            <span>{t ? "الاستلام من" : "Pickup from"}</span>
            <input
              type="time"
              value={config.pickupFrom}
              onChange={(e) => patch({ pickupFrom: e.target.value })}
            />
          </label>
          <label className="settings-field settings-field-inline">
            <span>{t ? "الاستلام إلى" : "Pickup to"}</span>
            <input
              type="time"
              value={config.pickupTo}
              onChange={(e) => patch({ pickupTo: e.target.value })}
            />
          </label>
        </div>
        <p className="settings-hint">
          {t
            ? "عشان الشحن يبقى مظبوط، حدّث قائمة محافظات صفحة الشراء من قائمة Bosta الفعلية. الرسوم القديمة هتفضل محفوظة للمحافظات الموجودة، والجديدة فتحصل رسوم افتراضية (70) — تقدر تظبطها من إعدادات الموقع."
            : "To keep shipping accurate, sync the checkout governorate list with Bosta's real list. Existing fees are preserved; new governorates get a default fee (70) you can adjust in Site settings."}
        </p>
        <button
          type="button"
          className="settings-save"
          onClick={handleSync}
          disabled={syncing || !config.apiKey.trim()}
        >
          {syncing ? (t ? "جارٍ المزامنة…" : "Syncing…") : t ? "مزامنة محافظات الشحن من Bosta" : "Sync governorates from Bosta"}
        </button>
      </section>

      <section className="settings-card tone-violet">
        <h3>{t ? "بيانات المرسل (اختياري — تبان لشركة الشحن)" : "Sender info (optional — shown to the carrier)"}</h3>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "اسم المتجر" : "Store name"}</span>
            <input
              type="text"
              value={config.senderName}
              onChange={(e) => patch({ senderName: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>{t ? "هاتف المرسل" : "Sender phone"}</span>
            <input
              type="text"
              value={config.senderPhone}
              onChange={(e) => patch({ senderPhone: e.target.value })}
            />
          </label>
        </div>
      </section>

      {error && <p className="settings-error">{error}</p>}
      {notice && <p className="settings-notice">{notice}</p>}

      <div className="settings-actions">
        <button type="button" className="settings-save" onClick={handleSave} disabled={saving}>
          {saving ? (t ? "جارٍ الحفظ…" : "Saving…") : t ? "حفظ الإعدادات" : "Save settings"}
        </button>
        <button
          type="button"
          className="settings-reset"
          onClick={handleTest}
          disabled={testing || !config.apiKey.trim()}
        >
          {testing ? (t ? "جارٍ الاختبار…" : "Testing…") : t ? "اختبار الاتصال" : "Test connection"}
        </button>
      </div>
    </div>
  );
}