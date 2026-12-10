import { SITE_CONFIG } from '@/config/site';
import Link from 'next/link';
import { getPublishedBrands } from '@/data/brands';
import { getPublishedCategories } from '@/data/categories';
import { readProducts } from '@/lib/storage';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';
import { HomeHeroPlinth } from '@/components/HomeHeroPlinth';
import { KoolLogoMark } from '@/components/KoolBrand';
import { ProductSpecimenCard } from '@/components/ProductSpecimenCard';

export const dynamic = 'force-dynamic';

function CheckBlueIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.25 8.5 6.5 11.75 12.75 4.75"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const PRIMARY_LINES = [
  {
    eyebrow: 'IMAGEN Y RENDIMIENTO',
    title: 'Monitores',
    description: 'Paneles para gaming, productividad y proyectos corporativos.',
    image: '/images/products/monitor-floop.jpg',
    imageAlt: 'Monitor FLOOP 27 pulgadas QHD IPS de alta frecuencia',
    href: '/catalogo?categoria=monitores',
  },
  {
    eyebrow: 'DISEÑO Y COMODIDAD',
    title: 'Mobiliario',
    description: 'Mesas, sillas y espacios que se adaptan.',
    image: '/images/products/chair-ergonomic.jpg',
    imageAlt: 'Silla ergonómica ejecutiva en malla técnica para oficina y setup',
    href: '/catalogo?categoria=mobiliario',
  },
  {
    eyebrow: 'ARMA TU PRÓXIMO SETUP',
    title: 'Componentes PC',
    description: 'Chasises, energía y refrigeración.',
    image: '/images/products/chassis-pc.jpg',
    imageAlt: 'Chasis ATX panorámico de vidrio templado para ensambladores',
    href: '/catalogo?categoria=componentes-computadores',
  },
] as const;

const SECONDARY_LINES = [
  {
    title: 'Periféricos',
    subtitle: 'Los detalles del setup.',
    href: '/catalogo?categoria=perifericos-accesorios',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="2.5" y="6.5" width="19" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.7" />
        <path d="M6.5 10.5h.01M10 10.5h.01M13.5 10.5h.01M17 10.5h.01M8 14h8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Gadgets',
    subtitle: 'Tecnología para descubrir.',
    href: '/catalogo?categoria=gadgets-tecnologia',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="5" y="4" width="14" height="16" rx="3" stroke="currentColor" strokeWidth="1.7" />
        <path d="M9 9h6M9 13h4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Equipos ensamblados',
    subtitle: 'Configuraciones bajo pedido.',
    href: '/catalogo?categoria=computadores-ensamblados',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="16" height="12" rx="2" stroke="currentColor" strokeWidth="1.7" />
        <path d="M8 20h8M12 16v4" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    title: 'Nuevas líneas',
    subtitle: 'El portafolio sigue creciendo.',
    href: '/nuevas-importaciones',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      </svg>
    ),
  },
] as const;

const BRAND_CATEGORIES: Record<string, string> = {
  floop: 'Monitores',
  esgaming: 'Componentes PC',
  aula: 'Periféricos',
  divoom: 'Gadgets',
  nomad: 'Accesorios',
  aibimy: 'Audio y tecnología',
};

const OPERATION_STEPS = [
  {
    step: '01',
    title: 'Viajamos',
    description:
      'Visitamos ferias globales y fabricantes para detectar productos con margen antes de que saturen el mercado local.',
    type: 'image' as const,
    src: '/assets/aerial-photograph-of-a-cargo-ship.jpg',
    alt: 'Buque portacontenedores en ruta internacional hacia Colombia',
  },
  {
    step: '02',
    title: 'Seleccionamos',
    description:
      'Validamos especificaciones técnicas, empaque comercial y relación producto-precio pensando en tu rentabilidad de reventa.',
    type: 'image' as const,
    src: '/assets/circuit-board.jpg',
    alt: 'Evaluación técnica de electrónica y componentes en origen',
  },
  {
    step: '03',
    title: 'Importamos',
    description:
      'Asumimos logística marítima, aduana y nacionalización para que abastezcas tu negocio sin trámites internacionales.',
    type: 'video' as const,
    src: '/assets/angela-oulu-20210724.webm',
    poster: '/assets/angela-oulu-20210724-poster.jpg',
    alt: 'Operación marítima de contenedores hacia puerto en Colombia',
  },
  {
    step: '04',
    title: 'Traemos a Colombia',
    description:
      'Recibimos en nuestra base logística en Cartagena y despachamos pedidos mayoristas a ciudades principales e intermedias.',
    type: 'image' as const,
    src: '/assets/loading-palletized-cargo-inside-a-shipping-container.jpg',
    alt: 'Consolidación de carga paletizada lista para despacho nacional',
  },
] as const;

const MERCHANT_PROFILES = [
  'Tiendas de tecnología y gaming',
  'Ensambladores e integradores',
  'Mayoristas regionales',
  'Tiendas de mobiliario y oficina',
  'Vendedores de e-commerce y redes',
] as const;

export default async function HomePage() {
  const brands = getPublishedBrands();
  const categories = getPublishedCategories();
  const allProducts = await readProducts();
  const featuredProducts = allProducts.filter((p) => p.isFeatured);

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
                  Del mundo
                </span>
              </span>
              <span className="line-mask">
                <span data-load-line="" style={{ ['--line-idx' as string]: 1 }}>
                  a tu <span className="text-accent">inventario.</span>
                </span>
              </span>
            </h1>

            <p
              className="hero-v2-sublead"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '160ms' }}
            >
              Tecnología que se destaca.
              <br />
              Un aliado que acerca las oportunidades.
            </p>

            <p
              className="hero-v2-body"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '220ms' }}
            >
              Importamos tecnología, componentes, mobiliario y gadgets para abastecer a comerciantes
              y distribuidores en toda Colombia.
            </p>

            <div
              className="hero-v2-actions"
              data-load-fade=""
              style={{ ['--load-delay' as string]: '280ms' }}
            >
              <Link href="/catalogo" className="btn btn-primary btn-rounded">
                Explorar catálogo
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

          <HomeHeroPlinth />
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

      {/* 3. NUESTRAS LÍNEAS — 3 tarjetas principales + 4 compactas */}
      <section className="v2-section" aria-labelledby="lines-heading">
        <div className="wrap">
          <div className="v2-split-head">
            <div>
              <span className="v2-eyebrow">Nuestras líneas</span>
              <h2 id="lines-heading" className="v2-h2" data-reveal="">
                Siete frentes.
                <br />
                Un solo importador.
              </h2>
            </div>
            <p className="v2-head-note" data-reveal="">
              Del setup a los espacios de trabajo. Encuentra nuevas oportunidades para tu negocio en
              un solo portafolio.
            </p>
          </div>

          <div className="v2-primary-lines">
            {PRIMARY_LINES.map((line, idx) => (
              <Link
                key={line.title}
                href={line.href}
                className="v2-line-card"
                data-reveal=""
                style={{ ['--reveal-delay' as string]: `${idx * 65}ms` }}
              >
                <div className="v2-line-card-top">
                  <span className="v2-card-eyebrow">{line.eyebrow}</span>
                  <h3>{line.title}</h3>
                  <p>{line.description}</p>
                </div>

                <div className="v2-line-card-media">
                  <img
                    src={line.image}
                    alt={line.imageAlt}
                    width={520}
                    height={360}
                    loading="lazy"
                    decoding="async"
                  />
                </div>

                <span className="v2-card-link">Explorar la línea</span>
              </Link>
            ))}
          </div>

          <div className="v2-secondary-lines">
            {SECONDARY_LINES.map((item) => (
              <Link key={item.title} href={item.href} className="v2-mini-line">
                <span className="v2-mini-icon">{item.icon}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3B. PRODUCTOS DESTACADOS — Administrados desde el portal interno */}
      {featuredProducts.length > 0 && (
        <section className="v2-section v2-section--tinted" aria-labelledby="featured-products-heading">
          <div className="wrap">
            <div className="v2-split-head">
              <div>
                <span className="v2-eyebrow">Portafolio destacado</span>
                <h2 id="featured-products-heading" className="v2-h2" data-reveal="">
                  Referencias listas
                  <br />
                  para <span className="text-accent">cotizar hoy.</span>
                </h2>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '0.85rem' }}>
                <p className="v2-head-note" data-reveal="">
                  Selección activa de nuestro inventario mayorista. Agrégalas directamente a tu
                  cotización consolidada o revisa la ficha técnica completa.
                </p>
                <Link href="/catalogo" className="v2-underlined-link">
                  Ver todo el catálogo ({allProducts.length})
                </Link>
              </div>
            </div>

            <div className="product-mosaic">
              {featuredProducts.map((product, idx) => (
                <ProductSpecimenCard key={product.id} product={product} tileIndex={idx} compact />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. POR QUÉ KOOL IMPORTS — Bloque 50/50 Cartagena */}
      <section className="v2-section v2-section--tinted" aria-labelledby="why-kool-heading">
        <div className="wrap v2-origin-grid">
          <div className="v2-origin-photo" data-shutter="">
            <img
              src="/assets/shipping-cranes-of-cartagena-a.jpg"
              alt="Grúas del puerto marítimo de contenedores en Cartagena, Colombia"
              width={1200}
              height={1440}
              loading="lazy"
              decoding="async"
            />
            <div className="v2-origin-overlay">
              <span>Nuestro punto de partida</span>
              <strong>Cartagena, Colombia.</strong>
            </div>
          </div>

          <div className="v2-origin-copy">
            <span className="v2-eyebrow">Por qué KOOL IMPORTS</span>
            <h2 id="why-kool-heading" className="v2-h2" data-reveal="">
              De puerto.
              <br />A tu negocio.
            </h2>
            <p className="v2-origin-lead" data-reveal="">
              Somos el aliado que conecta tu comercio con nuevas líneas de tecnología, gaming y
              mobiliario.
            </p>

            <ul className="v2-origin-checks">
              <li data-reveal="">
                <span className="v2-check-icon">
                  <CheckBlueIcon />
                </span>
                <div>
                  <h3>Buscamos en origen</h3>
                  <p>
                    Seleccionamos referencias pensando en diseño, funcionalidad y oportunidad
                    comercial.
                  </p>
                </div>
              </li>
              <li data-reveal="" style={{ ['--reveal-delay' as string]: '70ms' }}>
                <span className="v2-check-icon">
                  <CheckBlueIcon />
                </span>
                <div>
                  <h3>Importamos directamente</h3>
                  <p>
                    Concentramos la operación de importación para que tu negocio encuentre su
                    inventario en Colombia.
                  </p>
                </div>
              </li>
              <li data-reveal="" style={{ ['--reveal-delay' as string]: '140ms' }}>
                <span className="v2-check-icon">
                  <CheckBlueIcon />
                </span>
                <div>
                  <h3>Te acompañamos a elegir</h3>
                  <p>
                    Consulta referencias, disponibilidad y condiciones con atención comercial
                    directa.
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* 5. RUTA DE OPERACIÓN — Cómo importamos (4 pasos con foto y video) */}
      <section className="v2-section" aria-labelledby="operation-steps-heading">
        <div className="wrap">
          <div className="v2-split-head">
            <div>
              <span className="v2-eyebrow">Nuestra operación</span>
              <h2 id="operation-steps-heading" className="v2-h2" data-reveal="">
                De la fábrica global
                <br />a tu inventario en Colombia.
              </h2>
            </div>
            <p className="v2-head-note" data-reveal="">
              Resolvemos la búsqueda en origen, la negociación directa, la nacionalización en
              Cartagena y el despacho mayorista nacional.
            </p>
          </div>

          <div className="v2-steps-grid">
            {OPERATION_STEPS.map((item, idx) => (
              <article
                key={item.step}
                className="v2-step-card"
                data-reveal=""
                style={{ ['--reveal-delay' as string]: `${idx * 65}ms` }}
              >
                <div className="v2-step-media" data-shutter="">
                  {item.type === 'video' ? (
                    <video
                      data-ambient-video=""
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      poster={item.poster}
                      width={854}
                      height={480}
                      aria-hidden="true"
                    >
                      <source src={item.src} type="video/webm" />
                    </video>
                  ) : (
                    <img
                      src={item.src}
                      alt={item.alt}
                      width={960}
                      height={640}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  <span className="v2-step-badge">{item.step}</span>
                </div>
                <div className="v2-step-body">
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              </article>
            ))}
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
                Showroom comercial en Cartagena.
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
                src="/assets/colombia-cartagena-castillogrande-lighthouse-and-bocagrande.jpg"
                alt="Bahía y horizonte urbano de Cartagena de Indias, sede operativa de KOOL IMPORTS"
                width={1920}
                height={1080}
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>

          <div className="v2-metrics-row" aria-label="Indicadores operativos del portafolio">
            <div className="v2-metric-card" data-reveal="">
              <strong className="tabular">{allProducts.length}</strong>
              <span>Referencias base activas listas para cotización mayorista</span>
            </div>
            <div className="v2-metric-card" data-reveal="" style={{ ['--reveal-delay' as string]: '60ms' }}>
              <strong className="tabular">{brands.length}</strong>
              <span>Marcas curadas por diseño, respaldo y rotación comercial</span>
            </div>
            <div className="v2-metric-card" data-reveal="" style={{ ['--reveal-delay' as string]: '120ms' }}>
              <strong className="tabular">{categories.length}</strong>
              <span>Líneas comerciales activas y en expansión constante</span>
            </div>
            <div className="v2-metric-card" data-reveal="" style={{ ['--reveal-delay' as string]: '180ms' }}>
              <strong className="tabular">100%</strong>
              <span>Cobertura de despacho mayorista nacional desde Cartagena</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. MARCAS — Franja tipográfica limpia en 1 fila */}
      <section className="v2-section" aria-labelledby="brands-heading">
        <div className="wrap">
          <div className="v2-brands-head">
            <h2 id="brands-heading" className="v2-h2" data-reveal="">
              Líneas que <span className="text-accent">diferencian.</span>
            </h2>
            <Link href="/marcas" className="v2-underlined-link">
              Conocer las marcas
            </Link>
          </div>

          <div className="v2-brands-strip">
            {brands.map((brand) => (
              <Link key={brand.id} href={`/marcas/${brand.slug}`} className="v2-brand-item">
                <strong>{brand.name}</strong>
                <span>{BRAND_CATEGORIES[brand.slug] || 'Portafolio B2B'}</span>
              </Link>
            ))}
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
