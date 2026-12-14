import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Nosotros | Importación Directa desde Cartagena para toda Colombia',
  description:
    'Conoce el modelo B2B de KOOL IMPORTS: viajamos a ferias y fábricas internacionales, curamos referencias con potencial comercial e importamos directo a Cartagena.',
};

const BENEFITS = [
  ['Atraer más clientes', 'Productos funcionales, estéticos y accesibles que llamarán la atención de los usuarios y mejorarán el valor percibido de sus compras.'],
  ['Mejorar utilidades', 'Rentabilidades muy superiores a las que se obtienen actualmente en el mercado y con artículos que sí valen la pena tener.'],
  ['Portafolio diferente', 'Diferenciarse de la competencia renovando el portafolio de productos con mercancía innovadora para no vender lo mismo que todos.'],
  ['Expandir el negocio', 'Más líneas de negocio para ampliar las oportunidades de venta a otros nichos de clientes que actualmente no se tienen.'],
];

export default function NosotrosPage() {
  return (
    <>
      <section className="v2-section company-intro">
        <div className="wrap company-split">
          <div className="company-copy">
            <h1 className="v2-h2">Oportunidad de negocio <span className="text-accent">para todos</span></h1>
            <p className="lead muted">
              En KOOL IMPORTS viajamos para conocer fabricantes, probar productos y negociar directamente en origen. Desde Cartagena distribuimos tecnología, componentes, mobiliario y gadgets a tiendas y distribuidores de toda Colombia. Cada mes incorporamos nuevas referencias para que tu negocio pueda ofrecer algo diferente y vender con mejores márgenes.
            </p>
          </div>
          <img src="/assets/shipping-cranes-of-cartagena-a.jpg" alt="Grúas y contenedores en el puerto de Cartagena"
            width={1920} height={1280} fetchPriority="high" />
        </div>
      </section>

      <section className="v2-section company-benefits" aria-labelledby="essence-heading">
        <div className="wrap">
          <h2 id="essence-heading" className="v2-h2">Los dolores del comerciante, <span>resueltos</span></h2>
          <div className="company-benefits-grid">
            {BENEFITS.map(([title, description]) => (
              <article key={title}><h3>{title}</h3><p>{description}</p></article>
            ))}
          </div>
        </div>
      </section>

      <section className="v2-section v2-section--tinted" aria-labelledby="model-heading">
        <div className="wrap company-split company-model">
          <img src="/assets/loading-palletized-cargo-inside-a-shipping-container.jpg"
            alt="Operación logística con carga paletizada en un contenedor"
            width={1920} height={2561} loading="lazy" decoding="async" />
          <div className="company-copy">
            <h2 id="model-heading" className="v2-h2">Modelo B2B escalable</h2>
            <p>Importación directa, comercialización mayorista, exclusividad con marcas del exterior, desarrollo de productos propios, negociación por volumen, showroom comercial y renovación continua de referencias.</p>
            <p className="muted">Esta plataforma está diseñada para crecer junto con nuestros distribuidores y comerciantes hacia un ecosistema digital B2B con precios personalizados, inventario en tiempo real y gestión ágil de pedidos recurrentes.</p>
            <div className="company-actions">
              <Link href="/catalogo" className="btn btn-primary btn-rounded">Explorar catálogo actual</Link>
              <Link href="/distribuidores#cuenta-comercial" className="btn btn-outline-light btn-rounded">Abrir cuenta comercial</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
