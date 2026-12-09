import { SITE_CONFIG } from '@/config/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBrandBySlug, getPublishedBrands } from '@/data/brands';
import { getProductsByBrandFromStore } from '@/lib/storage';
import { ProductSpecimenCard } from '@/components/ProductSpecimenCard';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

type Params = Promise<{ slug: string }>;

export function generateStaticParams() {
  return getPublishedBrands().map((b) => ({ slug: b.slug }));
}

export async function generateMetadata(props: { params: Params }): Promise<Metadata> {
  const { slug } = await props.params;
  const brand = getBrandBySlug(slug);
  if (!brand) return { title: 'Marca no encontrada' };
  return {
    title: `${brand.name} al por mayor en Colombia`,
    description: `${brand.summary} Consulta disponibilidad y condiciones mayoristas de ${brand.name} con KOOL IMPORTS.`,
  };
}

export default async function BrandDetailPage(props: { params: Params }) {
  const { slug } = await props.params;
  const brand = getBrandBySlug(slug);

  if (!brand) {
    notFound();
  }

  const products = await getProductsByBrandFromStore(brand.slug);

  return (
    <>
      <section className="section-band field-ink" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
        <div className="wrap grid-12" style={{ alignItems: 'end', rowGap: '1.5rem' }}>
          <div className="col-half-left">
            <p className="caption muted" style={{ marginBottom: '0.75rem' }}>
              <Link href="/marcas" style={{ color: 'inherit' }}>
                Marcas comercializadas
              </Link>
            </p>
            <h1 className="display-title">{brand.name}</h1>
          </div>

          <div className="col-half-right">
            <p className="lead">{brand.summary}</p>
            <p className="caption muted" style={{ marginTop: '0.75rem' }}>
              Enfoque en canal B2B: {brand.commercialFocus}
            </p>
            <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
              {SITE_CONFIG.contact.whatsappE164 && (
                <a
                  href={buildGeneralAdvisorWhatsAppUrl(
                    `Hola equipo KOOL IMPORTS, quiero consultar disponibilidad y condiciones mayoristas de la marca ${brand.name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  Cotizar marca {brand.name}
                </a>
              )}
              <Link href="/catalogo" className="btn btn-paper">
                Ver catálogo completo
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section-band field-white" aria-labelledby="brand-products-heading">
        <div className="wrap">
          <h2 id="brand-products-heading" className="section-head" style={{ marginBottom: '2rem' }}>
            Referencias de {brand.name}
          </h2>

          {products.length > 0 ? (
            <div className="dispatch-grid">
              {products.map((product, idx) => (
                <ProductSpecimenCard key={product.id} product={product} tileIndex={idx} />
              ))}
            </div>
          ) : (
            <div style={{ backgroundColor: 'var(--surface)', padding: '2rem' }}>
              <p>
                Actualmente estamos actualizando las referencias públicas de {brand.name}. Consulta
                directamente con nuestro equipo comercial para recibir el listado de inventario
                disponible.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
