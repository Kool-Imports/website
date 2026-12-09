'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { ProductEntity } from '@/types/catalog';
import { useQuote } from '@/context/QuoteContext';
import { ProductSpecimenCard } from '@/components/ProductSpecimenCard';

const MERCHANT_FILTERS = [
  { id: 'all', label: 'Todo el embarque', match: '' },
  { id: 'gaming', label: 'Tiendas PC y gaming', match: 'gaming' },
  { id: 'ecommerce', label: 'Mercado Libre y redes', match: 'E-commerce' },
  { id: 'ensamble', label: 'Ensambladores e integradores', match: 'Ensamblador' },
  { id: 'mobiliario', label: 'Mobiliario y oficina', match: 'mobiliario' },
] as const;

interface LiveDispatchExplorerProps {
  products: ProductEntity[];
}

/**
 * "The one live thing" (tasteskill Step 4):
 * El visitante filtra referencias según el perfil comercial de su propio negocio,
 * arma en segundos su lista consolidada sin salir de la portada y visualiza cuántas
 * referencias lleva listas para cotizar por WhatsApp.
 */
export function LiveDispatchExplorer({ products }: LiveDispatchExplorerProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const { totalReferences, totalUnits, openDrawer } = useQuote();

  const filtered = useMemo(() => {
    const active = MERCHANT_FILTERS.find((f) => f.id === selectedFilter);
    if (!active || !active.match) return products.slice(0, 6);
    const needle = active.match.toLowerCase();
    return products
      .filter((p) =>
        p.idealForProfiles.some((prof) => prof.toLowerCase().includes(needle))
      )
      .slice(0, 6);
  }, [products, selectedFilter]);

  return (
    <div className="dispatch-explorer">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: '1.25rem',
        }}
      >
        <div>
          <h2 className="section-head" data-reveal="">
            Lotes según tu negocio
          </h2>
          <p className="lead muted" style={{ marginTop: '0.75rem' }} data-reveal="">
            Filtra por el tipo de comercio que operas y suma referencias a una sola solicitud
            mayorista sin crear cuenta previa.
          </p>
        </div>

        <div
          style={{
            backgroundColor: 'var(--bg)',
            padding: '0.9rem 1.2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
          }}
        >
          <div className="caption tabular">
            <strong>{totalReferences}</strong> ref. · <strong>{totalUnits}</strong> uds en lista
          </div>
          <button type="button" className="btn btn-primary btn-small" onClick={openDrawer}>
            Revisar cotización
          </button>
        </div>
      </div>

      <div className="profile-tabs-wrap" role="group" aria-label="Filtrar referencias por perfil de comerciante">
        {MERCHANT_FILTERS.map((filter) => (
          <button
            key={filter.id}
            type="button"
            className="profile-tab"
            aria-pressed={selectedFilter === filter.id}
            onClick={() => setSelectedFilter(filter.id)}
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="dispatch-grid">
        {filtered.map((product, idx) => (
          <ProductSpecimenCard key={product.id} product={product} tileIndex={idx} />
        ))}
      </div>

      <div
        style={{
          marginTop: '2rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
        }}
      >
        <p className="caption muted">
          Cantidades mínimas y precios escalonados según referencia, volumen y ciudad de destino.
        </p>
        <Link href="/catalogo" className="btn btn-ink">
          Abrir catálogo completo
        </Link>
      </div>
    </div>
  );
}
