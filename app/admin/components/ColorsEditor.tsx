"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  fetchSettings,
  type ThemeColors,
} from "../../lib/settings";
import { saveSettings } from "../../lib/settings";

type ColorKey = keyof ThemeColors;

type ColorGroupKey = "background" | "text" | "border" | "accent";

type ColorField = {
  key: ColorKey;
  ar: string;
  en: string;
  group: ColorGroupKey;
  picker: boolean;
};

const GROUPS: { key: ColorGroupKey; ar: string; en: string }[] = [
  { key: "background", ar: "الخلفيات", en: "Background" },
  { key: "text", ar: "النصوص", en: "Text" },
  { key: "border", ar: "الحدود", en: "Borders" },
  { key: "accent", ar: "اللون المميز", en: "Accent" },
];

const FIELDS: ColorField[] = [
  { key: "bg", ar: "خلفية الصفحة", en: "Page background", group: "background", picker: true },
  { key: "bgSoft", ar: "خلفية ناعمة (أقسام ثانوية)", en: "Soft background (secondary sections)", group: "background", picker: true },
  { key: "bgInverse", ar: "خلفية داكنة (الفوتر/البانر)", en: "Dark background (footer/banner)", group: "background", picker: true },
  { key: "ink", ar: "النص الأساسي", en: "Primary text", group: "text", picker: true },
  { key: "muted", ar: "نص ثانوي", en: "Muted text", group: "text", picker: true },
  { key: "soft", ar: "نص خافت", en: "Soft text", group: "text", picker: true },
  { key: "faint", ar: "نص باهت", en: "Faint text", group: "text", picker: true },
  { key: "onInverse", ar: "نص على الخلفية الداكنة", en: "Text on dark background", group: "text", picker: true },
  { key: "line", ar: "لون الحدود", en: "Border color", group: "border", picker: true },
  { key: "lineInverse", ar: "حدود على الخلفية الداكنة", en: "Border on dark background", group: "border", picker: false },
  { key: "accent", ar: "اللون المميز", en: "Accent color", group: "accent", picker: true },
  { key: "accentDk", ar: "اللون المميز الغامق (hover)", en: "Accent dark (hover)", group: "accent", picker: true },
];

function toHex(value: string): string {
  const s = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(s)) return s;
  if (/^#[0-9a-fA-F]{3}$/.test(s)) {
    return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
  }
  const rgba = s.match(/rgba?\(([^)]+)\)/);
  if (rgba) {
    const parts = rgba[1].split(",").map((p) => Number(p.trim()));
    const clip = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
    const to8 = (n: number) => clip(n).toString(16).padStart(2, "0");
    return `#${to8(parts[0] || 0)}${to8(parts[1] || 0)}${to8(parts[2] || 0)}`;
  }
  return "#000000";
}

export function ColorsEditor({ language }: { language: "ar" | "en" }) {
  const t = language === "ar";
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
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

  function setColor(key: ColorKey, value: string) {
    setSettings((current) => ({
      ...current,
      colors: { ...current.colors, [key]: value },
    }));
  }

  function resetColors() {
    setSettings((current) => ({
      ...current,
      colors: { ...DEFAULT_SETTINGS.colors },
    }));
    setNotice(t ? "تمت الاستعادة — دوس Save للتطبيق." : "Restored — press Save to apply.");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveSettings(settings);
      setNotice(t ? "تم الحفظ، والألوان اتطبقت على الموقع." : "Saved. Colors are live on the site.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return <div className="settings-editor">{t ? "جارٍ التحميل…" : "Loading…"}</div>;
  }

  const c = settings.colors;

  return (
    <div className="settings-editor">
      <div className="settings-editor-head">
        <h2>{t ? "ألوان الموقع" : "Site colors"}</h2>
        <p>
          {t
            ? "تحكم في ألوان المتجر بالكامل من هنا — حفظ فوري وبصمة على كل صفحات المتجر."
            : "Control every color of the storefront from here — saved instantly, applied across all store pages."}
        </p>
      </div>

      <section className="settings-card tone-fuchsia">
        <h3>{t ? "معاينة حية" : "Live preview"}</h3>
        <div
          className="settings-color-preview"
          style={{
            background: c.bg,
            color: c.ink,
            border: `1px solid ${c.line}`,
          }}
        >
          <div
            className="settings-color-preview-title"
            style={{ color: c.accent }}
          >
            {t ? "عنوان تجريبي" : "Sample heading"}
          </div>
          <p style={{ color: c.muted }}>
            {t
              ? "نص توضيحي للأسعار والنصوص الثانوية."
              : "Example body copy with muted text color."}
          </p>
          <button
            type="button"
            className="settings-color-preview-btn"
            style={{ background: c.accent, color: c.onInverse }}
          >
            {t ? "زر تجريبي" : "Sample button"}
          </button>
          <div
            className="settings-color-preview-dark"
            style={{ background: c.bgInverse, color: c.onInverse }}
          >
            {t
              ? "قسم داكن — يقابله لون النص على الخلفية الداكنة"
              : "Dark section — pairs with text on dark background"}
          </div>
        </div>
      </section>

      {GROUPS.map((group) => (
        <section className="settings-card" key={group.key}>
          <h3>{t ? group.ar : group.en}</h3>
          <div className="settings-color-grid">
            {FIELDS.filter((f) => f.group === group.key).map((field) => {
              const value = c[field.key];
              return (
                <label className="settings-color-field" key={field.key}>
                  <span>{t ? field.ar : field.en}</span>
                  <div className="settings-color-inputs">
                    {field.picker && (
                      <input
                        type="color"
                        value={toHex(value)}
                        onChange={(e) => setColor(field.key, e.target.value)}
                      />
                    )}
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => setColor(field.key, e.target.value)}
                    />
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      ))}

      {error && <p className="settings-error">{error}</p>}
      {notice && <p className="settings-notice">{notice}</p>}

      <div className="settings-actions">
        <button
          type="button"
          className="settings-save"
          onClick={handleSave}
          disabled={saving}
        >
          {saving ? (t ? "جارٍ الحفظ…" : "Saving…") : t ? "حفظ الألوان" : "Save colors"}
        </button>
        <button
          type="button"
          className="settings-reset"
          onClick={resetColors}
          disabled={saving}
        >
          {t ? "استعادة الألوان الافتراضية" : "Reset to default colors"}
        </button>
      </div>
    </div>
  );
}