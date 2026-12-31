import { SITE_CONFIG } from '@/config/site';
import Link from 'next/link';
import { getCatalogBrands } from '@/data/portfolio';
import { getPublishedCategories } from '@/data/categories';
import { readHomeGalleries, readProducts } from '@/lib/storage';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';
import { HomeHeroPlinth } from '@/components/HomeHeroPlinth';
import { KoolLogoMark } from '@/components/KoolBrand';
import { CatalogExplorerClient } from '@/components/CatalogExplorerClient';
import { PortfolioBrands } from '@/components/PortfolioBrands';
import { toPublicProduct } from '@/lib/public-product';

export const dynamic = 'force-dynamic';

const IMPORT_ARGUMENTS = [
  {
    title: 'Relación directa con fabricantes',
    text: 'Visitamos ferias globales y fabricantes para detectar productos con margen antes de que saturen el mercado local.',
  },
  {
    title: 'Selección de portafolio por expertos',
    text: 'Validamos especificaciones técnicas, empaque comercial y relación producto-precio pensando en tu rentabilidad de reventa.',
  },
  {
    title: 'Traemos a Colombia',
    text: 'Despachamos pedidos mayoristas de productos y marcas que no hay en el país, que mejoran las utilidades actuales de los comerciantes y ofrecen funcionalidades y diseños que revolucionan el mercado colombiano.',
  },
];

const MERCHANT_PROFILES = [
  'Tiendas de tecnología y gaming',
  'Ensambladores e integradores',
  'Mayoristas regionales',
  'Tiendas de mobiliario y oficina',
  'Tiendas de celulares y accesorios',
  'Vendedores de e-commerce y redes',
] as const;

export default async function HomePage() {
  const categories = getPublishedCategories();
  const [storedProducts, galleries] = await Promise.all([readProducts(), readHomeGalleries()]);
  const products = storedProducts.map(toPublicProduct);

  return (
    <>
      {/* 1. HERO EDITORIAL CON TARJETA DE PORTAFOLIO */}
      <section className="hero-v2">
        <div className="wrap hero-v2-grid">
          <div className="hero-v2-copy">
            <span className="hero-v2-eyebrow" data-load-fade="">
              Tecnología · Gaming · Espacios
            </span>

            <h1 className="hero-v2-title">
              <span className="line-mask">
                <span data-load-line="" style={{ ['--line-idx' as string]: 0 }}>
                  Importadores
                </span>
              </span>
              <span className="line-mask">
                <span data-load-line="" style={{ ['--line-idx' as string]: 1 }}>
                  <span className="text-accent">directos</span>
                </span>
              </span>
            </h1>

            <p
              className="hero-v2-sublead"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '160ms' }}
            >
              Marcas exclusivas de Kool Imports
              <br />
              Vende algo diferente. Gana más.
            </p>

            <p
              className="hero-v2-body"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '220ms' }}
            >
              Importamos marcas reconocidas a nivel internacional, fabricamos productos exclusivos de calidad y ofrecemos un amplio portafolio para que los comerciantes siempre tengan algo nuevo que vender.
            </p>

            <div
              className="hero-v2-actions"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '280ms' }}
            >
              <Link href="#catalogo" className="btn btn-primary btn-rounded">
                Explorar catálogo mayorista
              </Link>
              <Link href="/distribuidores" className="btn btn-outline-light btn-rounded">
                Quiero ser distribuidor
              </Link>
            </div>

            <div
              className="hero-v2-stamp"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '340ms' }}
            >
              <KoolLogoMark />
              <div>
                <strong>Viajamos. Descubrimos. Seleccionamos. Traemos.</strong>
                <span>Desde Cartagena para toda Colombia.</span>
              </div>
            </div>
          </div>

          <HomeHeroPlinth galleries={galleries} />
        </div>
      </section>

      {/* 2. FRANJA HORIZONTAL DE 4 ATRIBUTOS */}
      <div className="trust-strip" aria-label="Pilares operativos de KOOL IMPORTS">
        <div className="wrap trust-strip-inner">
          <span>Importación directa</span>
          <span className="trust-dot" aria-hidden="true" />
          <span>Portafolio seleccionado</span>
          <span className="trust-dot" aria-hidden="true" />
          <span>Atención mayorista</span>
          <span className="trust-dot" aria-hidden="true" />
          <span>Despacho nacional</span>
        </div>
      </div>

      <section id="catalogo" className="v2-section v2-section--tinted" aria-labelledby="lines-heading">
        <div className="wrap">
          <div className="v2-split-head">
            <h2 id="lines-heading" className="v2-h2">Nuestras líneas</h2>
            <p className="v2-head-note">Elige una línea para explorar referencias y consultar precios por volumen.</p>
          </div>
          <CatalogExplorerClient products={products} categories={categories} brands={getCatalogBrands(products)}
            initialCategory={categories[0]?.slug} showLines />
        </div>
      </section>

      <PortfolioBrands products={products} galleries={galleries} />

      <section className="v2-section v2-section--tinted" aria-labelledby="why-kool-heading">
        <div className="wrap v2-origin-grid">
          <figure className="v2-origin-photo home-port-photo">
            <img src="/assets/hong-kong-port.jpg" alt="Terminales marítimas de contenedores Kwai Tsing, Hong Kong"
              width={2048} height={1536} loading="lazy" decoding="async" />
            <figcaption className="v2-origin-overlay">
              <span>Buscamos en origen</span>
              <strong>Hong Kong</strong>
              <a href="https://commons.wikimedia.org/wiki/File:Kwai_Tsing_Container_Terminals.jpg">Baycrest · CC BY-SA 2.5</a>
            </figcaption>
          </figure>
          <div className="v2-origin-copy">
            <h2 id="why-kool-heading" className="v2-h2">Que tu vitrina<br />dé de qué hablar.</h2>
            <p className="v2-origin-lead">
              Buscamos en origen productos con diseño y funciones que llaman la atención. Los importamos directamente y te ayudamos a elegir qué vale la pena traer a tu tienda.
            </p>
            <ul className="v2-origin-checks">
              {IMPORT_ARGUMENTS.map((item) => (
                <li key={item.title}>
                  <span className="v2-check-icon" aria-hidden="true">✓</span>
                  <div><h3>{item.title}</h3><p>{item.text}</p></div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 6. SEDE, SHOWROOM EN CARTAGENA Y RESPALDO OPERATIVO */}
      <section className="v2-section v2-section--tinted" aria-labelledby="showroom-heading">
        <div className="wrap">
          <div className="v2-showroom-grid">
            <div className="v2-showroom-copy" data-reveal="">
              <span className="v2-eyebrow">Sede y respaldo B2B</span>
              <h2 id="showroom-heading" className="v2-h2">
                Base operativa y logística en Cartagena
              </h2>
              <p className="v2-origin-lead">
                Operamos desde Cartagena con espacio de exhibición comercial para que distribuidores
                y compradores revisen nuestras líneas en persona, o mediante demostración por
                videollamada desde cualquier ciudad del país.
              </p>

              <div className="v2-profiles-wrap" aria-label="Perfiles comerciales que abastecemos">
                {MERCHANT_PROFILES.map((profile) => (
                  <span key={profile} className="v2-profile-pill">
                    {profile}
                  </span>
                ))}
              </div>

              <div className="v2-showroom-actions">
                <Link href="/contacto" className="btn btn-primary btn-rounded">
                  Agendar atención comercial
                </Link>
                <Link href="/nosotros" className="btn btn-outline-light btn-rounded">
                  Conocer la empresa
                </Link>
              </div>
            </div>

            <div className="v2-showroom-photo" data-shutter="">
              <img
                src="/assets/container-ship-loading-port-as-seen-from.jpg"
                alt="Panorámica del puerto de carga en Cartagena vista desde La Popa"
                width={1920}
                height={1272}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="v2-metrics-row" aria-label="Indicadores operativos del portafolio">
            <div className="v2-metric-card" data-reveal="">
              <strong className="tabular">+100</strong>
              <span>Referencias</span>
            </div>
            <div className="v2-metric-card" data-reveal="" style={{ ['--reveal-delay' as string]: '60ms' }}>
              <strong className="tabular">9</strong>
              <span>Marcas curadas</span>
            </div>
            <div className="v2-metric-card" data-reveal="" style={{ ['--reveal-delay' as string]: '120ms' }}>
              <strong className="tabular">18</strong>
              <span>Líneas comerciales</span>
            </div>
            <div className="v2-metric-card" data-reveal="" style={{ ['--reveal-delay' as string]: '180ms' }}>
              <strong className="tabular">100%</strong>
              <span>Cobertura de despacho mayorista nacional desde Cartagena</span>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CIERRE COMERCIAL — Tarjeta gris azulada suave */}
      <section className="v2-cta-wrap" aria-labelledby="closing-cta-heading">
        <div className="wrap">
          <div className="v2-cta-card" data-reveal="">
            <div className="v2-cta-left">
              <span className="v2-eyebrow">Hagamos negocios</span>
              <h2 id="closing-cta-heading" className="v2-h2">
                Tu próxima oportunidad empieza con <span className="text-accent">Kool.</span>
              </h2>
              <p className="v2-cta-desc">
                Si tienes una tienda, distribuyes tecnología o desarrollas proyectos, conversemos
                sobre el portafolio para tu negocio.
              </p>
              <div className="v2-cta-actions">
                <Link href="/distribuidores" className="btn btn-primary btn-rounded">
                  Quiero ser distribuidor
                </Link>
                {SITE_CONFIG.contact.whatsappE164 && (
                  <a
                    href={buildGeneralAdvisorWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-light btn-rounded"
                  >
                    Cotizar un lote
                  </a>
                )}
              </div>
            </div>

            <div className="v2-cta-right">
              <KoolLogoMark />
              <h3>
                Un portafolio.
                <br />
                Más posibilidades.
              </h3>
              <p>
                Consulta cantidades mínimas, lotes mixtos y opciones de despacho según la
                referencia.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
