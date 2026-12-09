import Link from 'next/link';
import { toPublicProduct } from '@/lib/public-product';
import type { AvailabilityStatus, ProductEntity } from '@/types/catalog';
import { QuickAddQuoteButton } from '@/components/QuickAddQuoteButton';

function getAvailabilityTone(status: AvailabilityStatus): string {
  if (status === 'Disponible') return 'availability-tag availability-tag--ok';
  if (status === 'Nuevo ingreso') return 'availability-tag availability-tag--new';
  return 'availability-tag availability-tag--soon';
}

interface ProductSpecimenCardProps {
  product: ProductEntity;
  tileIndex?: number;
}

const TILE_ROTATION = [
  'specimen-tile--surface',
  'specimen-tile--ice',
  'specimen-tile--slate',
] as const;

export function ProductSpecimenCard({ product, tileIndex = 0 }: ProductSpecimenCardProps) {
  const tileClass = TILE_ROTATION[tileIndex % TILE_ROTATION.length];

  return (
    <article className="specimen-card" data-reveal="">
      <div>
        <Link
          href={`/catalogo/${product.slug}`}
          style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
        >
          <div className={`specimen-tile ${tileClass}`} style={{ aspectRatio: '4 / 3.4' }}>
            <img
              src={product.image}
              alt={product.name}
              width={420}
              height={360}
              loading="lazy"
              decoding="async"
            />
          </div>
        </Link>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            marginTop: '0.9rem',
          }}
        >
          <span className={getAvailabilityTone(product.availability)}>{product.isSampleReference ? 'Referencia de muestra' : product.availability}</span>
          <span className="caption muted tabular">
            {product.brandName} · {product.sku}
          </span>
        </div>

        <h3 className="item-title" style={{ marginTop: '0.55rem' }}>
          <Link
            href={`/catalogo/${product.slug}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            {product.name}
          </Link>
        </h3>

        <p className="muted" style={{ marginTop: '0.45rem' }}>
          {product.shortCommercialHook}
        </p>

        <ul
          style={{
            listStyle: 'none',
            margin: '0.75rem 0 0',
            padding: 0,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.35rem',
          }}
        >
          {product.quickHighlights.slice(0, 3).map((hl) => (
            <li
              key={hl}
              className="caption"
              style={{
                backgroundColor: 'var(--surface)',
                padding: '0.2rem 0.55rem',
              }}
            >
              {hl}
            </li>
          ))}
        </ul>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.6rem',
          paddingTop: '0.5rem',
        }}
      >
        <QuickAddQuoteButton product={toPublicProduct(product)} variant="primary" size="small" />
        <Link href={`/catalogo/${product.slug}`} className="text-link caption">
          Ver ficha técnica
        </Link>
      </div>
    </article>
  );
}
