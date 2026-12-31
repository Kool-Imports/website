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
  const price = commercial ? publicPrice(product) : undefined;
  const tileClass = TILE_ROTATION[tileIndex % TILE_ROTATION.length];
  const href = `/catalogo/${product.slug}`;
  const quoteProduct = toPublicProduct(product);
  const availability = product.isSampleReference ? 'Referencia de muestra' : product.availability;
  const availabilityTone = product.isSampleReference
    ? 'availability-tag specimen-card-status--sample'
    : getAvailabilityTone(product.availability);

  return (
    <article className={compact ? 'specimen-card specimen-card--compact' : 'specimen-card'} data-reveal={commercial ? undefined : ""}>
      <div className={`specimen-card-media ${tileClass}`}>
        <Link href={href} className="specimen-card-image-link">
          <img src={product.image} alt={product.name} width={420} height={360} loading="lazy" decoding="async" />
        </Link>
        <span className={`specimen-card-status ${availabilityTone}`}>{availability}</span>
      </div>

      <div className="specimen-card-body">
        <h3 className="item-title specimen-card-title">
          <Link href={href}>{product.name}</Link>
        </h3>
        <div className="specimen-card-meta">
          <span>{product.brandName}</span>
          <span className="tabular">{product.sku}</span>
        </div>

        {!compact && product.shortCommercialHook && (
          <p className="specimen-card-summary">{product.shortCommercialHook}</p>
        )}
        {(!compact || commercial) && product.quickHighlights.length > 0 && (
          <ul className="specimen-card-highlights">
            {product.quickHighlights.slice(0, 3).map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
        )}
        <footer className="specimen-card-footer">
          <div className="specimen-card-buy">
            {commercial && (
              <p className="specimen-public-price">
                <strong>{price === undefined ? 'Consultar precios' : formatPrice(price)}</strong>
                {price !== undefined && <span>COP por unidad · Antes de IVA</span>}
              </p>
            )}
            <QuickAddQuoteButton product={quoteProduct} variant="primary" size="small" />
          </div>
          <div className="specimen-card-links">
            <Link href={href} className="text-link caption">Ver ficha técnica</Link>
            {commercial && SITE_CONFIG.contact.whatsappE164 && <ProductWhatsAppLink product={quoteProduct} />}
          </div>
        </footer>
      </div>
    </article>
  );
}
