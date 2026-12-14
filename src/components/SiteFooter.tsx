'use client';

import Link from 'next/link';
import { LEGAL_POLICIES, SITE_CONFIG } from '@/config/site';
import { useQuote } from '@/context/QuoteContext';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';
import { KoolLogo } from '@/components/KoolBrand';

export function SiteFooter() {
  const { openDrawer } = useQuote();
  const publishedPolicies = LEGAL_POLICIES.flatMap(({ label, href }) => href ? [{ label, href }] : []);

  return (
    <>
      <footer className="site-footer">
        <div className="wrap">
          <div className="footer-light-grid">
            <div className="footer-brand-col">
              <Link href="/" className="site-wordmark" aria-label="KOOL IMPORTS — Ir al inicio">
                <KoolLogo alt="" />
              </Link>
              <p className="footer-light-desc">
                Tecnología · Gaming · Espacios
                <br />
                Importación directa y distribución mayorista.
              </p>
            </div>

            <div className="footer-light-col">
              <h3 className="footer-light-title">Explora</h3>
              <ul className="footer-light-links">
                <li>
                  <Link href="/catalogo">Nuestras líneas</Link>
                </li>
                <li>
                  <Link href="/marcas">Marcas en portafolio</Link>
                </li>
                <li>
                  <Link href="/distribuidores">Canal distribuidor</Link>
                </li>
                <li>
                  <Link href="/nuevas-importaciones">Nuevas importaciones</Link>
                </li>
              </ul>
            </div>

            <div className="footer-light-col">
              <h3 className="footer-light-title">Contacto comercial</h3>
              <ul className="footer-light-links">
                <li>
                  <a href={`mailto:${SITE_CONFIG.contact.salesEmail}`}>
                    {SITE_CONFIG.contact.salesEmail}
                  </a>
                </li>
                <li><Link href="/contacto">Hablar con un asesor</Link></li>
                <li className="footer-light-static">Cartagena, Bolívar · Colombia</li>
                <li style={{ marginTop: '0.35rem' }}>
                  <button
                    type="button"
                    className="footer-light-action"
                    onClick={openDrawer}
                  >
                    Solicitar cotización
                  </button>
                </li>
              </ul>
            </div>
            {publishedPolicies.length > 0 && (
              <div className="footer-light-col footer-legal">
                <h3 className="footer-light-title">Políticas</h3>
                <ul className="footer-light-links">
                  {publishedPolicies.map(({ label, href }) => <li key={label}><a href={href}>{label}</a></li>)}
                </ul>
              </div>
            )}
          </div>

          <div className="footer-light-bottom">
            <p className="footer-light-copy">
              © {new Date().getFullYear()} {SITE_CONFIG.name}
            </p>

            <div className="footer-light-meta">
              <span>Viajamos. Descubrimos. Seleccionamos. Traemos.</span>
              <details className="footer-light-credits">
                <summary>Créditos de imágenes</summary>
                <p>
                  Fotografía portuaria de Cartagena:{' '}
                  <a
                    href="https://commons.wikimedia.org/wiki/File:Shipping_cranes_of_Cartagena_a.jpg"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    “Shipping cranes of Cartagena”
                  </a>{' '}
                  por Øyvind Holmstad (CC BY-SA 4.0) vía Wikimedia Commons.
                </p>
                <p><a href="https://commons.wikimedia.org/wiki/File:Container_ship_loading_port,_as_seen_from_La_Popa,_Cartagena,_Colombia_(24981320915).jpg">Puerto de Cartagena desde La Popa</a> por Joe Ross (CC BY-SA 2.0).</p>
                <p><a href="https://commons.wikimedia.org/wiki/File:Loading_palletized_cargo_inside_a_shipping_container.jpg">Carga paletizada</a> por Goterrestrial (CC BY 4.0).</p>
              </details>
            </div>
          </div>
        </div>
      </footer>

      {SITE_CONFIG.contact.whatsappE164 && (
        <a
          href={buildGeneralAdvisorWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="floating-wa-btn"
          aria-label="Conversar con un asesor mayorista por WhatsApp"
          title="Hablar con un asesor por WhatsApp"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path
              d="M20.52 3.48A11.82 11.82 0 0 0 12.06 0C5.5 0 .16 5.33.16 11.9c0 2.1.55 4.14 1.59 5.95L0 24l6.33-1.66a11.86 11.86 0 0 0 5.73 1.46h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.44-8.42Zm-8.46 18.3h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.75.98 1-3.66-.24-.38a9.84 9.84 0 0 1-1.51-5.24c0-5.44 4.43-9.87 9.88-9.87 2.64 0 5.12 1.03 6.98 2.9a9.82 9.82 0 0 1 2.9 6.99c0 5.44-4.43 9.87-9.85 9.87Zm5.42-7.4c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.21 5.09 4.5.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z"
              fill="currentColor"
            />
          </svg>
        </a>
      )}
    </>
  );
}
