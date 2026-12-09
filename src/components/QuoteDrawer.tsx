'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { SITE_CONFIG } from '@/config/site';
import { useQuote } from '@/context/QuoteContext';
import { buildConsolidatedQuoteWhatsAppUrl } from '@/lib/whatsapp';

export function QuoteDrawer() {
  const pathname = usePathname();
  const {
    items,
    totalReferences,
    totalUnits,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeProduct,
    clearQuote,
  } = useQuote();

  const dialogRef = useRef<HTMLDialogElement>(null);

  const [contactName, setContactName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [businessType, setBusinessType] = useState<string>(SITE_CONFIG.businessProfiles[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedLeadId, setSubmittedLeadId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sincronización con el elemento nativo <dialog> usando showModal() y atributo closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.setAttribute('closedby', 'any');

    if (isDrawerOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isDrawerOpen && dialog.open) {
      dialog.close();
    }
  }, [isDrawerOpen]);

  // Manejo de evento nativo `close` y fallback obligatorio para `closedby="any"` (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleNativeClose = () => {
      dialog.returnValue = '';
      closeDrawer();
    };

    dialog.addEventListener('close', handleNativeClose);

    // Fallback para navegadores sin soporte de `closedBy` en HTMLDialogElement
    let cleanupFallback: (() => void) | undefined;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect();
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        );
      };

      const onPointerDown = (e: PointerEvent) => {
        if (e.target !== dialog) {
          pressedOutside = false;
          return;
        }
        pressedOutside = isOutside(e);
      };

      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && e.target === dialog && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };

      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleNativeClose);
      cleanupFallback?.();
    };
  }, [closeDrawer]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMsg(null);
    setSubmittedLeadId(null);
    setSubmitting(true);

    const payload = {
      contactName,
      businessName,
      city,
      whatsapp,
      email,
      businessType,
      notes,
      sourcePage: pathname,
      inquiryType: 'cotizacion-consolidada' as const,
      items: items.map((i) => ({
        sku: i.sku,
        name: i.name,
        quantity: i.quantity,
      })),
    };

    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok: boolean; leadId?: string; error?: string };

      if (!response.ok || !result.ok || !result.leadId) {
        setErrorMsg(result.error || 'Revisa los campos obligatorios para enviar la cotización.');
        return;
      }
      setSubmittedLeadId(result.leadId);
    } catch {
      setErrorMsg('No pudimos registrar la cotización. Intenta nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickWhatsAppUrl = buildConsolidatedQuoteWhatsAppUrl(items, {
    contactName,
    businessName,
    city,
    businessType,
    notes,
  });

  return (
    <dialog
      ref={dialogRef}
      id="quote-drawer-dialog"
      className="quote-dialog"
      aria-labelledby="quote-dialog-title"
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '1rem',
          padding: '1.35rem 1.5rem',
          backgroundColor: 'var(--field-ink)',
          color: 'var(--ink-on-dark)',
        }}
      >
        <div>
          <h2 id="quote-dialog-title" className="item-title">
            Solicitud mayorista
          </h2>
          <p className="caption muted" style={{ color: 'var(--muted-on-dark)' }}>
            {totalReferences > 0
              ? `${totalReferences} ${totalReferences === 1 ? 'referencia' : 'referencias'} · ${totalUnits} uds estimadas`
              : 'Consulta directa de precios por volumen y disponibilidad'}
          </p>
        </div>

        <button
          type="button"
          className="btn btn-paper btn-small"
          onClick={() => dialogRef.current?.close()}
          aria-label="Cerrar panel de cotización"
        >
          Cerrar
        </button>
      </div>

      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.75rem',
        }}
      >
        {/* Lista de referencias seleccionadas */}
        <section aria-labelledby="selected-refs-heading">
          <div
            style={{
              display: 'flex',
              alignItems: 'baseline',
              justifyContent: 'space-between',
              marginBottom: '0.85rem',
            }}
          >
            <h3 id="selected-refs-heading" className="caption" style={{ fontWeight: 700 }}>
              Referencias en tu lista ({totalReferences})
            </h3>
            {items.length > 0 && (
              <button
                type="button"
                onClick={clearQuote}
                style={{
                  background: 'transparent',
                  border: 0,
                  padding: '0.25rem 0.5rem',
                  color: 'var(--muted)',
                  fontSize: 'var(--step-small)',
                  textDecoration: 'underline',
                  cursor: 'pointer',
                }}
              >
                Vaciar lista
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div style={{ backgroundColor: 'var(--surface)', padding: '1.15rem' }}>
              <p className="caption">
                Aún no has agregado productos específicos. Puedes enviar tu solicitud indicando qué líneas
                buscas comercializar o explorar el catálogo para sumar SKUs puntuales.
              </p>
            </div>
          ) : (
            <ul
              style={{
                listStyle: 'none',
                margin: 0,
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              {items.map((item) => (
                <li
                  key={item.productId}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '56px 1fr auto',
                    gap: '0.85rem',
                    alignItems: 'center',
                    padding: '0.75rem',
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  <div
                    style={{
                      width: '56px',
                      height: '56px',
                      backgroundColor: 'var(--field-ice)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '6px',
                    }}
                  >
                    <img
                      src={item.image}
                      alt=""
                      width={44}
                      height={44}
                      loading="lazy"
                      style={{ objectFit: 'contain' }}
                    />
                  </div>

                  <div>
                    <div style={{ fontWeight: 600, fontSize: 'var(--step-small)', lineHeight: 1.25 }}>
                      {item.name}
                    </div>
                    <div className="caption muted tabular">
                      {item.brandName} · SKU {item.sku}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <button
                      type="button"
                      className="btn btn-paper btn-small"
                      style={{ minWidth: '36px', minHeight: '36px', padding: '0.25rem' }}
                      onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                      aria-label={`Disminuir cantidad de ${item.name}`}
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={9999}
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.productId, Number(e.target.value) || 1)}
                      aria-label={`Cantidad aproximada de ${item.name}`}
                      className="tabular"
                      style={{
                        width: '54px',
                        height: '36px',
                        textAlign: 'center',
                        border: '1px solid #cbd5e1',
                        backgroundColor: 'var(--bg)',
                        fontFamily: 'var(--font-sans)',
                        fontSize: 'var(--step-small)',
                        fontWeight: 600,
                      }}
                    />
                    <button
                      type="button"
                      className="btn btn-paper btn-small"
                      style={{ minWidth: '36px', minHeight: '36px', padding: '0.25rem' }}
                      onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                      aria-label={`Aumentar cantidad de ${item.name}`}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      onClick={() => removeProduct(item.productId)}
                      aria-label={`Quitar ${item.name} de la cotización`}
                      style={{
                        background: 'transparent',
                        border: 0,
                        padding: '0.35rem',
                        cursor: 'pointer',
                        color: 'var(--muted)',
                        fontWeight: 700,
                      }}
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Formulario comercial rápido y sin fricción */}
        <form method="post" action="/api/leads" onSubmit={handleSubmit} className="field-surface" style={{ padding: '1.25rem', backgroundColor: 'var(--surface)' }}>
          <h3 className="item-title" style={{ marginBottom: '0.35rem' }}>
            Datos de tu negocio
          </h3>
          <p className="caption muted" style={{ marginBottom: '1.15rem' }}>
            Sin registros extensos. Recibe disponibilidad real y precios según volumen desde Cartagena.
          </p>

          {submittedLeadId && (
            <div role="status"
              style={{
                padding: '0.9rem 1rem',
                marginBottom: '1rem',
                backgroundColor: 'var(--status-ok-bg)',
                color: 'var(--status-ok-ink)',
                fontSize: 'var(--step-small)',
                fontWeight: 600,
              }}
            >
              Solicitud registrada con código {submittedLeadId}.
            </div>
          )}

          {errorMsg && (
            <div role="alert"
              style={{
                padding: '0.9rem 1rem',
                marginBottom: '1rem',
                backgroundColor: 'var(--status-error-bg)',
                color: 'var(--status-error)',
                fontSize: 'var(--step-small)',
                fontWeight: 600,
              }}
            >
              <span role="img" aria-label="Error">
                !
              </span>{' '}
              {errorMsg}
            </div>
          )}

          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="qd-name">Nombre de contacto *</label>
              <input
                id="qd-name"
                name="contactName"
                type="text"
                required
                autoComplete="name"
                className="form-control"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                data-error="qd-name-error"
              />
              <div id="qd-name-error" className="field-error-msg">
                <span role="img" aria-label="Error">!</span> Ingresa tu nombre completo.
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="qd-business">Nombre del negocio</label>
              <input
                id="qd-business"
                name="businessName"
                type="text"
                autoComplete="organization"
                placeholder="Tienda, empresa o marca comercial"
                className="form-control"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="qd-city">Ciudad de destino *</label>
              <input
                id="qd-city"
                name="city"
                type="text"
                required
                autoComplete="address-level2"
                placeholder="Ej. Bogotá, Medellín, Cali, Cartagena"
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                data-error="qd-city-error"
              />
              <div id="qd-city-error" className="field-error-msg">
                <span role="img" aria-label="Error">!</span> Indica la ciudad para calcular despacho nacional.
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="qd-whatsapp">Número de WhatsApp *</label>
              <span id="qd-wa-hint" className="field-hint">
                Ej. 300 123 4567
              </span>
              <input
                id="qd-whatsapp"
                name="whatsapp"
                type="tel"
                required
                autoComplete="tel"
                aria-describedby="qd-wa-hint"
                className="form-control tabular"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                data-error="qd-wa-error"
              />
              <div id="qd-wa-error" className="field-error-msg">
                <span role="img" aria-label="Error">!</span> Ingresa un número de WhatsApp de contacto.
              </div>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="qd-email">Correo electrónico comercial *</label>
              <span id="qd-email-hint" className="field-hint">
                Formato: compras@tunegocio.com
              </span>
              <input
                id="qd-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                aria-describedby="qd-email-hint"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-error="qd-email-error"
              />
              <div id="qd-email-error" className="field-error-msg">
                <span role="img" aria-label="Error">!</span> Ingresa un correo válido como compras@tunegocio.com.
              </div>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="qd-profile">Tipo de negocio</label>
              <select
                id="qd-profile"
                name="businessType"
                className="form-control"
                value={businessType}
                onChange={(e) => setBusinessType(e.target.value)}
              >
                {SITE_CONFIG.businessProfiles.map((profile) => (
                  <option key={profile} value={profile}>
                    {profile}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field form-field--full">
              <label htmlFor="qd-notes">Productos adicionales o volúmenes de interés</label>
              <textarea
                id="qd-notes"
                name="notes"
                className="form-control"
                placeholder="Indica categorías, referencias o cantidades aproximadas si aún no las sumaste arriba."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
              marginTop: '1.25rem',
            }}
          >
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Registrando solicitud…' : 'Enviar cotización'}
            </button>

            {SITE_CONFIG.contact.whatsappE164 && (
              <a
                href={quickWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ink"
              >
                Consultar directo por WhatsApp mayorista
              </a>
            )}
          </div>
        </form>
      </div>
    </dialog>
  );
}
