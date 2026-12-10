import { SITE_CONFIG } from '@/config/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getProductBySlugFromStore, readProducts } from '@/lib/storage';
import { toPublicProduct } from '@/lib/public-product';
import { buildProductWhatsAppUrl } from '@/lib/whatsapp';
import { QuickAddQuoteButton } from '@/components/QuickAddQuoteButton';
import { ProductSpecimenCard } from '@/components/ProductSpecimenCard';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export async function generateMetadata(props: { params: Params }): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlugFromStore(slug);
  if (!product) {
    return { title: 'Referencia no encontrada' };
  }
  return {
    title: `${product.name} (${product.sku}) al por mayor`,
    description: `${product.shortCommercialHook} Marca ${product.brandName}. Solicita condiciones mayoristas y disponibilidad nacional en KOOL IMPORTS.`,
  };
}

export default async function ProductDetailPage(props: { params: Params }) {
  const { slug } = await props.params;
  const product = await getProductBySlugFromStore(slug);

  if (!product) {
    notFound();
  }

  const allProducts = await readProducts();
  const related = allProducts
    .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.brandSlug === product.brandSlug))
    .slice(0, 3);

  const whatsappUrl = buildProductWhatsAppUrl(product);

  return (
    <>
      <section className="section-band field-white" style={{ paddingTop: 'clamp(2rem, 4vw, 3.5rem)' }}>
        <div className="wrap">
          <nav aria-label="Ruta de navegación" style={{ marginBottom: '1.75rem' }}>
            <p className="caption muted">
              <Link href="/" style={{ color: 'inherit' }}>
                Inicio
              </Link>{' '}
              /{' '}
              <Link href="/catalogo" style={{ color: 'inherit' }}>
                Catálogo
              </Link>{' '}
              /{' '}
              <Link href={`/catalogo?categoria=${product.categorySlug}`} style={{ color: 'inherit' }}>
                {product.categoryName}
              </Link>{' '}
              / <strong style={{ color: 'var(--ink)' }}>{product.sku}</strong>
            </p>
          </nav>

          <div className="product-detail-grid">
            <figure className="product-detail-media">
              <div className="specimen-tile specimen-tile--ice product-detail-image">
                <img
                  src={product.image}
                  alt={product.name}
                  width={680}
                  height={620}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <figcaption className="caption muted">
                Ilustración técnica de referencia ({product.importBatchLabel}). Solicita fotografías de lote y ficha comercial actualizada con tu asesor.
              </figcaption>
            </figure>

            <div className="product-detail-copy">
              <div className="product-detail-meta">
                <span className="availability-tag availability-tag--ok">{product.isSampleReference ? 'Referencia de muestra' : product.availability}</span>
                <span className="caption muted tabular">
                  SKU {product.sku} · Modelo {product.model}
                </span>
              </div>

              <h1 className="section-head product-detail-title">
                {product.name}
              </h1>

              <p className="lead">{product.shortCommercialHook}</p>
              <p className="muted">{product.description}</p>
            </div>

            <aside className="product-detail-commercial" aria-label="Cotización mayorista">
              <div className="product-detail-quote">
                <h2 className="product-detail-price">
                  {product.showPublicPrice && product.wholesalePriceCop
                    ? `Precio mayorista referencial: $${product.wholesalePriceCop.toLocaleString('es-CO')} COP`
                    : 'Precio mayorista bajo cotización por volumen'}
                </h2>
                <p className="caption muted">{product.wholesaleConditionsNote}</p>
                <p className="caption tabular">
                  Marca:{' '}
                  <Link href={`/marcas/${product.brandSlug}`} style={{ color: 'var(--accent-text)', fontWeight: 600 }}>
                    {product.brandName}
                  </Link>
                  {product.moqUnits ? ` · Lote sugerido inicial: ${product.moqUnits} uds (negociable en pedido mixto)` : ''}
                </p>

                <div className="product-detail-actions">
                  <QuickAddQuoteButton product={toPublicProduct(product)} size="normal" label="Agregar a cotización" />
                  {SITE_CONFIG.contact.whatsappE164 && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ink"
                    >
                      Consultar por WhatsApp
                    </a>
                  )}
                </div>
              </div>

              <div>
                <h2 className="caption" style={{ fontWeight: 700, marginBottom: '0.5rem' }}>
                  Ideal para estos perfiles de negocio
                </h2>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  {product.idealForProfiles.map((prof) => (
                    <li
                      key={prof}
                      className="caption"
                      style={{ backgroundColor: 'var(--field-ice)', padding: '0.3rem 0.7rem', fontWeight: 500 }}
                    >
                      {prof}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* Tabla técnica responsiva con @container */}
      <section className="section-band field-surface" aria-labelledby="specs-table-heading">
        <div className="wrap">
          <h2 id="specs-table-heading" className="section-head" style={{ marginBottom: '1.75rem' }}>
            Especificaciones técnicas
          </h2>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="specs-caption"
            className="table-wrapper"
          >
            <table className="specs-table">
              <caption id="specs-caption">
                Ficha técnica referencial · {product.name} ({product.sku})
              </caption>
              <thead>
                <tr>
                  <th scope="col">Característica</th>
                  <th scope="col">Especificación</th>
                </tr>
              </thead>
              <tbody>
                {product.specs.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">{row.label}</th>
                    <td>{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Productos relacionados */}
      {related.length > 0 && (
        <section className="section-band field-white" aria-labelledby="related-heading">
          <div className="wrap">
            <h2 id="related-heading" className="section-head" style={{ marginBottom: '2rem' }}>
              Referencias relacionadas
            </h2>
            <div className="dispatch-grid">
              {related.map((item, idx) => (
                <ProductSpecimenCard key={item.id} product={item} tileIndex={idx} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
