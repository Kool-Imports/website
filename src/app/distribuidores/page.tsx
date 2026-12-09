import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/config/site';
import { CommercialLeadForm } from '@/components/CommercialLeadForm';

export const metadata: Metadata = {
  title: 'Programa para Distribuidores y Comerciantes Mayoristas en Colombia',
  description:
    'Abastece tu tienda física, comercio electrónico o distribución regional con importación directa desde Cartagena. Regístrate como cliente comercial en KOOL IMPORTS.',
};

const WHOLESALE_ADVANTAGES = [
  {
    title: 'Sin complejidad aduanera',
    text: 'Nosotros asumimos la búsqueda en ferias, negociación en fábrica, flete marítimo y nacionalización. Tú compras en Colombia con atención directa.',
  },
  {
    title: 'Condiciones según volumen',
    text: 'Las cantidades mínimas y escalas de precio se ajustan según la referencia, el mix del pedido y tu perfil comercial.',
  },
  {
    title: 'Diferenciación en vitrina',
    text: 'Accede a monitores, chasises, mobiliario motorizado y gadgets seleccionados por su margen comercial y capacidad de destacar frente a la oferta común.',
  },
  {
    title: 'Abastecimiento recurrente',
    text: 'Construimos relaciones de largo plazo con tiendas consolidadas y emprendedores digitales que necesitan un importador real que responda.',
  },
];

export default function DistribuidoresPage() {
  return (
    <>
      <section className="section-band field-white" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
        <div className="wrap grid-12" style={{ alignItems: 'end', rowGap: '1.5rem' }}>
          <div className="col-half-left">
            <h1 className="display-title">Distribuye con KOOL IMPORTS</h1>
          </div>
          <div className="col-half-right">
            <p className="lead muted">
              Abastecemos tanto a mayoristas regionales como a tiendas especializadas, ensambladores
              y vendedores de comercio electrónico en toda Colombia.
            </p>
          </div>
        </div>

        <div className="wrap" style={{ marginTop: '3rem' }}>
          <div className="pillars-grid">
            {WHOLESALE_ADVANTAGES.map((adv, idx) => (
              <article
                key={adv.title}
                className={`pillar-panel pillar-panel--${(idx % 4) + 1}`}
                data-reveal=""
              >
                <h2 className="item-title">{adv.title}</h2>
                <p
                  className="caption"
                  style={{
                    color:
                      idx === 0
                        ? 'var(--muted-on-dark)'
                        : idx === 3
                        ? 'var(--accent-ink)'
                        : 'var(--muted)',
                  }}
                >
                  {adv.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section-band field-surface" aria-labelledby="profiles-and-form-heading">
        <div className="wrap grid-12" style={{ rowGap: '2.5rem', alignItems: 'start' }}>
          <div className="col-5">
            <h2 id="profiles-and-form-heading" className="section-head">
              ¿A quién abastecemos?
            </h2>
            <p className="muted" style={{ marginTop: '1rem' }}>
              Si compras productos con fines comerciales y buscas un importador directo que renueve
              constantemente su portafolio, encajas en nuestro canal mayorista:
            </p>

            <ul
              style={{
                listStyle: 'none',
                margin: '1.5rem 0 0',
                padding: 0,
                display: 'grid',
                gap: '0.5rem',
              }}
            >
              {SITE_CONFIG.businessProfiles.map((profile) => (
                <li
                  key={profile}
                  style={{
                    backgroundColor: 'var(--bg)',
                    padding: '0.75rem 1rem',
                    fontWeight: 600,
                    fontSize: 'var(--step-small)',
                  }}
                >
                  {profile}
                </li>
              ))}
            </ul>
          </div>

          <div className="col-7">
            <CommercialLeadForm
              inquiryType="registro-distribuidor"
              heading="Solicitud de cuenta comercial"
              intro="Déjanos los datos clave de tu negocio para asignarte asesor mayorista y compartirte disponibilidad actual y condiciones por volumen."
              submitLabel="Solicitar registro comercial"
            />
          </div>
        </div>
      </section>
    </>
  );
}
