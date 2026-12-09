'use client';

import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/config/site';
import { buildGeneralAdvisorWhatsAppUrl } from '@/lib/whatsapp';

interface CommercialLeadFormProps {
  inquiryType: 'registro-distribuidor' | 'contacto-comercial';
  heading: string;
  intro: string;
  submitLabel: string;
}

export function CommercialLeadForm({
  inquiryType,
  heading,
  intro,
  submitLabel,
}: CommercialLeadFormProps) {
  const pathname = usePathname();
  const [contactName, setContactName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState<string>(SITE_CONFIG.businessProfiles[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [leadId, setLeadId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setLeadId(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contactName,
          businessName,
          city,
          whatsapp,
          email,
          businessType,
          notes,
          sourcePage: pathname,
          inquiryType,
          items: [],
        }),
      });
      const data = (await res.json()) as { ok: boolean; leadId?: string; error?: string };
      if (!res.ok || !data.ok || !data.leadId) {
        setErrorMsg(data.error || 'Verifica los campos obligatorios e intenta nuevamente.');
        return;
      }
      setLeadId(data.leadId);
    } catch {
      setErrorMsg('No pudimos registrar tu solicitud. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      method="post"
      action="/api/leads"
      aria-labelledby={`${inquiryType}-heading`}
      onSubmit={handleSubmit}
      className="field-surface"
      style={{ backgroundColor: 'var(--surface)', padding: 'clamp(1.5rem, 3vw, 2.5rem)' }}
    >
      <h2 id={`${inquiryType}-heading`} className="section-head" style={{ fontSize: 'clamp(1.75rem, 2.5vw, 2.6rem)' }}>
        {heading}
      </h2>
      <p className="muted" style={{ marginTop: '0.65rem', marginBottom: '1.5rem' }}>
        {intro}
      </p>

      {leadId && (
        <div role="status"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            backgroundColor: 'var(--status-ok-bg)',
            color: 'var(--status-ok-ink)',
            fontWeight: 600,
          }}
        >
          Solicitud registrada con código {leadId}. Un asesor mayorista de KOOL IMPORTS se pondrá en contacto contigo.
        </div>
      )}

      {errorMsg && (
        <div role="alert"
          style={{
            padding: '1rem 1.25rem',
            marginBottom: '1.25rem',
            backgroundColor: 'var(--status-error-bg)',
            color: 'var(--status-error)',
            fontWeight: 600,
          }}
        >
          <span role="img" aria-label="Error">!</span> {errorMsg}
        </div>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor={`${inquiryType}-name`}>Nombre completo *</label>
          <input
            id={`${inquiryType}-name`}
            name="contactName"
            type="text"
            required
            autoComplete="name"
            className="form-control"
            value={contactName}
            onChange={(e) => setContactName(e.target.value)}
            data-error={`${inquiryType}-name-err`}
          />
          <div id={`${inquiryType}-name-err`} className="field-error-msg">
            <span role="img" aria-label="Error">!</span> Ingresa tu nombre de contacto.
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={`${inquiryType}-biz`}>Nombre del negocio o tienda</label>
          <input
            id={`${inquiryType}-biz`}
            name="businessName"
            type="text"
            autoComplete="organization"
            className="form-control"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
          />
        </div>

        <div className="form-field">
          <label htmlFor={`${inquiryType}-city`}>Ciudad *</label>
          <input
            id={`${inquiryType}-city`}
            name="city"
            type="text"
            required
            autoComplete="address-level2"
            placeholder="Ej. Medellín, Bogotá, Cali, Barranquilla"
            className="form-control"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            data-error={`${inquiryType}-city-err`}
          />
          <div id={`${inquiryType}-city-err`} className="field-error-msg">
            <span role="img" aria-label="Error">!</span> Indica tu ciudad en Colombia.
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={`${inquiryType}-wa`}>WhatsApp comercial *</label>
          <span id={`${inquiryType}-wa-hint`} className="field-hint">
            Número activo para atención mayorista
          </span>
          <input
            id={`${inquiryType}-wa`}
            name="whatsapp"
            type="tel"
            required
            autoComplete="tel"
            aria-describedby={`${inquiryType}-wa-hint`}
            className="form-control tabular"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            data-error={`${inquiryType}-wa-err`}
          />
          <div id={`${inquiryType}-wa-err`} className="field-error-msg">
            <span role="img" aria-label="Error">!</span> Ingresa un número de WhatsApp válido.
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={`${inquiryType}-email`}>Correo electrónico *</label>
          <span id={`${inquiryType}-email-hint`} className="field-hint">
            Formato: compras@tunegocio.com
          </span>
          <input
            id={`${inquiryType}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            aria-describedby={`${inquiryType}-email-hint`}
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-error={`${inquiryType}-email-err`}
          />
          <div id={`${inquiryType}-email-err`} className="field-error-msg">
            <span role="img" aria-label="Error">!</span> Escribe un correo válido como compras@tunegocio.com.
          </div>
        </div>

        <div className="form-field">
          <label htmlFor={`${inquiryType}-profile`}>Tipo de negocio</label>
          <select
            id={`${inquiryType}-profile`}
            name="businessType"
            className="form-control"
            value={businessType}
            onChange={(e) => setBusinessType(e.target.value)}
          >
            {SITE_CONFIG.businessProfiles.map((prof) => (
              <option key={prof} value={prof}>
                {prof}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field form-field--full">
          <label htmlFor={`${inquiryType}-notes`}>Categorías de interés y volumen estimado</label>
          <textarea
            id={`${inquiryType}-notes`}
            name="notes"
            className="form-control"
            placeholder="Cuéntanos qué líneas comercializas (monitores, componentes, mobiliario, gadgets) y tu frecuencia de compra."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <div style={{ marginTop: '1.5rem', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Enviando solicitud…' : submitLabel}
        </button>
        {SITE_CONFIG.contact.whatsappE164 && (
          <a
            href={buildGeneralAdvisorWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-ink"
          >
            Escribir por WhatsApp ahora
          </a>
        )}
      </div>
    </form>
  );
}
