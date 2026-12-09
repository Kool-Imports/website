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

          <div className="grid-12" style={{ rowGap: '2.5rem', alignItems: 'start' }}>
            {/* Galería de espécimen */}
            <div className="col-half-left">
              <div className="specimen-tile specimen-tile--ice" style={{ aspectRatio: '4 / 3.6' }}>
                <img
                  src={product.image}
                  alt={product.name}
                  width={680}
                  height={620}
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <p className="caption muted" style={{ marginTop: '0.75rem' }}>
                Ilustración técnica de referencia ({product.importBatchLabel}). Solicita fotografías de lote y ficha comercial actualizada con tu asesor.
              </p>
            </div>

            {/* Datos comerciales y acciones mayoristas */}
            <div className="col-half-right" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', alignItems: 'center' }}>
                <span className="availability-tag availability-tag--ok">{product.isSampleReference ? 'Referencia de muestra' : product.availability}</span>
                <span className="caption muted tabular">
                  SKU {product.sku} · Modelo {product.model}
                </span>
              </div>

              <h1 className="section-head" style={{ maxWidth: '18ch' }}>
                {product.name}
              </h1>

              <p className="lead">{product.shortCommercialHook}</p>
              <p className="muted">{product.description}</p>

              {/* Condiciones comerciales B2B */}
              <div style={{ backgroundColor: 'var(--surface)', padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ fontWeight: 700, fontSize: 'var(--step-body)' }}>
                  {product.showPublicPrice && product.wholesalePriceCop
                    ? `Precio mayorista referencial: $${product.wholesalePriceCop.toLocaleString('es-CO')} COP`
                    : 'Precio mayorista bajo cotización por volumen'}
                </div>
                <p className="caption muted">{product.wholesaleConditionsNote}</p>
                <p className="caption tabular">
                  Marca:{' '}
                  <Link href={`/marcas/${product.brandSlug}`} style={{ color: 'var(--accent)', fontWeight: 600 }}>
                    {product.brandName}
                  </Link>
                  {product.moqUnits ? ` · Lote sugerido inicial: ${product.moqUnits} uds (negociable en pedido mixto)` : ''}
                </p>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
                <QuickAddQuoteButton product={toPublicProduct(product)} variant="primary" size="normal" label="Agregar a cotización" />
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
            </div>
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
