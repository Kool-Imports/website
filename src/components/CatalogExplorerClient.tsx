'use client';

import { useMemo, useRef, useState } from 'react';
import { CatalogQuickTable } from '@/components/CatalogQuickTable';
import { catalogCategorySlugs } from '@/data/categories';
import { matchesCatalogBrand } from '@/data/portfolio';
import { PRICE_NOTE, formatPrice, publicPrice } from '@/lib/catalog-price';
import type { AvailabilityStatus, CategoryEntity, ProductEntity } from '@/types/catalog';
import { ProductSpecimenCard } from '@/components/ProductSpecimenCard';


interface CatalogExplorerClientProps {
  products: ProductEntity[];
  categories: CategoryEntity[];
  brands: { slug: string; name: string }[];
  initialCategory?: string;
  initialBrand?: string;
  initialOnlyNew?: boolean;
  showLines?: boolean;
}

const AVAILABILITY_OPTIONS: AvailabilityStatus[] = [
  'Disponible',
  'Agotado',
  'Nuevo ingreso',
  'Próximamente',
  'Consultar disponibilidad',
];

export function CatalogExplorerClient({
  products,
  categories,
  brands,
  initialCategory = '',
  initialBrand = '',
  initialOnlyNew = false,
  showLines = false,
}: CatalogExplorerClientProps) {
  const [query, setQuery] = useState('');
  const resultsHeading = useRef<HTMLHeadingElement>(null);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedAvailability, setSelectedAvailability] = useState('');
  const [onlyNew, setOnlyNew] = useState(initialOnlyNew);
  const [sortBy, setSortBy] = useState<'featured' | 'newest' | 'name' | 'brand'>('featured');
  const [viewMode, setViewMode] = useState<'mosaic' | 'table'>('mosaic');

  const selectedLine = categories.find((category) => category.slug === selectedCategory);
  const linePrices = useMemo(() => {
    const ranges = new Map<string, { min: number; max: number }>();
    for (const product of products) {
      const price = publicPrice(product);
      if (price === undefined) continue;
      for (const slug of catalogCategorySlugs(product)) {
        const range = ranges.get(slug);
        ranges.set(slug, {
          min: Math.min(range?.min ?? price, price),
          max: Math.max(range?.max ?? price, price),
        });
      }
    }
    return ranges;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedCategory && !catalogCategorySlugs(p).includes(selectedCategory)) return false;
      if (selectedBrand && !matchesCatalogBrand(p, selectedBrand)) return false;
      if (selectedAvailability && p.availability !== selectedAvailability) return false;
      if (onlyNew && !p.isNewImport) return false;

      if (q) {
        const haystack = [
          p.name,
          p.sku,
          p.model,
          p.brandName,
          p.categoryName,
          p.subcategory,
          ...p.quickHighlights,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'es');
      if (sortBy === 'brand') return a.brandName.localeCompare(b.brandName, 'es');
      if (sortBy === 'newest') return Number(b.isNewImport) - Number(a.isNewImport);
      return Number(b.isFeatured) - Number(a.isFeatured) || Number(a.isSampleReference) - Number(b.isSampleReference);
    });
  }, [products, query, selectedCategory, selectedBrand, selectedAvailability, onlyNew, sortBy]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('');
    setSelectedBrand('');
    setSelectedAvailability('');
    setOnlyNew(false);
    setSortBy('featured');
  };

  return (
    <div>
      {showLines && (
        <div className="catalog-lines" role="group" aria-label="Líneas comerciales">
          {categories.filter((category) => !category.isExpansionLine).map((category) => {
            const range = linePrices.get(category.slug);
            const photo = products.find((product) => catalogCategorySlugs(product).includes(category.slug) &&
              !product.isSampleReference && product.image && !product.image.startsWith('/images/specimens/'));
            return (
              <button key={category.id} type="button" className="catalog-line"
                aria-pressed={selectedCategory === category.slug}
                aria-controls="catalog-results"
                onClick={() => {
                  setSelectedCategory(category.slug);
                  setQuery('');
                  requestAnimationFrame(() => {
                    resultsHeading.current?.focus({ preventScroll: true });
                    resultsHeading.current?.scrollIntoView({ block: 'start' });
                  });
                }}>
                <img src={photo?.image || category.heroSpecimenImage} alt="" width={112} height={72} loading="lazy" />
                <strong>{category.shortName}</strong>
                <span>{category.summary}</span>
                <span className="catalog-line-price">
                  {range ? (
                    <>
                      {range.min === range.max ? formatPrice(range.min) : `Desde ${formatPrice(range.min)} hasta ${formatPrice(range.max)}`}
                      <small>Por unidad · Antes de IVA</small>
                    </>
                  ) : 'Consultar precios'}
                </span>
              </button>
            );
          })}
        </div>
      )}

      <div id="catalog-results" className={showLines ? 'home-catalog-results' : undefined}>
        <h2 ref={resultsHeading} tabIndex={-1} className="section-head catalog-results-heading">{selectedLine?.name || 'Todas las referencias'}</h2>
      {/* Barra de búsqueda por nombre/SKU y filtros B2B */}
      <div className="catalog-toolbar" role="search" aria-label="Filtrar catálogo mayorista">
        <div className="form-field">
          <label htmlFor="cat-search">Buscar por producto, modelo, marca o SKU</label>
          <input
            id="cat-search"
            type="search"
            className="form-control"
            style={{ backgroundColor: 'var(--bg)' }}
            placeholder="Ej. ESGAMING, KOL-PC o teclado"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor="cat-filter-category">Categoría</label>
          <select
            id="cat-filter-category"
            className="form-control"
            style={{ backgroundColor: 'var(--bg)' }}
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">Todas las categorías</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="cat-filter-brand">Marca</label>
          <select
            id="cat-filter-brand"
            className="form-control"
            style={{ backgroundColor: 'var(--bg)' }}
            value={selectedBrand}
            onChange={(e) => setSelectedBrand(e.target.value)}
          >
            <option value="">Todas las marcas</option>
            {brands.map((brand) => (
              <option key={brand.slug} value={brand.slug}>
                {brand.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="cat-filter-availability">Disponibilidad</label>
          <select
            id="cat-filter-availability"
            className="form-control"
            style={{ backgroundColor: 'var(--bg)' }}
            value={selectedAvailability}
            onChange={(e) => setSelectedAvailability(e.target.value)}
          >
            <option value="">Todos los estados</option>
            {AVAILABILITY_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Controles secundarios: solo nuevos, ordenamiento y cambio de vista mosaico/tabla */}
      <div
        style={{
          marginTop: '1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <p aria-live="polite" className="caption tabular" style={{ fontWeight: 600 }}>
            {filteredProducts.length} {filteredProducts.length === 1 ? 'referencia encontrada' : 'referencias encontradas'}
          </p>

          <button
            type="button"
            className="profile-tab"
            style={{ backgroundColor: onlyNew ? 'var(--accent)' : 'var(--surface)', color: onlyNew ? 'var(--accent-ink)' : 'var(--ink)' }}
            aria-pressed={onlyNew}
            onClick={() => setOnlyNew((prev) => !prev)}
          >
            Solo nuevas importaciones
          </button>

          {(query || selectedCategory || selectedBrand || selectedAvailability || onlyNew) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-link caption"
              style={{ background: 'transparent', border: 0, cursor: 'pointer' }}
            >
              Limpiar filtros
            </button>
          )}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          <label htmlFor="cat-sort" className="caption muted">
            Ordenar:
          </label>
          <select
            id="cat-sort"
            className="form-control"
            style={{ width: 'auto', minHeight: '44px', paddingBlock: '0.45rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          >
            <option value="featured">Destacados comerciales</option>
            <option value="newest">Nuevos ingresos primero</option>
            <option value="brand">Marca (A–Z)</option>
            <option value="name">Nombre (A–Z)</option>
          </select>

          <div role="group" aria-label="Cambiar vista del catálogo" style={{ display: 'flex', gap: '0.35rem' }}>
            <button
              type="button"
              className="profile-tab"
              style={{ backgroundColor: viewMode === 'mosaic' ? 'var(--field-ink)' : 'var(--surface)', color: viewMode === 'mosaic' ? 'var(--ink-on-dark)' : 'var(--ink)' }}
              aria-pressed={viewMode === 'mosaic'}
              onClick={() => setViewMode('mosaic')}
            >
              Mosaico
            </button>
            <button
              type="button"
              className="profile-tab"
              style={{ backgroundColor: viewMode === 'table' ? 'var(--field-ink)' : 'var(--surface)', color: viewMode === 'table' ? 'var(--ink-on-dark)' : 'var(--ink)' }}
              aria-pressed={viewMode === 'table'}
              onClick={() => setViewMode('table')}
            >
              Tabla rápida B2B
            </button>
          </div>
        </div>
      </div>

      <p className="caption muted catalog-price-note">{PRICE_NOTE}</p>

      {/* Resultados */}
      {filteredProducts.length === 0 ? (
        <div style={{ marginTop: '2rem', padding: '3rem 2rem', backgroundColor: 'var(--surface)' }}>
          <h2 className="item-title">Sin coincidencias con los filtros actuales</h2>
          <p className="muted" style={{ marginTop: '0.5rem' }}>
            Prueba buscando por otra categoría o limpia los filtros. Si buscas una referencia
            específica de importación, consúltala con un asesor mayorista.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-small"
            style={{ marginTop: '1.25rem' }}
            onClick={resetFilters}
          >
            Ver todo el portafolio
          </button>
        </div>
      ) : viewMode === 'mosaic' ? (
        <div className="product-mosaic">
          {filteredProducts.map((product, idx) => (
            <ProductSpecimenCard key={product.id} product={product} tileIndex={idx} compact commercial />
          ))}
        </div>
      ) : (
        <CatalogQuickTable products={filteredProducts} />
      )}
      </div>
    </div>
  );
}
