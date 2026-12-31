"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  fetchSettings,
  saveSettings,
} from "../../lib/settings";
import { ALL_FONTS, FONT_PRESETS, SHOPIFY_PRESETS, googleFontsHrefForPreset } from "../../lib/fonts";

function FontCard({
  preset,
  selected,
  language,
  onPick,
}: {
  preset: (typeof ALL_FONTS)[number];
  selected: boolean;
  language: "ar" | "en";
  onPick: (id: string) => void;
}) {
  const t = language === "ar";
  const heading = preset.heading;
  const body = preset.body;
  return (
    <section
      className={`settings-card fn-card${selected ? " is-selected" : ""}`}
    >
      <button
        type="button"
        className="fn-pick"
        onClick={() => onPick(preset.id)}
        aria-pressed={selected}
      >
        <span className="fn-head-col">
          <span className="fn-name">
            {t ? preset.nameAr : preset.nameEn}
            {selected && <span className="fn-check">✓</span>}
          </span>
          <span className="fn-tag">{preset.tag}</span>
        </span>
        <span className="fn-samples">
          <span className="fn-sample-head" style={{ fontFamily: `"${heading}"` }}>
            Marble
          </span>
          <span className="fn-sample-body" style={{ fontFamily: `"${body}"` }}>
            {t ? "تشكيلة جديدة كل موسم" : "New collection every season"}
          </span>
        </span>
      </button>
    </section>
  );
}

export function FontEditor({ language }: { language: "ar" | "en" }) {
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

  function pick(id: string) {
    setSettings((current) => ({ ...current, font: id }));
    setNotice("");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      await saveSettings(settings);
      setNotice(t ? "تم الحفظ، الخط اتغير على الموقع كله." : "Saved. The font is live across the site.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save.");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return <div className="settings-editor">{t ? "جارٍ التحميل…" : "Loading…"}</div>;
  }

  return (
    <div className="settings-editor">
      <div className="settings-editor-head">
        <h2>{t ? "خط الموقع" : "Site font"}</h2>
        <p>
          {t
            ? "30 خط — من أشهر خطوط شوبيفاي لخطوط شبابي وبناتي وأنيقة. اختار ودوس حفظ، وخط بيتطبق على كل صفحات المتجر."
            : "30 fonts — from the most popular Shopify fonts to sporty, girly and elegant styles. Pick one and Save — applied across all store pages."}
        </p>
      </div>

      <h3 className="settings-subhead fn-group-title">
        {t ? "أشهر خطوط شوبيفاي" : "Most popular Shopify fonts"}
      </h3>
      {ALL_FONTS.filter((p) => SHOPIFY_PRESETS.some((s) => s.id === p.id)).map((preset) => (
        <FontCard
          key={preset.id}
          preset={preset}
          selected={settings.font === preset.id}
          language={language}
          onPick={pick}
        />
      ))}

      <h3 className="settings-subhead fn-group-title">
        {t ? "خطوط مميزة (شبابي، بناتي، أنيق…)" : "Signature styles (sporty, girly, elegant…)"}
      </h3>
      {ALL_FONTS.filter((p) => FONT_PRESETS.some((s) => s.id === p.id)).map((preset) => (
        <FontCard
          key={preset.id}
          preset={preset}
          selected={settings.font === preset.id}
          language={language}
          onPick={pick}
        />
      ))}

      {ALL_FONTS.filter((p) => p.id !== "classic" && p.id !== "marker").map((p) => (
        <link key={p.id} rel="stylesheet" href={googleFontsHrefForPreset(p)} />
      ))}

      {error && <p className="settings-error">{error}</p>}
      {notice && <p className="settings-notice">{notice}</p>}

      <div className="settings-actions">
        <button type="button" className="settings-save" onClick={handleSave} disabled={saving}>
          {saving ? (t ? "جارٍ الحفظ…" : "Saving…") : t ? "حفظ الخط" : "Save font"}
        </button>
      </div>
    </div>
  );
}