"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import {
  createProduct,
  createSection,
  deleteProduct,
  deleteSection,
  fetchProducts,
  fetchSections,
  updateProduct,
  updateSection,
  type Product,
  type Section,
} from "../../lib/catalog";
import { resolveMedia, uploadMedia } from "../../lib/settings";

type EditorProps = {
  language: "ar" | "en";
};

function UploadButton({
  label,
  uploadLabel,
  accept,
  onUpload,
  onUploads,
  multiple,
}: {
  label: string;
  uploadLabel: string;
  accept: string;
  onUpload?: (path: string) => void;
  onUploads?: (paths: string[]) => void;
  multiple?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="settings-upload">
      <span className="settings-upload-btn">{busy ? uploadLabel : label}</span>
      <input
        type="file"
        accept={accept}
        hidden
        multiple={multiple}
        disabled={busy}
        onChange={async (e) => {
          const files = e.target.files;
          if (!files || files.length === 0) return;
          setBusy(true);
          try {
            const paths: string[] = [];
            for (const file of Array.from(files)) {
              try {
                paths.push(await uploadMedia(file));
              } catch {
                /* skip failed file */
              }
            }
            if (paths.length === 0) {
              alert("Upload failed");
            } else if (onUploads) {
              onUploads(paths);
            } else if (onUpload) {
              onUpload(paths[0]);
            }
          } finally {
            setBusy(false);
          }
          e.target.value = "";
        }}
      />
    </label>
  );
}

export function CatalogEditor({ language }: EditorProps) {
  const t = language === "ar";

  const [sections, setSections] = useState<Section[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [query, setQuery] = useState("");

  const [newSectionName, setNewSectionName] = useState("");
  const [newSectionOrder, setNewSectionOrder] = useState(0);

  const [newProduct, setNewProduct] = useState({
    name: "",
    type: "",
    sectionId: "" as string,
    price: "",
    compareAtPrice: "",
    sizes: "",
    description: "",
    image: "",
    gallery: [] as string[],
    sizeGuideImage: "",
    sortOrder: 0,
  });

  useEffect(() => {
    let alive = true;
    Promise.all([fetchSections(), fetchProducts()])
      .then(([nextSections, nextProducts]) => {
        if (!alive) return;
        setSections(nextSections);
        setProducts(nextProducts);
        setLoading(false);
      })
      .catch(() => {
        if (!alive) return;
        setError(
          t ? "تعذر تحميل البيانات من الخادم." : "Failed to load data from the server."
        );
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [t]);

  async function reload() {
    const [nextSections, nextProducts] = await Promise.all([
      fetchSections(),
      fetchProducts(),
    ]);
    setSections(nextSections);
    setProducts(nextProducts);
  }

  async function run(task: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await task();
      await reload();
    } catch {
      setError(
        t
          ? "فشل الحفظ. تأكد من تسجيل الدخول وأن الخادم يعمل."
          : "Save failed. Make sure you are logged in and the server is running."
      );
    } finally {
      setBusy(false);
    }
  }

  function patchSection(id: number, p: Partial<Section>) {
    setSections((rows) => rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  }

  function patchProduct(
    id: number,
    p: Partial<Product> | ((prev: Product) => Partial<Product>)
  ) {
    setProducts((rows) =>
      rows.map((r) => (r.id === id ? { ...r, ...(typeof p === "function" ? p(r) : p) } : r))
    );
  }

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const sectionName = sections.find((s) => s.id === p.sectionId)?.name ?? "";
      return [p.name, p.type, sectionName].some((v) =>
        (v ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, sections, query]);

  function addSection() {
    if (!newSectionName.trim()) return;
    run(async () => {
      await createSection({ name: newSectionName.trim(), sortOrder: newSectionOrder });
      setNewSectionName("");
      setNewSectionOrder(0);
    });
  }

  function addProduct() {
    if (!newProduct.name.trim()) return;
    run(async () => {
      await createProduct({
        name: newProduct.name.trim(),
        type: newProduct.type.trim(),
        sectionId: newProduct.sectionId ? Number(newProduct.sectionId) : null,
        price: Number(newProduct.price) || 0,
        compareAtPrice: newProduct.compareAtPrice
          ? Number(newProduct.compareAtPrice) || 0
          : null,
        sizes: newProduct.sizes.trim(),
        description: newProduct.description,
        image: newProduct.image,
        gallery: newProduct.gallery,
        sizeGuideImage: newProduct.sizeGuideImage,
        sortOrder: newProduct.sortOrder,
      });
      setNewProduct({
        name: "",
        type: "",
        sectionId: "",
        price: "",
        compareAtPrice: "",
        sizes: "",
        description: "",
        image: "",
        gallery: [],
        sizeGuideImage: "",
        sortOrder: 0,
      });
      setShowNew(false);
    });
  }

  if (loading) {
    return <div className="settings-editor">{t ? "جارٍ التحميل…" : "Loading…"}</div>;
  }

  return (
    <div className="settings-editor">
      <div className="settings-editor-head">
        <h2>{t ? "السكاشن والمنتجات" : "Sections & Products"}</h2>
        <p>
          {t
            ? "أضف أسماء السكاشن، وبعدين أضف المنتجات واختر السكشن اللي يظهر فيه المنتج. البيانات دي عامة وتظهر في كل السمات."
            : "Add section names, then add products and pick the section where each product appears. This data is shared across every theme."}
        </p>
        {error && <p className="settings-error">{error}</p>}
      </div>

      <section className="settings-card tone-sky">
        <h3>{t ? "السكاشن" : "Sections"}</h3>

        {sections.length === 0 && (
          <span className="settings-hero-empty">
            {t ? "لا توجد سكاشن بعد." : "No sections yet."}
          </span>
        )}

        <div className="catalog-list">
          {sections.map((section) => (
            <div className="settings-row catalog-row" key={section.id}>
              <input
                type="text"
                value={section.name}
                placeholder={t ? "اسم السكشن" : "Section name"}
                onChange={(e) => patchSection(section.id, { name: e.target.value })}
              />
              <input
                className="catalog-order"
                type="number"
                value={section.sortOrder}
                title={t ? "الترتيب" : "Order"}
                onChange={(e) =>
                  patchSection(section.id, { sortOrder: Number(e.target.value) || 0 })
                }
              />
              <button
                type="button"
                className="settings-add"
                disabled={busy}
                onClick={() =>
                  run(() =>
                    updateSection(section.id, {
                      name: section.name,
                      sortOrder: section.sortOrder,
                    })
                  )
                }
              >
                {t ? "حفظ" : "Save"}
              </button>
              <button
                type="button"
                className="settings-row-remove"
                aria-label={t ? "حذف" : "Remove"}
                disabled={busy}
                onClick={() => run(() => deleteSection(section.id))}
              >
                ×
              </button>
            </div>
          ))}
        </div>

        <div className="settings-row catalog-row catalog-new">
          <input
            type="text"
            value={newSectionName}
            placeholder={t ? "اسم سكشن جديد" : "New section name"}
            onChange={(e) => setNewSectionName(e.target.value)}
          />
          <input
            className="catalog-order"
            type="number"
            value={newSectionOrder}
            title={t ? "الترتيب" : "Order"}
            onChange={(e) => setNewSectionOrder(Number(e.target.value) || 0)}
          />
          <button type="button" className="settings-add" disabled={busy} onClick={addSection}>
            {t ? "+ إضافة سكشن" : "+ Add section"}
          </button>
        </div>
      </section>

      <section className="settings-card sp-products">
        <div className="sp-head">
          <div className="sp-title">
            <h3>{t ? "المنتجات" : "Products"}</h3>
            <span className="sp-count">{products.length}</span>
          </div>
          <div className="sp-tools">
            <input
              className="sp-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t ? "بحث في المنتجات" : "Search products"}
            />
            <button
              type="button"
              className="sp-btn sp-btn--primary"
              disabled={busy}
              onClick={() => setShowNew((v) => !v)}
            >
              {showNew ? (t ? "إلغاء" : "Cancel") : t ? "إضافة منتج" : "Add product"}
            </button>
          </div>
        </div>

        <div className="catalog-table-wrap">
          <table className="catalog-table">
            <thead>
              <tr>
                <th className="ct-col-img">{t ? "الصورة" : "Image"}</th>
                <th>{t ? "اسم المنتج" : "Product name"}</th>
                <th>{t ? "النوع" : "Type"}</th>
                <th>{t ? "السكشن" : "Section"}</th>
                <th className="ct-col-num">{t ? "السعر" : "Price"}</th>
                <th>{t ? "الأحجام" : "Sizes"}</th>
                <th className="ct-col-num">{t ? "الترتيب" : "Order"}</th>
                <th className="ct-col-actions">{t ? "إجراءات" : "Actions"}</th>
              </tr>
            </thead>

            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td className="ct-empty" colSpan={8}>
                    {query
                      ? t
                        ? "لا توجد نتائج مطابقة."
                        : "No matching products."
                      : t
                        ? "لا توجد منتجات بعد."
                        : "No products yet."}
                  </td>
                </tr>
              )}

              {filtered.map((product) => {
                const isOpen = expandedId === product.id;
                return (
                  <Fragment key={product.id}>
                    <tr className={isOpen ? "is-open" : undefined}>
                      <td className="ct-col-img" data-label={t ? "الصورة" : "Image"}>
                        <span className="ct-thumb">
                          {product.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={resolveMedia(product.image)} alt={product.name} />
                          ) : (
                            <span className="ct-thumb-empty">—</span>
                          )}
                        </span>
                      </td>
                      <td data-label={t ? "اسم المنتج" : "Product name"}>
                        <input
                          className="ct-input"
                          type="text"
                          value={product.name}
                          onChange={(e) => patchProduct(product.id, { name: e.target.value })}
                        />
                      </td>
                      <td data-label={t ? "النوع" : "Type"}>
                        <input
                          className="ct-input"
                          type="text"
                          placeholder={t ? "نوع المنتج" : "Product type"}
                          value={product.type}
                          onChange={(e) => patchProduct(product.id, { type: e.target.value })}
                        />
                      </td>
                      <td data-label={t ? "السكشن" : "Section"}>
                        <select
                          className="ct-input"
                          value={product.sectionId ?? ""}
                          onChange={(e) =>
                            patchProduct(product.id, {
                              sectionId: e.target.value ? Number(e.target.value) : null,
                            })
                          }
                        >
                          <option value="">{t ? "بدون سكشن" : "Unassigned"}</option>
                          {sections.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="ct-col-num" data-label={t ? "السعر" : "Price"}>
                        <input
                          className="ct-input"
                          type="number"
                          step="0.01"
                          value={product.price}
                          onChange={(e) =>
                            patchProduct(product.id, { price: Number(e.target.value) || 0 })
                          }
                        />
                      </td>
                      <td data-label={t ? "الأحجام" : "Sizes"}>
                        <input
                          className="ct-input"
                          type="text"
                          placeholder="S, M, L, XL"
                          value={product.sizes}
                          onChange={(e) => patchProduct(product.id, { sizes: e.target.value })}
                        />
                      </td>
                      <td className="ct-col-num" data-label={t ? "الترتيب" : "Order"}>
                        <input
                          className="ct-input"
                          type="number"
                          value={product.sortOrder}
                          onChange={(e) =>
                            patchProduct(product.id, {
                              sortOrder: Number(e.target.value) || 0,
                            })
                          }
                        />
                      </td>
                      <td className="ct-col-actions" data-label={t ? "إجراءات" : "Actions"}>
                        <div className="ct-actions">
                          <button
                            type="button"
                            className="ct-btn ct-btn--save"
                            disabled={busy}
                            onClick={() =>
                              run(() =>
                                updateProduct(product.id, {
                                  sectionId: product.sectionId,
                                  name: product.name,
                                  type: product.type,
                                  description: product.description,
                                  price: product.price,
                                  compareAtPrice: product.compareAtPrice,
                                  sizes: product.sizes,
                                  image: product.image,
                                  gallery: product.gallery,
                                  sizeGuideImage: product.sizeGuideImage,
                                  sortOrder: product.sortOrder,
                                })
                              )
                            }
                          >
                            {t ? "حفظ" : "Save"}
                          </button>
                          <button
                            type="button"
                            className="ct-btn ct-btn--ghost"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setExpandedId((current) =>
                                current === product.id ? null : product.id
                              )
                            }
                          >
                            {isOpen ? (t ? "إغلاق" : "Close") : t ? "تفاصيل" : "Details"}
                          </button>
                          <button
                            type="button"
                            className="ct-btn ct-btn--danger"
                            disabled={busy}
                            onClick={() => run(() => deleteProduct(product.id))}
                          >
                            {t ? "حذف" : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {isOpen && (
                      <tr className="ct-details-row">
                        <td className="ct-details-cell" colSpan={8}>
                          <div className="ct-details">
                            <div className="ct-details-col">
                              <span className="ct-details-label">
                                {t ? "الصور" : "Media"}
                              </span>
                              <div className="ct-media">
                                <span className="ct-media-preview">
                                  {product.image ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img src={resolveMedia(product.image)} alt="" />
                                  ) : (
                                    <span className="ct-thumb-empty">
                                      {t ? "لا صورة" : "No image"}
                                    </span>
                                  )}
                                </span>
                                <UploadButton
                                  label={t ? "رفع الصورة الرئيسية" : "Upload main image"}
                                  uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
                                  accept="image/*"
                                  onUpload={(path) => patchProduct(product.id, { image: path })}
                                />
                              </div>

                              <div className="catalog-gallery">
                                <span className="catalog-gallery-label">
                                  {t ? "معرض الصور (إضافية)" : "Gallery (extra images)"}
                                </span>
                                {product.gallery.length > 0 && (
                                  <div className="catalog-gallery-thumbs">
                                    {product.gallery.map((img) => (
                                      <span className="catalog-gallery-thumb" key={img}>
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={resolveMedia(img)} alt="" />
                                        <button
                                          type="button"
                                          className="settings-row-remove"
                                          aria-label={t ? "حذف" : "Remove"}
                                          onClick={() =>
                                            patchProduct(product.id, {
                                              gallery: product.gallery.filter((g) => g !== img),
                                            })
                                          }
                                        >
                                          ×
                                        </button>
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <UploadButton
                                  multiple
                                  label={t ? "+ إضافة صور" : "+ Add images"}
                                  uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
                                  accept="image/*"
                                  onUploads={(paths) =>
                                    patchProduct(product.id, (prev) => ({
                                      gallery: [...prev.gallery, ...paths],
                                    }))
                                  }
                                />
                              </div>

                              <div className="catalog-gallery">
                                <span className="catalog-gallery-label">
                                  {t ? "صورة دليل المقاسات" : "Size guide image"}
                                </span>
                                {product.sizeGuideImage && (
                                  <div className="catalog-gallery-thumbs">
                                    <span className="catalog-gallery-thumb">
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img src={resolveMedia(product.sizeGuideImage)} alt="" />
                                      <button
                                        type="button"
                                        className="settings-row-remove"
                                        aria-label={t ? "حذف" : "Remove"}
                                        onClick={() =>
                                          patchProduct(product.id, { sizeGuideImage: "" })
                                        }
                                      >
                                        ×
                                      </button>
                                    </span>
                                  </div>
                                )}
                                <UploadButton
                                  label={t ? "رفع صورة دليل المقاسات" : "Upload size guide image"}
                                  uploadLabel={t ? "جارٍ الرفع…" : "Uploading…"}
                                  accept="image/*"
                                  onUpload={(path) =>
                                    patchProduct(product.id, { sizeGuideImage: path })
                                  }
                                />
                              </div>
                            </div>

                            <div className="ct-details-col">
                              <span className="ct-details-label">
                                {t ? "التفاصيل" : "Details"}
                              </span>
                              <label className="settings-field">
                                <span>{t ? "السعر قبل الخصم" : "Compare-at price"}</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  placeholder={t ? "اختياري" : "Optional"}
                                  value={product.compareAtPrice ?? ""}
                                  onChange={(e) =>
                                    patchProduct(product.id, {
                                      compareAtPrice: e.target.value
                                        ? Number(e.target.value) || 0
                                        : null,
                                    })
                                  }
                                />
                              </label>
                              <label className="settings-field">
                                <span>{t ? "الوصف" : "Description"}</span>
                                <textarea
                                  rows={6}
                                  value={product.description}
                                  onChange={(e) =>
                                    patchProduct(product.id, { description: e.target.value })
                                  }
                                />
                              </label>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>

            {showNew && (
            <tfoot>
              <tr className="ct-new-row">
                <td className="ct-col-img" data-label={t ? "الصورة" : "Image"}>
                  <span className="ct-thumb ct-thumb--new">{t ? "جديد" : "New"}</span>
                </td>
                <td data-label={t ? "اسم المنتج" : "Product name"}>
                  <input
                    className="ct-input"
                    type="text"
                    placeholder={t ? "اسم المنتج" : "Product name"}
                    value={newProduct.name}
                    onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
                  />
                </td>
                <td data-label={t ? "النوع" : "Type"}>
                  <input
                    className="ct-input"
                    type="text"
                    placeholder={t ? "نوع المنتج" : "Product type"}
                    value={newProduct.type}
                    onChange={(e) => setNewProduct((p) => ({ ...p, type: e.target.value }))}
                  />
                </td>
                <td data-label={t ? "السكشن" : "Section"}>
                  <select
                    className="ct-input"
                    value={newProduct.sectionId}
                    onChange={(e) => setNewProduct((p) => ({ ...p, sectionId: e.target.value }))}
                  >
                    <option value="">{t ? "بدون سكشن" : "Unassigned"}</option>
                    {sections.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="ct-col-num" data-label={t ? "السعر" : "Price"}>
                  <input
                    className="ct-input"
                    type="number"
                    step="0.01"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
                  />
                </td>
                <td data-label={t ? "الأحجام" : "Sizes"}>
                  <input
                    className="ct-input"
                    type="text"
                    placeholder="S, M, L, XL"
                    value={newProduct.sizes}
                    onChange={(e) => setNewProduct((p) => ({ ...p, sizes: e.target.value }))}
                  />
                </td>
                <td className="ct-col-num" data-label={t ? "الترتيب" : "Order"}>
                  <input
                    className="ct-input"
                    type="number"
                    value={newProduct.sortOrder}
                    onChange={(e) =>
                      setNewProduct((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))
                    }
                  />
                </td>
                <td className="ct-col-actions" data-label={t ? "إجراءات" : "Actions"}>
                  <button
                    type="button"
                    className="ct-btn ct-btn--add"
                    disabled={busy}
                    onClick={addProduct}
                  >
                    {t ? "+ إضافة" : "+ Add"}
                  </button>
                </td>
              </tr>
            </tfoot>
            )}
          </table>
        </div>

        <p className="ct-hint">
          {t
            ? "عدّل أي خلية مباشرة ثم اضغط «حفظ». اضغط «تفاصيل» لإضافة الصور والوصف ودليل المقاسات."
            : "Edit any cell inline, then press Save. Use Details to add images, description and the size guide."}
        </p>
      </section>
    </div>
  );
}
