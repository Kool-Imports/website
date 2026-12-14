import Link from 'next/link';
import { ProductWhatsAppLink } from '@/components/ProductWhatsAppLink';
import { SITE_CONFIG } from '@/config/site';
import { formatPrice, publicPrice } from '@/lib/catalog-price';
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
  compact?: boolean;
  commercial?: boolean;
}

const TILE_ROTATION = [
  'specimen-tile--surface',
  'specimen-tile--ice',
  'specimen-tile--slate',
] as const;

export function ProductSpecimenCard({ product, tileIndex = 0, compact = false, commercial = false }: ProductSpecimenCardProps) {
  const price = publicPrice(product);
  const tileClass = TILE_ROTATION[tileIndex % TILE_ROTATION.length];

  return (
    <article className={compact ? 'specimen-card specimen-card--compact' : 'specimen-card'} data-reveal={commercial ? undefined : ""}>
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

        <div className="specimen-card-meta">
          <span className={getAvailabilityTone(product.availability)}>{product.isSampleReference ? 'Referencia de muestra' : product.availability}</span>
          <span className="caption muted tabular">
            {product.brandName} · {product.sku}
          </span>
        </div>

        <h3 className="item-title specimen-card-title">
          <Link
            href={`/catalogo/${product.slug}`}
            style={{ textDecoration: 'none', color: 'inherit' }}
          >
            {product.name}
          </Link>
        </h3>

        {(!compact || commercial) && (
          <>
            {!compact && <p className="muted" style={{ marginTop: '0.45rem' }}>
              {product.shortCommercialHook}
            </p>}
            <ul className="specimen-card-highlights">
              {product.quickHighlights.slice(0, 3).map((highlight) => (
                <li key={highlight} className="caption">
                  {highlight}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {commercial && (
        <p className="specimen-public-price">
          <strong>{price === undefined ? 'Consultar precios' : formatPrice(price)}</strong>
          {price !== undefined && <span className="caption muted">Por unidad · Antes de IVA</span>}
        </p>
      )}
      <div className="specimen-card-actions">
        <QuickAddQuoteButton product={toPublicProduct(product)} variant="primary" size="small" />
        {commercial && SITE_CONFIG.contact.whatsappE164 ? (
          <ProductWhatsAppLink product={toPublicProduct(product)} />
        ) : (
          <Link href={`/catalogo/${product.slug}`} className="text-link caption">Ver ficha técnica</Link>
        )}
      </div>
    </article>
  );
}
