import { SITE_CONFIG } from '@/config/site';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getNewImportProductsFromStore } from '@/lib/storage';
import { ProductSpecimenCard } from '@/components/ProductSpecimenCard';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Nuevas Importaciones y Próximos Ingresos Mayoristas',
  description:
    'Descubre los lotes recién nacionalizados y las referencias en tránsito de KOOL IMPORTS para ampliar tu catálogo antes que la competencia.',
};

export default async function NuevasImportacionesPage() {
  const newImports = await getNewImportProductsFromStore();

  return (
    <>
      <section className="section-band field-white" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
        <div className="wrap">
          <div className="grid-12" style={{ alignItems: 'end', rowGap: '1.25rem', marginBottom: '2.5rem' }}>
            <div className="col-half-left">
              <h1 className="display-title">Nuevas importaciones</h1>
            </div>
            <div className="col-half-right">
              <p className="lead muted">
                Cada embarque abre una ventana comercial antes de que el mercado masifique la
                referencia. Consulta lotes recién ingresados y próximos arribos a Cartagena.
              </p>
            </div>
          </div>

          <div className="dispatch-grid">
            {newImports.map((product, idx) => (
              <ProductSpecimenCard key={product.id} product={product} tileIndex={idx} />
            ))}
          </div>
        </div>
      </section>

      <section className="section-band field-ink" aria-labelledby="next-container-heading">
        <div className="wrap grid-12" style={{ alignItems: 'center', rowGap: '1.5rem' }}>
          <div style={{ gridColumn: '1 / 8' }}>
            <h2 id="next-container-heading" className="section-head">
              Recibe alertas de embarques
            </h2>
            <p className="lead muted" style={{ marginTop: '0.85rem' }}>
              Nuestros clientes comerciales activos conocen primero las referencias confirmadas en
              tránsito para separar unidades por volumen antes de su salida general.
            </p>
          </div>
          <div style={{ gridColumn: '8 / 13', display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
            <Link href="/distribuidores" className="btn btn-primary">
              Registrarme como distribuidor
            </Link>
            {SITE_CONFIG.contact.whatsappE164 && (
              <a
                href={buildGeneralAdvisorWhatsAppUrl(
                  'Hola equipo KOOL IMPORTS, quiero recibir información sobre las nuevas importaciones y próximos ingresos mayoristas.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-paper"
              >
                Consultar próximos arribos
              </a>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
