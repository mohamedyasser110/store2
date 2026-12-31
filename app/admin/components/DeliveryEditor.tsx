"use client";

import { useEffect, useState } from "react";
import { DEFAULT_SETTINGS, fetchSettings, saveSettings } from "../../lib/settings";
import { syncGovernorates } from "../../lib/shipping";

export function DeliveryEditor({ language }: { language: "ar" | "en" }) {
  const t = language === "ar";
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    fetchSettings("classic")
      .then((s) => {
        if (!alive) return;
        setSettings(s);
        setLoaded(true);
      })
      .catch(() => {
        if (alive) setLoaded(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  function patch(part: Partial<typeof settings.checkout>) {
    setSettings((current) => ({
      ...current,
      checkout: { ...current.checkout, ...part },
    }));
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveSettings(settings);
      setNotice(t ? "تم الحفظ." : "Saved.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    setError("");
    setNotice("");
    try {
      const result = await syncGovernorates();
      setNotice(result.message);
      const fresh = await fetchSettings("classic");
      setSettings(fresh);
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
        <h2>{t ? "التوصيل والرسوم" : "Delivery & fees"}</h2>
        <p>
          {t
            ? "حدد رسوم التوصيل حسب المحافظة. اختيار العميل للمحافظة بيسجل اسمها الإنجليزي اللي Bosta بتعرفه."
            : "Set delivery fees per governorate. The customer's governorate choice is stored by its English name that Bosta already knows."}
        </p>
      </div>

      <section className="settings-card tone-blue">
        <h3>{t ? "الرسوم الافتراضية" : "Default fee"}</h3>
        <p className="settings-hint">
          {t
            ? "دي الرسوم اللي بتتحسب لو المحافظة مش لاقية سعر في القائمة (احتياطي فقط)."
            : "This fee is used as a fallback if a governorate has no fee set in the list."}
        </p>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "رسوم التوصيل الافتراضية (احتياطي)" : "Default delivery fee (fallback)"}</span>
            <input
              type="number"
              step="0.01"
              value={settings.checkout.standardFee}
              onChange={(e) =>
                patch({ standardFee: Number(e.target.value) || 0 })
              }
            />
          </label>
          <label className="settings-field settings-field-inline">
            <span>{t ? "اسم التوصيل في ملخص الطلب" : "Delivery label in order summary"}</span>
            <input
              type="text"
              value={settings.checkout.deliveryTitle}
              onChange={(e) => patch({ deliveryTitle: e.target.value })}
            />
          </label>
        </div>
        <label className="settings-field settings-checkbox">
          <input
            type="checkbox"
            checked={settings.checkout.freeStandardEnabled}
            onChange={(e) => patch({ freeStandardEnabled: e.target.checked })}
          />
          {t
            ? "الشحن مجاني فوق عتبة الشحن المجاني في السلة"
            : "Free delivery over the cart free-shipping threshold"}
        </label>
        <label className="settings-field">
          <span>{t ? "ملاحظة الشحن المجاني ({free})" : "Free shipping note ({free})"}</span>
          <input
            type="text"
            value={settings.checkout.freeStandardNote}
            onChange={(e) => patch({ freeStandardNote: e.target.value })}
          />
        </label>
      </section>

      <section className="settings-card tone-violet">
        <h3>{t ? "المحافظات ورسوم الشحن" : "Governorates & fees"}</h3>
        <p className="settings-hint">
          {t
            ? "ضيف أو عدّل رسوم كل محافظة، ودوس Save. سعر الشحن في صفحة الشراء بيظهر دا غير خيارات."
            : "Edit the fee for each governorate, then hit Save. The delivery fee shows automatically in checkout with no extra options."}
        </p>
        <div className="settings-govs">
          {settings.checkout.governorates.map((g, i) => (
            <div key={i} className="settings-gov">
              <input
                type="text"
                value={g.name}
                onChange={(e) =>
                  patch({
                    governorates: settings.checkout.governorates.map((gg, gi) =>
                      gi === i ? { ...gg, name: e.target.value } : gg
                    ),
                  })
                }
              />
              <input
                type="number"
                step="0.01"
                value={g.fee}
                onChange={(e) =>
                  patch({
                    governorates: settings.checkout.governorates.map((gg, gi) =>
                      gi === i ? { ...gg, fee: Number(e.target.value) || 0 } : gg
                    ),
                  })
                }
              />
              <button
                type="button"
                onClick={() =>
                  patch({
                    governorates: settings.checkout.governorates.filter(
                      (_, gi) => gi !== i
                    ),
                  })
                }
              >
                {t ? "حذف" : "Remove"}
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          className="settings-add"
          onClick={() =>
            patch({
              governorates: [
                ...settings.checkout.governorates,
                { name: "", fee: 0 },
              ],
            })
          }
        >
          {t ? "+ إضافة محافظة" : "+ Add governorate"}
        </button>
        <button
          type="button"
          className="settings-save"
          onClick={handleSync}
          disabled={syncing}
        >
          {syncing
            ? t
              ? "جارٍ المزامنة…"
              : "Syncing…"
            : t
              ? "مزامنة المحافظات من Bosta"
              : "Sync governorates from Bosta"}
        </button>
      </section>

      {error && <p className="settings-error">{error}</p>}
      {notice && <p className="settings-notice">{notice}</p>}

      <div className="settings-actions">
        <button type="button" className="settings-save" onClick={handleSave} disabled={saving}>
          {saving ? (t ? "جارٍ الحفظ…" : "Saving…") : t ? "حفظ الإعدادات" : "Save settings"}
        </button>
      </div>
    </div>
  );
}