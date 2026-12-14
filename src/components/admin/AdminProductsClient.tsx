'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type {
  AvailabilityStatus,
  BrandEntity,
  CategoryEntity,
  ProductEntity,
  ProductSpec,
} from '@/types/catalog';

interface AdminProductsClientProps {
  initialProducts: ProductEntity[];
  brands: Pick<BrandEntity, 'slug' | 'name'>[];
  categories: CategoryEntity[];
  openCreateOnLoad?: boolean;
}

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Disponible',
  'Nuevo ingreso',
  'Próximamente',
  'Consultar disponibilidad',
  'Agotado',
];

interface ProductFormState {
  name: string;
  sku: string;
  model: string;
  brandSlug: string;
  categorySlug: string;
  subcategory: string;
  availability: AvailabilityStatus;
  importBatchLabel: string;
  shortCommercialHook: string;
  description: string;
  quickHighlightsText: string;
  specs: ProductSpec[];
  image: string;
  moqUnits: string;
  wholesalePriceCop: string;
  showPublicPrice: boolean;
  wholesaleConditionsNote: string;
  isFeatured: boolean;
  isNewImport: boolean;
}

function createEmptyForm(brands: AdminProductsClientProps['brands'], categories: CategoryEntity[]): ProductFormState {
  const firstCat = categories[0];
  return {
    name: '',
    sku: '',
    model: '',
    brandSlug: brands[0]?.slug || 'floop',
    categorySlug: firstCat?.slug || 'monitores',
    subcategory: firstCat?.subcategories[0] || '',
    availability: 'Disponible',
    importBatchLabel: 'Stock nacional · Cartagena',
    shortCommercialHook: '',
    description: '',
    quickHighlightsText: '',
    specs: [{ label: '', value: '' }],
    image: '/images/specimens/monitor-qhd.svg',
    moqUnits: '4',
    wholesalePriceCop: '',
    showPublicPrice: false,
    wholesaleConditionsNote:
      'Precio mayorista escalonado según volumen (caja máster o lote mixto). Consultar con asesor.',
    isFeatured: true,
    isNewImport: true,
  };
}

function formFromProduct(p: ProductEntity): ProductFormState {
  return {
    name: p.name,
    sku: p.sku,
    model: p.model,
    brandSlug: p.brandSlug,
    categorySlug: p.categorySlug,
    subcategory: p.subcategory,
    availability: p.availability,
    importBatchLabel: p.importBatchLabel,
    shortCommercialHook: p.shortCommercialHook,
    description: p.description,
    quickHighlightsText: p.quickHighlights.join('\n'),
    specs: p.specs.length > 0 ? p.specs : [{ label: '', value: '' }],
    image: p.image,
    moqUnits: p.moqUnits ? String(p.moqUnits) : '',
    wholesalePriceCop: p.wholesalePriceCop ? String(p.wholesalePriceCop) : '',
    showPublicPrice: p.showPublicPrice,
    wholesaleConditionsNote: p.wholesaleConditionsNote,
    isFeatured: p.isFeatured,
    isNewImport: p.isNewImport,
  };
}

export function AdminProductsClient({
  initialProducts,
  brands,
  categories,
  openCreateOnLoad = false,
}: AdminProductsClientProps) {
  const router = useRouter();
  const [products, setProducts] = useState<ProductEntity[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);

  const [modalOpen, setModalOpen] = useState(openCreateOnLoad);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(() => createEmptyForm(brands, categories));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter && p.categorySlug !== categoryFilter) return false;
      if (onlyFeatured && !p.isFeatured) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brandName.toLowerCase().includes(q) ||
        p.model.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter, onlyFeatured]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(createEmptyForm(brands, categories));
    setFeedback(null);
    setModalOpen(true);
  };

  const openEditModal = (product: ProductEntity) => {
    setEditingId(product.id);
    setForm(formFromProduct(product));
    setFeedback(null);
    setModalOpen(true);
  };

  const handleToggleFlag = async (
    product: ProductEntity,
    field: 'isFeatured' | 'isNewImport'
  ) => {
    const nextValue = !product[field];
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, [field]: nextValue } : p))
    );

    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [field]: nextValue }),
    });
    if (!res.ok) {
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, [field]: !nextValue } : p))
      );
      setFeedback({ type: 'error', text: 'No se pudo actualizar el estado del producto.' });
      return;
    }
    router.refresh();
  };

  const handleDelete = async (product: ProductEntity) => {
    const confirmed = window.confirm(
      `¿Eliminar "${product.name}" (${product.sku})? Esta acción lo quitará de la página principal y del catálogo.`
    );
    if (!confirmed) return;

    const res = await fetch(`/api/admin/products/${product.id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      setFeedback({ type: 'ok', text: `Producto "${product.name}" eliminado.` });
      router.refresh();
    } else {
      setFeedback({ type: 'error', text: 'No se pudo eliminar el producto.' });
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setFeedback(null);

    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as { ok: boolean; url?: string; error?: string };
      if (!res.ok || !data.ok || !data.url) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo subir la imagen.' });
      } else {
        setForm((prev) => ({ ...prev, image: data.url! }));
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error al subir la imagen.' });
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      model: form.model.trim() || form.sku.trim().toUpperCase(),
      brandSlug: form.brandSlug,
      categorySlug: form.categorySlug,
      subcategory: form.subcategory.trim(),
      availability: form.availability,
      importBatchLabel: form.importBatchLabel.trim(),
      shortCommercialHook: form.shortCommercialHook.trim(),
      description: form.description.trim() || form.shortCommercialHook.trim(),
      quickHighlights: form.quickHighlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      specs: form.specs
        .map((s) => ({ label: s.label.trim(), value: s.value.trim() }))
        .filter((s) => s.label && s.value),
      image: form.image.trim() || '/images/specimens/monitor-qhd.svg',
      moqUnits: form.moqUnits ? Number(form.moqUnits) : undefined,
      wholesalePriceCop: form.wholesalePriceCop ? Number(form.wholesalePriceCop) : undefined,
      showPublicPrice: form.showPublicPrice,
      wholesaleConditionsNote: form.wholesaleConditionsNote.trim(),
      isFeatured: form.isFeatured,
      isNewImport: form.isNewImport,
    };

    try {
      const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products';
      const method = editingId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok: boolean;
        product?: ProductEntity;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.product) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo guardar el producto.' });
        setSaving(false);
        return;
      }

      if (editingId) {
        setProducts((prev) => prev.map((p) => (p.id === editingId ? data.product! : p)));
        setFeedback({ type: 'ok', text: `Producto "${data.product.name}" actualizado.` });
      } else {
        setProducts((prev) => [data.product!, ...prev]);
        setFeedback({
          type: 'ok',
          text: `Producto "${data.product.name}" registrado y publicado.`,
        });
      }

      setModalOpen(false);
      router.refresh();
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar el producto.' });
    } finally {
      setSaving(false);
    }
  };

  const selectedCategoryObj = categories.find((c) => c.slug === form.categorySlug);

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Productos del catálogo</h1>
          <p>
            Registra referencias nuevas, edita sus especificaciones y elige cuáles aparecen en la
            página principal.
          </p>
        </div>
        <button type="button" onClick={openCreateModal} className="admin-btn admin-btn-primary">
          + Registrar producto
        </button>
      </div>

      {feedback && (
        <div
          className={`admin-alert ${
            feedback.type === 'ok' ? 'admin-alert--ok' : 'admin-alert--error'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="admin-card">
        <div className="admin-toolbar">
          <input
            type="search"
            placeholder="Buscar por nombre, SKU, modelo o marca..."
            className="admin-input"
            style={{ maxWidth: '340px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="admin-select"
            style={{ maxWidth: '240px' }}
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filtrar por categoría"
          >
            <option value="">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            className={`admin-toggle ${onlyFeatured ? 'is-on' : ''}`}
            onClick={() => setOnlyFeatured((v) => !v)}
          >
            {onlyFeatured ? '★ Solo en página principal' : '☆ Filtrar página principal'}
          </button>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Disponibilidad</th>
                <th>Página principal</th>
                <th>Nuevo ingreso</th>
                <th style={{ textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--muted)', padding: '2rem' }}>
                    No se encontraron productos con los filtros actuales.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-product-cell">
                        <img src={product.image} alt={product.name} className="admin-thumb" />
                        <div>
                          <strong style={{ display: 'block', lineHeight: 1.25 }}>
                            {product.name}
                          </strong>
                          <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                            {product.brandName} · {product.sku}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'block', fontSize: '0.86rem' }}>
                        {product.categoryName}
                      </span>
                      <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                        {product.subcategory}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`admin-pill ${
                          product.availability === 'Disponible'
                            ? 'admin-pill--ok'
                            : product.availability === 'Nuevo ingreso'
                              ? 'admin-pill--new'
                              : product.availability === 'Agotado'
                                ? 'admin-pill--error'
                                : 'admin-pill--muted'
                        }`}
                      >
                        {product.availability}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleFlag(product, 'isFeatured')}
                        className={`admin-toggle ${product.isFeatured ? 'is-on' : ''}`}
                      >
                        {product.isFeatured ? '★ En inicio' : 'Oculto en inicio'}
                      </button>
                    </td>
                    <td>
                      <button
                        type="button"
                        onClick={() => handleToggleFlag(product, 'isNewImport')}
                        className={`admin-toggle ${product.isNewImport ? 'is-on' : ''}`}
                      >
                        {product.isNewImport ? 'Nuevo' : 'Estándar'}
                      </button>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.4rem' }}>
                        <Link
                          href={`/catalogo/${product.slug}`}
                          target="_blank"
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                        >
                          Ver
                        </Link>
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          className="admin-btn admin-btn-secondary admin-btn-sm"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          className="admin-btn admin-btn-danger admin-btn-sm"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="admin-modal">
            <div className="admin-card-head" style={{ marginBottom: '1.25rem' }}>
              <h2 id="product-modal-title" style={{ fontSize: '1.3rem' }}>
                {editingId ? 'Editar producto' : 'Registrar nuevo producto'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="admin-btn admin-btn-secondary admin-btn-sm"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleSave} className="admin-form-grid">
              <div className="admin-field admin-field--full">
                <label htmlFor="prod-name">Nombre del producto *</label>
                <input
                  id="prod-name"
                  required
                  className="admin-input"
                  placeholder='Ej: Monitor 27" QHD IPS 180Hz Ergonómico'
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-sku">SKU / Código *</label>
                <input
                  id="prod-sku"
                  required
                  className="admin-input"
                  placeholder="Ej: KOL-MON-27QHD-09"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-model">Modelo / Serie</label>
                <input
                  id="prod-model"
                  className="admin-input"
                  placeholder="Ej: Serie Q27-180P"
                  value={form.model}
                  onChange={(e) => setForm({ ...form, model: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-brand">Marca *</label>
                <select
                  id="prod-brand"
                  className="admin-select"
                  value={form.brandSlug}
                  onChange={(e) => setForm({ ...form, brandSlug: e.target.value })}
                >
                  {brands.map((b) => (
                    <option key={b.slug} value={b.slug}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="prod-category">Categoría *</label>
                <select
                  id="prod-category"
                  className="admin-select"
                  value={form.categorySlug}
                  onChange={(e) => {
                    const nextCat = categories.find((c) => c.slug === e.target.value);
                    setForm({
                      ...form,
                      categorySlug: e.target.value,
                      subcategory: nextCat?.subcategories[0] || '',
                    });
                  }}
                >
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field">
                <label htmlFor="prod-subcat">Subcategoría</label>
                <input
                  id="prod-subcat"
                  list="subcat-suggestions"
                  className="admin-input"
                  value={form.subcategory}
                  onChange={(e) => setForm({ ...form, subcategory: e.target.value })}
                />
                <datalist id="subcat-suggestions">
                  {selectedCategoryObj?.subcategories.map((sub) => (
                    <option key={sub} value={sub} />
                  ))}
                </datalist>
              </div>

              <div className="admin-field">
                <label htmlFor="prod-availability">Disponibilidad</label>
                <select
                  id="prod-availability"
                  className="admin-select"
                  value={form.availability}
                  onChange={(e) =>
                    setForm({ ...form, availability: e.target.value as AvailabilityStatus })
                  }
                >
                  {AVAILABILITY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-field admin-field--full">
                <label htmlFor="prod-image">Imagen del producto (subir archivo o pegar URL)</label>
                <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                  <img
                    src={form.image || '/images/specimens/monitor-qhd.svg'}
                    alt="Vista previa"
                    className="admin-thumb"
                    style={{ width: '64px', height: '64px' }}
                  />
                  <div style={{ flex: 1, minWidth: '220px', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                    <input
                      id="prod-image"
                      className="admin-input"
                      placeholder="https://..."
                      value={form.image}
                      onChange={(e) => setForm({ ...form, image: e.target.value })}
                    />
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      disabled={uploading}
                    />
                    {uploading && <small>Subiendo imagen…</small>}
                  </div>
                </div>
              </div>

              <div className="admin-field admin-field--full">
                <label htmlFor="prod-hook">Gancho comercial corto (visible en tarjeta)</label>
                <textarea
                  id="prod-hook"
                  className="admin-textarea"
                  placeholder="Resumen comercial breve destacando por qué rota bien en vitrina..."
                  value={form.shortCommercialHook}
                  onChange={(e) => setForm({ ...form, shortCommercialHook: e.target.value })}
                />
              </div>

              <div className="admin-field admin-field--full">
                <label htmlFor="prod-desc">Descripción completa</label>
                <textarea
                  id="prod-desc"
                  className="admin-textarea"
                  placeholder="Detalle comercial para la ficha del producto..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="admin-field admin-field--full">
                <label htmlFor="prod-highlights">Puntos clave (uno por línea)</label>
                <textarea
                  id="prod-highlights"
                  className="admin-textarea"
                  placeholder={'27" IPS QHD\n180 Hz · 1 ms\nBase ergonómica'}
                  value={form.quickHighlightsText}
                  onChange={(e) => setForm({ ...form, quickHighlightsText: e.target.value })}
                />
              </div>

              <div className="admin-field admin-field--full">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Especificaciones técnicas</label>
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary admin-btn-sm"
                    onClick={() =>
                      setForm({ ...form, specs: [...form.specs, { label: '', value: '' }] })
                    }
                  >
                    + Agregar fila
                  </button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.35rem' }}>
                  {form.specs.map((spec, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        className="admin-input"
                        placeholder="Característica (ej: Resolución)"
                        value={spec.label}
                        onChange={(e) => {
                          const next = [...form.specs];
                          next[idx] = { ...next[idx], label: e.target.value };
                          setForm({ ...form, specs: next });
                        }}
                      />
                      <input
                        className="admin-input"
                        placeholder="Valor (ej: QHD 2560 × 1440)"
                        value={spec.value}
                        onChange={(e) => {
                          const next = [...form.specs];
                          next[idx] = { ...next[idx], value: e.target.value };
                          setForm({ ...form, specs: next });
                        }}
                      />
                      {form.specs.length > 1 && (
                        <button
                          type="button"
                          className="admin-btn admin-btn-danger admin-btn-sm"
                          onClick={() =>
                            setForm({
                              ...form,
                              specs: form.specs.filter((_, i) => i !== idx),
                            })
                          }
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="admin-field">
                <label htmlFor="prod-moq">Lote sugerido (MOQ unidades)</label>
                <input
                  id="prod-moq"
                  type="number"
                  min={1}
                  className="admin-input"
                  value={form.moqUnits}
                  onChange={(e) => setForm({ ...form, moqUnits: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-price">Precio mayorista referencial COP (opcional)</label>
                <input
                  id="prod-price"
                  type="number"
                  min={0}
                  className="admin-input"
                  placeholder="Ej: 680000"
                  value={form.wholesalePriceCop}
                  onChange={(e) => setForm({ ...form, wholesalePriceCop: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-batch">Etiqueta de lote / bodega</label>
                <input
                  id="prod-batch"
                  className="admin-input"
                  value={form.importBatchLabel}
                  onChange={(e) => setForm({ ...form, importBatchLabel: e.target.value })}
                />
              </div>

              <div className="admin-field">
                <label htmlFor="prod-note">Nota de condiciones mayoristas</label>
                <input
                  id="prod-note"
                  className="admin-input"
                  value={form.wholesaleConditionsNote}
                  onChange={(e) => setForm({ ...form, wholesaleConditionsNote: e.target.value })}
                />
              </div>

              <div
                className="admin-field admin-field--full"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  padding: '0.85rem 1rem',
                  background: 'var(--surface)',
                  borderRadius: '10px',
                }}
              >
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  Mostrar en la página principal
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isNewImport}
                    onChange={(e) => setForm({ ...form, isNewImport: e.target.checked })}
                  />
                  Marcar como nuevo ingreso
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.showPublicPrice}
                    onChange={(e) => setForm({ ...form, showPublicPrice: e.target.checked })}
                  />
                  Mostrar precio público
                </label>
              </div>

              <div
                className="admin-field--full"
                style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem' }}
              >
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="admin-btn admin-btn-secondary"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={saving} className="admin-btn admin-btn-primary">
                  {saving
                    ? 'Guardando…'
                    : editingId
                      ? 'Guardar cambios'
                      : 'Registrar y publicar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
