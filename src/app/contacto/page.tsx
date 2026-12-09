import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/config/site';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';
import { CommercialLeadForm } from '@/components/CommercialLeadForm';

export const metadata: Metadata = {
  title: 'Contacto Mayorista y Atención Comercial',
  description:
    'Comunícate con un asesor mayorista de KOOL IMPORTS en Cartagena. Solicita catálogo comercial, disponibilidad de mercancía y cotizaciones por volumen para toda Colombia.',
};

export default function ContactoPage() {
  return (
    <section className="section-band field-white" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
      <div className="wrap">
        <div className="grid-12" style={{ alignItems: 'end', rowGap: '1.5rem', marginBottom: '3rem' }}>
          <div className="col-half-left">
            <h1 className="display-title">Habla con un asesor</h1>
          </div>
          <div className="col-half-right">
            <p className="lead muted">
              Atención directa para comercios, distribuidores y compradores mayoristas en Colombia.
              Consulta disponibilidad, solicita catálogo o agenda visita al showroom en Cartagena.
            </p>
          </div>
        </div>

        <div className="grid-12" style={{ rowGap: '2.5rem', alignItems: 'start' }}>
          <div className="col-5" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {SITE_CONFIG.contact.whatsappE164 && (
              <div style={{ backgroundColor: 'var(--field-ink)', color: 'var(--ink-on-dark)', padding: '2rem' }}>
                <h2 className="item-title">Canal mayorista WhatsApp</h2>
                <p className="caption muted" style={{ marginTop: '0.5rem' }}>
                  Solicita cotizaciones por volumen, consulta SKUs y pide el listado vigente.
                </p>
                <a
                  href={buildGeneralAdvisorWhatsAppUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ marginTop: '1.25rem', width: '100%' }}
                >
                  Iniciar conversación mayorista
                </a>
              </div>
            )}

            <div style={{ backgroundColor: 'var(--surface)', padding: '1.75rem', display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <h2 className="item-title">Base operativa y correos</h2>
              <p className="caption">
                <strong>Sede:</strong> {SITE_CONFIG.hq.city}, {SITE_CONFIG.hq.department} — {SITE_CONFIG.hq.country}
              </p>
              <p className="caption">
                <strong>Cobertura:</strong> {SITE_CONFIG.hq.coverage}
              </p>
              <p className="caption">
                <strong>Correo comercial:</strong> {SITE_CONFIG.contact.salesEmail}
              </p>
              <p className="caption">
                <strong>Distribuidores:</strong> {SITE_CONFIG.contact.distributorEmail}
              </p>
              <p className="caption muted">
                {SITE_CONFIG.hq.showroomStatus}.
              </p>
            </div>
          </div>

          <div className="col-7">
            <CommercialLeadForm
              inquiryType="contacto-comercial"
              heading="Envíanos tu consulta comercial"
              intro="Indícanos tu ciudad y qué líneas deseas abastecer para conectarte con el asesor mayorista correspondiente."
              submitLabel="Enviar consulta comercial"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
