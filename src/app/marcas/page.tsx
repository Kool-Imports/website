import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedBrands } from '@/data/brands';
import { getProductsByBrand } from '@/data/products';

export const metadata: Metadata = {
  title: 'Marcas Comercializadas al por Mayor en Colombia',
  description:
    'Conoce el portafolio de marcas propias e internacionales comercializadas por KOOL IMPORTS: FLOOP, ESGAMING, AULA, Divoom, NOMAD y AIBIMY.',
};

export default function MarcasPage() {
  const brands = getPublishedBrands();

  return (
    <section className="section-band field-white" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
      <div className="wrap">
        <div className="grid-12" style={{ alignItems: 'end', rowGap: '1.25rem', marginBottom: '3rem' }}>
          <div className="col-half-left">
            <h1 className="display-title">Marcas activas</h1>
          </div>
          <div className="col-half-right">
            <p className="lead muted">
              Gestionamos marcas propias e internacionales de forma independiente para que cada
              comerciante elija las líneas que mejor se ajustan a su canal de venta.
            </p>
          </div>
        </div>

        <div className="dispatch-grid">
          {brands.map((brand, idx) => {
            const count = getProductsByBrand(brand.slug).length;
            const bg = idx % 2 === 0 ? 'var(--surface)' : 'var(--field-ice)';
            return (
              <article
                key={brand.id}
                style={{
                  backgroundColor: bg,
                  padding: '2rem 1.75rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1.25rem',
                  minHeight: '280px',
                }}
                data-reveal=""
              >
                <div>
                  <h2 className="section-head" style={{ fontSize: 'clamp(1.75rem, 2.5vw, 2.5rem)' }}>
                    {brand.name}
                  </h2>
                  <p style={{ marginTop: '0.75rem' }}>{brand.summary}</p>
                  <p className="caption muted" style={{ marginTop: '0.65rem' }}>
                    Enfoque comercial: {brand.commercialFocus}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                  }}
                >
                  <span className="caption tabular" style={{ fontWeight: 600 }}>
                    {count} {count === 1 ? 'referencia publicada' : 'referencias publicadas'}
                  </span>
                  <Link href={`/marcas/${brand.slug}`} className="btn btn-ink btn-small">
                    Explorar marca
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        <p className="caption muted" style={{ marginTop: '2.5rem', maxWidth: '72ch' }}>
          La disponibilidad por marca y referencia está sujeta a rotación real de inventario y
          embarques activos. Consulta con tu asesor comercial los lotes vigentes para distribución.
        </p>
      </div>
    </section>
  );
}
