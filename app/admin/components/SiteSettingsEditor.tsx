"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SETTINGS,
  THEMES,
  fetchSettings,
  resetSettings,
  saveSettings,
  resolveMedia,
  uploadMedia,
  type ClassicSettings,
  type HeroImage,
  type NavLink,
  type ThemeKey,
} from "../../lib/settings";

type EditorProps = {
  language: "ar" | "en";
};

function UploadButton({
  label,
  uploadLabel,
  accept,
  onUpload,
  disabled,
}: {
  label: string;
  uploadLabel: string;
  accept: string;
  onUpload: (path: string) => void;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="settings-upload">
      <span className="settings-upload-btn">{busy ? uploadLabel : label}</span>
      <input
        type="file"
        accept={accept}
        hidden
        disabled={disabled || busy}
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setBusy(true);
          try {
            const path = await uploadMedia(file);
            onUpload(path);
          } catch {
            alert("Upload failed");
          } finally {
            setBusy(false);
          }
          e.target.value = "";
        }}
      />
    </label>
  );
}

function HeroEditor({
  hero,
  language,
  onChange,
}: {
  hero: ClassicSettings["hero"];
  language: "ar" | "en";
  onChange: (hero: ClassicSettings["hero"]) => void;
}) {
  const t = language === "ar";

  function patch(p: Partial<ClassicSettings["hero"]>) {
    onChange({ ...hero, ...p });
  }

  function addImage(path: string) {
    const images: HeroImage[] = [...hero.images, { src: path, alt: "", srcMobile: "" }];
    onChange({ ...hero, images });
  }

  function removeImage(i: number) {
    onChange({ ...hero, images: hero.images.filter((_, x) => x !== i) });
  }

  function updateImage(i: number, p: Partial<HeroImage>) {
    const images = hero.images.map((img, x) => (x === i ? { ...img, ...p } : img));
    onChange({ ...hero, images });
  }

  return (
    <div className="settings-hero">
      <div className="settings-seg">
        <button
          type="button"
          className={`settings-seg-btn${hero.mode === "image" ? " is-active" : ""}`}
          onClick={() => patch({ mode: "image" })}
        >
          {t ? "صور" : "Images"}
        </button>
        <button
          type="button"
          className={`settings-seg-btn${hero.mode === "video" ? " is-active" : ""}`}
          onClick={() => patch({ mode: "video" })}
        >
          {t ? "فيديو" : "Video"}
        </button>
      </div>

      {hero.mode === "image" ? (
        <div className="settings-hero-media">
          <div className="settings-hero-note">
            <strong>{t ? "المقاسات الموصى بها:" : "Recommended sizes:"}</strong>
            {" "}
            {t
              ? "شاشات كبيرة 1920×1080 بكسل (16:9) — موبايل/تابلت 1080×1680 بكسل (2:3)"
              : "Desktop 1920×1080px (16:9) — Mobile/tablet 1080×1680px (2:3)"}
          </div>
          <label className="settings-field settings-field-inline">
            <span>{t ? "المدة بين الصور (ثانية)" : "Delay between slides (seconds)"}</span>
            <input
              type="number"
              min={1}
              step={1}
              value={hero.delay}
              onChange={(e) => patch({ delay: Number(e.target.value) || 5000 })}
            />
          </label>
          <div className="settings-seg">
            <button
              type="button"
              className={`settings-seg-btn${hero.fit === "cover" ? " is-active" : ""}`}
              onClick={() => patch({ fit: "cover" })}
            >
              {t ? "تغطية الشاشة" : "Cover"}
            </button>
            <button
              type="button"
              className={`settings-seg-btn${hero.fit === "contain" ? " is-active" : ""}`}
              onClick={() => patch({ fit: "contain" })}
            >
              {t ? "الصورة كاملة" : "Contain"}
            </button>
          </div>
          {hero.images.length === 0 && (
            <span className="settings-hero-empty">
              {t ? "لا توجد صور بعد." : "No images yet."}
            </span>
          )}
          {hero.images.map((img, i) => (
            <div className="settings-hero-card" key={`${img.src}-${i}`}>
              <div className="settings-hero-card-head">
                <span className="settings-hero-card-title">
                  {t ? `صورة ${i + 1}` : `Image ${i + 1}`}
                </span>
                <button
                  type="button"
                  className="settings-row-remove"
                  onClick={() => removeImage(i)}
                  aria-label={t ? "حذف" : "Remove"}
                >
                  ×
                </button>
              </div>
              <div className="settings-hero-card-previews">
                <div className="settings-hero-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={resolveMedia(img.src)} alt={img.alt || ""} />
                  <span className="settings-hero-thumb-tag">
                    {t ? "شاشات كبيرة" : "Desktop"}
                  </span>
                </div>
                <div
                  className={`settings-hero-thumb${img.srcMobile ? "" : " settings-hero-thumb--empty"}`}
                >
                  {img.srcMobile ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={resolveMedia(img.srcMobile)}
                      alt={`${img.alt || ""} mobile`}
                    />
                  ) : (
                    <span className="settings-hero-thumb-placeholder">
                      {t ? "لا توجد صورة موبايل" : "No mobile image"}
                    </span>
                  )}
                  <span className="settings-hero-thumb-tag">
                    {t ? "موبايل/تابلت" : "Mobile / tablet"}
                    {!img.srcMobile && (t ? " — تُستخدم صورة الكبيرة" : " — uses desktop")}
                  </span>
                </div>
              </div>
              <div className="settings-hero-card-fields">
                <UploadButton
                  label={t ? "رفع صورة (شاشات كبيرة)" : "Upload (desktop)"}
                  uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
                  accept="image/*"
                  onUpload={(path) => updateImage(i, { src: path })}
                />
                <UploadButton
                  label={t ? "رفع صورة (موبايل/تابلت)" : "Upload (mobile)"}
                  uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
                  accept="image/*"
                  onUpload={(path) => updateImage(i, { srcMobile: path })}
                />
              </div>
              <label className="settings-field">
                <span>{t ? "وصف الصورة (Alt)" : "Alt text"}</span>
                <input
                  type="text"
                  value={img.alt}
                  onChange={(e) => updateImage(i, { alt: e.target.value })}
                />
              </label>
            </div>
          ))}
          <UploadButton
            label={t ? "إضافة صورة جديدة" : "Add new image"}
            uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
            accept="image/*"
            onUpload={(path) => {
              addImage(path);
            }}
          />
        </div>
      ) : (
        <div className="settings-hero-media">
          <div className="settings-hero-note">
            <strong>{t ? "المقاسات الموصى بها للفيديو:" : "Recommended video size:"}</strong>
            {" "}
            {t
              ? "شاشات كبيرة 1920×1080 بكسل (أفقي 16:9) — موبايل/تابلت 1080×1680 بكسل (عمودي 2:3)"
              : "Desktop 1920×1080px (landscape 16:9) — Mobile/tablet 1080×1680px (portrait 2:3)"}
          </div>
          {hero.video ? (
            <div className="settings-hero-preview">
              <video src={resolveMedia(hero.video)} controls muted playsInline />
            </div>
          ) : (
            <span className="settings-hero-empty">
              {t ? "لا يوجد فيديو بعد." : "No video yet."}
            </span>
          )}
          <UploadButton
            label={t ? "رفع فيديو" : "Upload video"}
            uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
            accept="video/*"
            onUpload={(path) => {
              patch({ video: path });
            }}
          />
          <label className="settings-field">
            <span>{t ? "رابط الفيديو (بديل)" : "Video URL (optional)"}</span>
            <input
              type="text"
              value={hero.video}
              placeholder="https://…  أو /uploads/…"
              onChange={(e) => patch({ video: e.target.value })}
            />
          </label>
        </div>
      )}

      {hero.mode === "video" && (
        <>
          <h3 className="settings-subhead">{t ? "إعدادات التشغيل" : "Playback"}</h3>
          <div className="settings-checks">
            <label className="settings-check">
              <input
                type="checkbox"
                checked={hero.autoplay}
                onChange={(e) => patch({ autoplay: e.target.checked })}
              />
              {t ? "تشغيل تلقائي" : "Autoplay"}
            </label>
            <label className="settings-check">
              <input
                type="checkbox"
                checked={hero.loop}
                onChange={(e) => patch({ loop: e.target.checked })}
              />
              {t ? "إعادة تشغيل" : "Loop"}
            </label>
            <label className="settings-check">
              <input
                type="checkbox"
                checked={hero.mute}
                onChange={(e) => patch({ mute: e.target.checked })}
              />
              {t ? "كتم الصوت" : "Muted"}
            </label>
          </div>
          <label className="settings-field">
            <span>{t ? "صورة الغلاف" : "Poster image"}</span>
            <input
              type="text"
              value={hero.videoPoster}
              placeholder="https://…"
              onChange={(e) => patch({ videoPoster: e.target.value })}
            />
          </label>
        </>
      )}

      <h3 className="settings-subhead">{t ? "النصوص والأزرار" : "Text & button"}</h3>
      <label className="settings-field">
        <span>{t ? "العنوان الرئيسي" : "Heading"}</span>
        <input
          type="text"
          value={hero.heading}
          onChange={(e) => patch({ heading: e.target.value })}
        />
      </label>
      <label className="settings-field">
        <span>{t ? "العنوان الفرعي" : "Subheading"}</span>
        <input
          type="text"
          value={hero.subheading}
          onChange={(e) => patch({ subheading: e.target.value })}
        />
      </label>
      <div className="settings-grid">
        <label className="settings-field">
          <span>{t ? "نص الزر" : "Button text"}</span>
          <input
            type="text"
            value={hero.ctaText}
            onChange={(e) => patch({ ctaText: e.target.value })}
          />
        </label>
        <label className="settings-field">
          <span>{t ? "رابط الزر" : "Button link"}</span>
          <input
            type="text"
            value={hero.ctaHref}
            onChange={(e) => patch({ ctaHref: e.target.value })}
          />
        </label>
      </div>
    </div>
  );
}

function LinkRows({
  rows,
  onChange,
  language,
}: {
  rows: NavLink[];
  onChange: (rows: NavLink[]) => void;
  language: "ar" | "en";
}) {
  const t = language === "ar";
  return (
    <div className="settings-rows">
      {rows.map((row, i) => (
        <div className="settings-row" key={i}>
          <input
            type="text"
            value={row.label}
            placeholder={t ? "الاسم" : "Label"}
            onChange={(e) => {
              const next = [...rows];
              next[i] = { ...next[i], label: e.target.value };
              onChange(next);
            }}
          />
          <input
            type="text"
            value={row.href}
            placeholder={t ? "الرابط" : "Link (URL)"}
            onChange={(e) => {
              const next = [...rows];
              next[i] = { ...next[i], href: e.target.value };
              onChange(next);
            }}
          />
          <button
            type="button"
            className="settings-row-remove"
            aria-label={t ? "حذف" : "Remove"}
            onClick={() => onChange(rows.filter((_, x) => x !== i))}
          >
            ×
          </button>
        </div>
      ))}
      <button
        type="button"
        className="settings-add"
        onClick={() => onChange([...rows, { label: "", href: "#" }])}
      >
        {t ? "+ إضافة رابط" : "+ Add link"}
      </button>
    </div>
  );
}

export function SiteSettingsEditor({ language }: EditorProps) {
  const t = language === "ar";
  const [theme, setTheme] = useState<ThemeKey>("classic");
  const [settings, setSettings] = useState<ClassicSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const currentTheme = THEMES.find((th) => th.key === theme) ?? THEMES[0];

  useEffect(() => {
    let alive = true;
    fetchSettings(theme)
      .then((data) => {
        if (!alive) return;
        setSettings(data);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setError(t ? "تعذر تحميل الإعدادات من الخادم." : "Failed to load settings from the server.");
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [theme, t]);

  function handleThemeChange(next: ThemeKey) {
    if (next === theme) return;
    setLoading(true);
    setSaved(false);
    setError("");
    setTheme(next);
  }

  function patch(p: Partial<ClassicSettings>) {
    setSettings((s) => ({ ...s, ...p }));
    setSaved(false);
    setError("");
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      await saveSettings(settings, theme);
      setSaved(true);
    } catch {
      setError(t ? "فشل الحفظ. تأكد من تسجيل الدخول وأن الخادم يعمل." : "Save failed. Make sure you are logged in and the server is running.");
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSaving(true);
    setError("");
    try {
      await resetSettings(theme);
      setSettings(DEFAULT_SETTINGS);
      setSaved(true);
    } catch {
      setError(t ? "فشلت الاستعادة." : "Reset failed.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="settings-editor">{t ? "جارٍ التحميل…" : "Loading…"}</div>;
  }

  return (
    <div className="settings-editor">
      <div className="settings-editor-head">
        <h2>{currentTheme.labelAr}</h2>
        <p>
          {t
            ? `إعدادات سمه «${currentTheme.labelAr}» — الهيدر والفوتر وشريط الإعلان والمحتوى (يُحفظ في قاعدة البيانات).`
            : `Settings for the "${currentTheme.labelEn}" theme — header, footer, announcement and content (saved in the database).`}
        </p>
        <div className="settings-theme-picker">
          <span className="settings-theme-label">{t ? "السمة:" : "Theme:"}</span>
          {THEMES.map((th) => (
            <button
              key={th.key}
              type="button"
              className={`settings-theme-tab${th.key === theme ? " is-active" : ""}`}
              onClick={() => handleThemeChange(th.key)}
            >
              {t ? th.labelAr : th.labelEn}
            </button>
          ))}
        </div>
        {error && <p className="settings-error">{error}</p>}
      </div>

      <section className="settings-card tone-indigo">
        <h3>{t ? "القسط الرئيسي (هيرو) — صور أو فيديو" : "Hero (first section) — images or video"}</h3>
        <HeroEditor
          hero={settings.hero}
          language={language}
          onChange={(hero) => patch({ hero })}
        />
      </section>

      <section className="settings-card tone-teal">
        <h3>{t ? "اللوك بوك (قبل الفوتر)" : "Lookbook (before the footer)"}</h3>
        <label className="settings-check">
          <input
            type="checkbox"
            checked={settings.lookbook.enabled}
            onChange={(e) =>
              patch({ lookbook: { ...settings.lookbook, enabled: e.target.checked } })
            }
          />
          {t ? "إظهار السكشن" : "Show this section"}
        </label>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "نص صغير فوق العنوان" : "Eyebrow"}</span>
            <input
              type="text"
              value={settings.lookbook.eyebrow}
              onChange={(e) =>
                patch({ lookbook: { ...settings.lookbook, eyebrow: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "التاج فوق الصورة" : "Image tag"}</span>
            <input
              type="text"
              value={settings.lookbook.tag}
              onChange={(e) =>
                patch({ lookbook: { ...settings.lookbook, tag: e.target.value } })
              }
            />
          </label>
        </div>
        <label className="settings-field">
          <span>{t ? "العنوان" : "Title"}</span>
          <input
            type="text"
            value={settings.lookbook.title}
            onChange={(e) =>
              patch({ lookbook: { ...settings.lookbook, title: e.target.value } })
            }
          />
        </label>
        <label className="settings-field">
          <span>{t ? "الوصف" : "Description"}</span>
          <textarea
            rows={3}
            value={settings.lookbook.text}
            onChange={(e) =>
              patch({ lookbook: { ...settings.lookbook, text: e.target.value } })
            }
          />
        </label>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "نص الزر" : "Button text"}</span>
            <input
              type="text"
              value={settings.lookbook.ctaText}
              onChange={(e) =>
                patch({ lookbook: { ...settings.lookbook, ctaText: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "رابط الزر" : "Button link"}</span>
            <input
              type="text"
              value={settings.lookbook.ctaHref}
              onChange={(e) =>
                patch({ lookbook: { ...settings.lookbook, ctaHref: e.target.value } })
              }
            />
          </label>
        </div>
        {settings.lookbook.image ? (
          <div className="settings-hero-preview">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={resolveMedia(settings.lookbook.image)} alt="" />
          </div>
        ) : (
          <span className="settings-hero-empty">{t ? "لا توجد صورة بعد." : "No image yet."}</span>
        )}
        <div className="settings-hero-card-fields">
          <UploadButton
            label={t ? "رفع صورة" : "Upload image"}
            uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
            accept="image/*"
            onUpload={(path) => patch({ lookbook: { ...settings.lookbook, image: path } })}
          />
        </div>
      </section>

      <section className="settings-card tone-amber">
        <h3>{t ? "سلة التسوق (الكارت)" : "Cart"}</h3>
        <label className="settings-check">
          <input
            type="checkbox"
            checked={settings.cart.enabled}
            onChange={(e) =>
              patch({ cart: { ...settings.cart, enabled: e.target.checked } })
            }
          />
          {t ? "تفعيل سلة التسوق" : "Enable cart"}
        </label>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "عنوان السلة" : "Cart title"}</span>
            <input
              type="text"
              maxLength={40}
              value={settings.cart.title}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, title: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص زر إضافة للمنتج" : "Add-to-cart label"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.addToCart}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, addToCart: e.target.value } })
              }
            />
          </label>
        </div>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "عنوان السلة الفارغة" : "Empty cart title"}</span>
            <input
              type="text"
              maxLength={35}
              value={settings.cart.emptyTitle}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, emptyTitle: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص السلة الفارغة" : "Empty cart text"}</span>
            <input
              type="text"
              maxLength={60}
              value={settings.cart.emptyText}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, emptyText: e.target.value } })
              }
            />
          </label>
        </div>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "نص متابعة التسوق" : "Continue shopping"}</span>
            <input
              type="text"
              maxLength={40}
              value={settings.cart.continueShopping}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, continueShopping: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص الإجمالي الفرعي" : "Subtotal label"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.subtotal}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, subtotal: e.target.value } })
              }
            />
          </label>
        </div>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "نص زر الدفع" : "Checkout label"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.checkout}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, checkout: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "ملاحظة أسفل المجموع" : "Subtotal note"}</span>
            <input
              type="text"
              maxLength={60}
              value={settings.cart.note}
              onChange={(e) =>
                patch({ cart: { ...settings.cart, note: e.target.value } })
              }
            />
          </label>
        </div>
        <label className="settings-check">
          <input
            type="checkbox"
            checked={settings.cart.freeShippingEnabled}
            onChange={(e) =>
              patch({
                cart: {
                  ...settings.cart,
                  freeShippingEnabled: e.target.checked,
                },
              })
            }
          />
          {t
            ? "تفعيل شريط التوصيل المجاني (لمبلغ معيّن)"
            : "Enable free-shipping progress bar (spend threshold)"}
        </label>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "حدّ المبلغ للتوصيل المجاني" : "Free-shipping threshold"}</span>
            <input
              type="number"
              min={0}
              value={settings.cart.freeShippingThreshold}
              onChange={(e) =>
                patch({
                  cart: {
                    ...settings.cart,
                    freeShippingThreshold: Number(e.target.value) || 0,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص الشريط (استخدم {left} للمتبقي)" : "Bar text (use {left} for remaining)"}</span>
            <input
              type="text"
              maxLength={45}
              value={settings.cart.freeShippingPrompt}
              onChange={(e) =>
                patch({
                  cart: {
                    ...settings.cart,
                    freeShippingPrompt: e.target.value,
                  },
                })
              }
            />
          </label>
        </div>
        <label className="settings-field">
          <span>{t ? "نص اكتمال التوصيل المجاني" : "Free-shipping unlocked text"}</span>
          <input
            type="text"
            maxLength={45}
            value={settings.cart.freeShippingDone}
            onChange={(e) =>
              patch({
                cart: { ...settings.cart, freeShippingDone: e.target.value },
              })
            }
          />
        </label>
        <label className="settings-check">
          <input
            type="checkbox"
            checked={settings.cart.discountEnabled}
            onChange={(e) =>
              patch({
                cart: { ...settings.cart, discountEnabled: e.target.checked },
              })
            }
          />
          {t ? "تفعيل كود الخصم في السلة" : "Enable discount code in cart"}
        </label>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "كود الخصم" : "Discount code"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.discountCode}
              onChange={(e) =>
                patch({
                  cart: { ...settings.cart, discountCode: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نسبة الخصم (٪)" : "Discount percent"}</span>
            <input
              type="number"
              min={0}
              max={100}
              value={settings.cart.discountPercent}
              onChange={(e) =>
                patch({
                  cart: {
                    ...settings.cart,
                    discountPercent: Number(e.target.value) || 0,
                  },
                })
              }
            />
          </label>
        </div>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "عنوان الخصم" : "Discount title"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.discountTitle}
              onChange={(e) =>
                patch({
                  cart: { ...settings.cart, discountTitle: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص فتح حقل الخصم" : "Open discount prompt"}</span>
            <input
              type="text"
              maxLength={40}
              value={settings.cart.discountPrompt}
              onChange={(e) =>
                patch({
                  cart: { ...settings.cart, discountPrompt: e.target.value },
                })
              }
            />
          </label>
        </div>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "نص الحقل" : "Field placeholder"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.discountPlaceholder}
              onChange={(e) =>
                patch({
                  cart: {
                    ...settings.cart,
                    discountPlaceholder: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص زر التطبيق" : "Apply button"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.discountApply}
              onChange={(e) =>
                patch({
                  cart: { ...settings.cart, discountApply: e.target.value },
                })
              }
            />
          </label>
        </div>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "نص الكود الغلط" : "Invalid code message"}</span>
            <input
              type="text"
              maxLength={40}
              value={settings.cart.discountInvalid}
              onChange={(e) =>
                patch({
                  cart: { ...settings.cart, discountInvalid: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص الإزالة" : "Remove label"}</span>
            <input
              type="text"
              maxLength={30}
              value={settings.cart.discountRemove}
              onChange={(e) =>
                patch({
                  cart: { ...settings.cart, discountRemove: e.target.value },
                })
              }
            />
          </label>
        </div>
      </section>

      <section className="settings-card tone-emerald">
        <h3>{t ? "صفحة الشراء والدفع" : "Checkout & payment"}</h3>

        <label className="settings-field settings-checkbox">
          <input
            type="checkbox"
            checked={settings.checkout.enabled}
            onChange={(e) =>
              patch({
                checkout: {
                  ...settings.checkout,
                  enabled: e.target.checked,
                },
              })
            }
          />
          {t ? "تفعيل صفحة الشراء" : "Enable checkout page"}
        </label>

        <h4 className="settings-subhead">{t ? "النصوص العامة" : "General labels"}</h4>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "عنوان الصفحة" : "Page title"}</span>
            <input
              type="text"
              value={settings.checkout.title}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, title: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "اسم الحقل (البيانات)" : "Details title"}</span>
            <input
              type="text"
              value={settings.checkout.infoTitle}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, infoTitle: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل الاسم" : "Name label"}</span>
            <input
              type="text"
              value={settings.checkout.nameLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, nameLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل الهاتف" : "Phone label"}</span>
            <input
              type="text"
              value={settings.checkout.phoneLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, phoneLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل البريد" : "Email label"}</span>
            <input
              type="text"
              value={settings.checkout.emailLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, emailLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل العنوان" : "Address label"}</span>
            <input
              type="text"
              value={settings.checkout.addressLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, addressLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل المحافظة" : "City label"}</span>
            <input
              type="text"
              value={settings.checkout.cityLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, cityLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل الملاحظات" : "Notes label"}</span>
            <input
              type="text"
              value={settings.checkout.notesLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, notesLabel: e.target.value } })
              }
            />
          </label>
        </div>

        <h4 className="settings-subhead">{t ? "طرق الدفع" : "Payment methods"}</h4>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "اسم الدفع عند الاستلام" : "Cash on delivery label"}</span>
            <input
              type="text"
              value={settings.checkout.codLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, codLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "اسم إنستاباي" : "InstaPay label"}</span>
            <input
              type="text"
              value={settings.checkout.instapayLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, instapayLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حساب إنستاباي (المرسل إليه)" : "InstaPay account"}</span>
            <input
              type="text"
              value={settings.checkout.instapayAccount}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, instapayAccount: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "ملاحظة إنستاباي ({account})" : "InstaPay hint ({account})"}</span>
            <input
              type="text"
              value={settings.checkout.instapayHint}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, instapayHint: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "اسم فودافون كاش" : "Vodafone Cash label"}</span>
            <input
              type="text"
              value={settings.checkout.vodafoneLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, vodafoneLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "رقم فودافون كاش" : "Vodafone Cash number"}</span>
            <input
              type="text"
              value={settings.checkout.vodafoneNumber}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, vodafoneNumber: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "ملاحظة فودافون ({number})" : "Vodafone hint ({number})"}</span>
            <input
              type="text"
              value={settings.checkout.vodafoneHint}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, vodafoneHint: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "حقل رفع الإيصال" : "Receipt label"}</span>
            <input
              type="text"
              value={settings.checkout.receiptLabel}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, receiptLabel: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "تلميح الإيصال" : "Receipt hint"}</span>
            <input
              type="text"
              value={settings.checkout.receiptHint}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, receiptHint: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "زر إتمام الطلب" : "Place order label"}</span>
            <input
              type="text"
              value={settings.checkout.placeOrder}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, placeOrder: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "عنوان النجاح" : "Success title"}</span>
            <input
              type="text"
              value={settings.checkout.successTitle}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, successTitle: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص النجاح ({order})" : "Success text ({order})"}</span>
            <input
              type="text"
              value={settings.checkout.successText}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, successText: e.target.value } })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "العودة للرئيسية" : "Back-home label"}</span>
            <input
              type="text"
              value={settings.checkout.backHome}
              onChange={(e) =>
                patch({ checkout: { ...settings.checkout, backHome: e.target.value } })
              }
            />
          </label>
        </div>
      </section>

      <section className="settings-card tone-blue">
        <h3>{t ? "صفحة المنتج (التفاصيل)" : "Product page (details)"}</h3>
        <label className="settings-field settings-checkbox">
          <input
            type="checkbox"
            checked={settings.product.enabled}
            onChange={(e) =>
              patch({
                product: { ...settings.product, enabled: e.target.checked },
              })
            }
          />
          {t ? "تفعيل صفحة تفاصيل المنتج" : "Enable the product details page"}
        </label>
        <div className="settings-grid">
          <label className="settings-field settings-checkbox">
            <input
              type="checkbox"
              checked={settings.product.showBreadcrumb}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    showBreadcrumb: e.target.checked,
                  },
                })
              }
            />
            {t ? "فتات الخبز" : "Breadcrumb"}
          </label>
          <label className="settings-field settings-checkbox">
            <input
              type="checkbox"
              checked={settings.product.showSizes}
              onChange={(e) =>
                patch({
                  product: { ...settings.product, showSizes: e.target.checked },
                })
              }
            />
            {t ? "اختيار المقاس" : "Size selector"}
          </label>
          <label className="settings-field settings-checkbox">
            <input
              type="checkbox"
              checked={settings.product.showQuantity}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    showQuantity: e.target.checked,
                  },
                })
              }
            />
            {t ? "عداد الكمية" : "Quantity stepper"}
          </label>
          <label className="settings-field settings-checkbox">
            <input
              type="checkbox"
              checked={settings.product.showDescription}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    showDescription: e.target.checked,
                  },
                })
              }
            />
            {t ? "الوصف" : "Description"}
          </label>
          <label className="settings-field settings-checkbox">
            <input
              type="checkbox"
              checked={settings.product.showRelated}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    showRelated: e.target.checked,
                  },
                })
              }
            />
            {t ? "منتجات مشابهة" : "Related products"}
          </label>
        </div>
        <h4 className="settings-subhead">{t ? "النصوص" : "Labels"}</h4>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "الرئيسية (فتات الخبز)" : "Breadcrumb home"}</span>
            <input
              type="text"
              value={settings.product.breadcrumbHome}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    breadcrumbHome: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "عنوان المقاس" : "Size label"}</span>
            <input
              type="text"
              value={settings.product.sizeLabel}
              onChange={(e) =>
                patch({
                  product: { ...settings.product, sizeLabel: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "رسالة اختيار مقاس" : "Size error message"}</span>
            <input
              type="text"
              value={settings.product.sizeError}
              onChange={(e) =>
                patch({
                  product: { ...settings.product, sizeError: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "عنوان الكمية" : "Quantity label"}</span>
            <input
              type="text"
              value={settings.product.qtyLabel}
              onChange={(e) =>
                patch({
                  product: { ...settings.product, qtyLabel: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص زر الإضافة" : "Add-to-cart label"}</span>
            <input
              type="text"
              value={settings.product.addToCart}
              onChange={(e) =>
                patch({
                  product: { ...settings.product, addToCart: e.target.value },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "عنوان التفاصيل" : "Details title"}</span>
            <input
              type="text"
              value={settings.product.detailTitle}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    detailTitle: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "عنوان المشابهة" : "Related title"}</span>
            <input
              type="text"
              value={settings.product.relatedTitle}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    relatedTitle: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "عنوان غير موجود" : "Not-found title"}</span>
            <input
              type="text"
              value={settings.product.notFoundTitle}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    notFoundTitle: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص غير موجود" : "Not-found text"}</span>
            <input
              type="text"
              value={settings.product.notFoundText}
              onChange={(e) =>
                patch({
                  product: {
                    ...settings.product,
                    notFoundText: e.target.value,
                  },
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "العودة للمتجر" : "Back-to-shop label"}</span>
            <input
              type="text"
              value={settings.product.backShop}
              onChange={(e) =>
                patch({
                  product: { ...settings.product, backShop: e.target.value },
                })
              }
            />
          </label>
        </div>
      </section>

      <section className="settings-card tone-fuchsia">
        <h3>{t ? "شريط الإعلان والعلامة" : "Announcement & Brand"}</h3>
        <label className="settings-field">
          <span>{t ? "نص الإعلان" : "Announcement text"}</span>
          <input
            type="text"
            value={settings.announcement}
            onChange={(e) => patch({ announcement: e.target.value })}
          />
          <small className="settings-hint">
            {t
              ? "افصل بين أكثر من رسالة بالرمز | ، والبنر هياخدهم بالترتيب."
              : "Separate multiple messages with | and the banner cycles them in order."}
          </small>
        </label>
        <label className="settings-field">
          <span>{t ? "اسم العلامة" : "Brand name"}</span>
          <input
            type="text"
            value={settings.brand}
            onChange={(e) => patch({ brand: e.target.value })}
          />
        </label>
      </section>

      <section className="settings-card tone-slate">
        <h3>{t ? "روابط الهيدر" : "Header links"}</h3>
        <LinkRows
          rows={settings.nav}
          language={language}
          onChange={(nav) => patch({ nav })}
        />
      </section>

      <section className="settings-card tone-orange">
        <h3>{t ? "عمود المتجر" : "Shop column"}</h3>
        <label className="settings-field">
          <span>{t ? "عنوان العمود" : "Column title"}</span>
          <input
            type="text"
            value={settings.shopTitle}
            onChange={(e) => patch({ shopTitle: e.target.value })}
          />
        </label>
        <LinkRows
          rows={settings.shopLinks}
          language={language}
          onChange={(shopLinks) => patch({ shopLinks })}
        />
      </section>

      <section className="settings-card tone-cyan">
        <h3>{t ? "عمود المساعدة" : "Help column"}</h3>
        <label className="settings-field">
          <span>{t ? "عنوان العمود" : "Column title"}</span>
          <input
            type="text"
            value={settings.helpTitle}
            onChange={(e) => patch({ helpTitle: e.target.value })}
          />
        </label>
        <LinkRows
          rows={settings.helpLinks}
          language={language}
          onChange={(helpLinks) => patch({ helpLinks })}
        />
      </section>

      <section className="settings-card tone-green">
        <h3>{t ? "بيانات التواصل" : "Contact info"}</h3>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "العنوان" : "Address"}</span>
            <input
              type="text"
              value={settings.address}
              onChange={(e) => patch({ address: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>{t ? "الهاتف" : "Phone"}</span>
            <input
              type="text"
              value={settings.phone}
              onChange={(e) => patch({ phone: e.target.value })}
            />
          </label>
          <label className="settings-field">
            <span>{t ? "البريد الإلكتروني" : "Email"}</span>
            <input
              type="text"
              value={settings.email}
              onChange={(e) => patch({ email: e.target.value })}
            />
          </label>
        </div>
        <h3 className="settings-subhead">{t ? "روابط التواصل الاجتماعي" : "Social links"}</h3>
        <div className="settings-grid">
          <label className="settings-field">
            <span>Facebook</span>
            <input
              type="text"
              value={settings.social.facebook}
              onChange={(e) => patch({ social: { ...settings.social, facebook: e.target.value } })}
            />
          </label>
          <label className="settings-field">
            <span>Instagram</span>
            <input
              type="text"
              value={settings.social.instagram}
              onChange={(e) => patch({ social: { ...settings.social, instagram: e.target.value } })}
            />
          </label>
          <label className="settings-field">
            <span>X</span>
            <input
              type="text"
              value={settings.social.x}
              onChange={(e) => patch({ social: { ...settings.social, x: e.target.value } })}
            />
          </label>
          <label className="settings-field">
            <span>YouTube</span>
            <input
              type="text"
              value={settings.social.youtube}
              onChange={(e) => patch({ social: { ...settings.social, youtube: e.target.value } })}
            />
          </label>
        </div>
      </section>

      <section className="settings-card tone-rose">
        <h3>{t ? "الروابط القانونية" : "Legal links"}</h3>
        <LinkRows
          rows={settings.legalLinks}
          language={language}
          onChange={(legalLinks) => patch({ legalLinks })}
        />
        <h3 className="settings-subhead">{t ? "طرق الدفع والحقوق" : "Payments & copyright"}</h3>
        <div className="settings-grid">
          <label className="settings-field">
            <span>{t ? "شركات الدفع (افصل بالفاصلة)" : "Payments (comma separated)"}</span>
            <input
              type="text"
              value={settings.payments.join(", ")}
              onChange={(e) =>
                patch({
                  payments: e.target.value
                    .split(",")
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
            />
          </label>
          <label className="settings-field">
            <span>{t ? "نص الحقوق" : "Copyright text"}</span>
            <input
              type="text"
              value={settings.copyright}
              onChange={(e) => patch({ copyright: e.target.value })}
            />
          </label>
        </div>
      </section>

      <section className="settings-card tone-violet">
        <h3>{t ? "صفحات الموقع" : "Website pages"}</h3>
        <p className="settings-page-hint">
          {t
            ? "تحكم في محتوى صفحات الموقع. استخدم ## للعناوين الفرعية و - لبنود القائمة."
            : "Edit the content of your store pages. Use ## for section headings and - for bullet points."}
        </p>
        {(settings.pages ?? []).map((page, index) => (
          <div className="settings-page-editor" key={page.slug}>
            <div className="settings-page-editor-head">
              <input
                className="settings-page-title-input"
                type="text"
                value={page.title}
                onChange={(e) => {
                  const pages = [...settings.pages];
                  pages[index] = { ...page, title: e.target.value };
                  patch({ pages });
                }}
              />
              <code className="settings-page-slug">/{page.slug}</code>
            </div>
            <label className="settings-field">
              <span>{t ? "المحتوى" : "Content"}</span>
              <textarea
                rows={7}
                value={page.content}
                onChange={(e) => {
                  const pages = [...settings.pages];
                  pages[index] = { ...page, content: e.target.value };
                  patch({ pages });
                }}
              />
            </label>
          </div>
        ))}
      </section>

      <div className="settings-actions">
        <button type="button" className="settings-save" onClick={handleSave} disabled={saving}>
          {saving ? (t ? "جارٍ الحفظ…" : "Saving…") : saved ? (t ? "✓ تم الحفظ" : "✓ Saved") : t ? "حفظ التغييرات" : "Save changes"}
        </button>
        <button type="button" className="settings-reset" onClick={handleReset} disabled={saving}>
          {t ? "استعادة الافتراضي" : "Reset to defaults"}
        </button>
      </div>
    </div>
  );
}