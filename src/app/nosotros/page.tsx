import type { Metadata } from 'next';
import Link from 'next/link';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  title: 'Nosotros | Importación Directa desde Cartagena para toda Colombia',
  description:
    'Conoce el modelo B2B de KOOL IMPORTS: viajamos a ferias y fábricas internacionales, curamos referencias con potencial comercial e importamos directo a Cartagena.',
};

export default function NosotrosPage() {
  return (
    <>
      <section className="section-band field-white" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
        <div className="wrap grid-12" style={{ alignItems: 'end', rowGap: '1.5rem' }}>
          <div className="col-half-left">
            <h1 className="display-title">Viajamos y seleccionamos</h1>
          </div>
          <div className="col-half-right">
            <p className="lead">
              {SITE_CONFIG.conceptStatement}
            </p>
            <p className="muted" style={{ marginTop: '0.85rem' }}>
              KOOL IMPORTS es una empresa colombiana con base operativa en Cartagena dedicada a la
              importación directa, comercialización mayorista y distribución nacional de tecnología,
              componentes, mobiliario y gadgets innovadores.
            </p>
          </div>
        </div>

        <div className="wrap" style={{ marginTop: '3rem' }} data-shutter="">
          <img
            src="/assets/container-ship-loading-port-as-seen-from.jpg"
            alt="Operación portuaria de contenedores en Cartagena, Colombia"
            width={1920}
            height={1272}
            fetchPriority="high"
            decoding="async"
            style={{ width: '100%', aspectRatio: '21 / 9', objectFit: 'cover' }}
          />
        </div>
      </section>

      <section className="section-band field-ink" aria-labelledby="essence-heading">
        <div className="wrap grid-12" style={{ rowGap: '2rem' }}>
          <div className="col-5">
            <h2 id="essence-heading" className="section-head">
              Criterio antes que volumen ciego
            </h2>
          </div>
          <div className="col-7" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <p className="statement">
              No buscamos importar mercancía indiscriminadamente. Cada referencia pasa por un
              filtro comercial real antes de subir a contenedor.
            </p>
            <p className="muted">
              Evaluamos diseño industrial, funcionalidad verificable, competitividad de precio en el
              mercado colombiano, originalidad y capacidad de diferenciación para nuestros clientes.
              Nuestro propósito no es únicamente despachar cajas, sino acercar productos que los
              comerciantes colombianos realmente puedan vender con rentabilidad y respaldo.
            </p>
          </div>
        </div>
      </section>

      <section className="section-band field-surface" aria-labelledby="model-heading">
        <div className="wrap grid-12" style={{ rowGap: '2rem', alignItems: 'center' }}>
          <div className="col-5">
            <img
              src="/assets/shipping-cranes-of-cartagena-a.jpg"
              alt="Grúas pórtico y zona de carga marítima en puerto de Cartagena"
              width={1920}
              height={1280}
              loading="lazy"
              decoding="async"
              style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover' }}
            />
          </div>

          <div className="col-7" style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <h2 id="model-heading" className="section-head">
              Modelo B2B escalable
            </h2>
            <p>
              Operamos en Cartagena con proyección de abastecimiento a toda Colombia: importación
              directa, comercialización mayorista, desarrollo de marcas propias, negociación por
              volumen, showroom comercial y renovación continua de referencias.
            </p>
            <p className="muted">
              Esta plataforma está diseñada para crecer junto con nuestros distribuidores hacia un
              ecosistema digital B2B con precios personalizados, inventario en tiempo real y gestión
              ágil de pedidos recurrentes.
            </p>
            <div style={{ marginTop: '0.5rem', display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
              <Link href="/catalogo" className="btn btn-primary">
                Explorar catálogo actual
              </Link>
              <Link href="/distribuidores" className="btn btn-ink">
                Abrir cuenta comercial
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
