'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { QuoteStatus, StoredQuote } from '@/types/catalog';

interface AdminQuotesClientProps {
  initialQuotes: StoredQuote[];
  initialSelectedId?: string;
}

const STATUS_META: Record<QuoteStatus, { label: string; pillClass: string }> = {
  nueva: { label: 'Nueva', pillClass: 'admin-pill--new' },
  'en-proceso': { label: 'En proceso', pillClass: 'admin-pill--warn' },
  respondida: { label: 'Respondida', pillClass: 'admin-pill--ok' },
  cerrada: { label: 'Cerrada', pillClass: 'admin-pill--muted' },
};

const INQUIRY_LABELS: Record<StoredQuote['inquiryType'], string> = {
  'cotizacion-consolidada': 'Cotización consolidada',
  'registro-distribuidor': 'Registro distribuidor',
  'contacto-comercial': 'Contacto comercial',
};

function formatDate(iso: string) {
  try {
    return new Date(iso).toLocaleString('es-CO', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

function buildReplyWhatsAppUrl(quote: StoredQuote): string {
  const digits = quote.prospect.whatsapp.replace(/\D/g, '');
  const phone = digits.length === 10 ? `57${digits}` : digits;
  const itemsText =
    quote.items.length > 0
      ? ` sobre las referencias ${quote.items.map((i) => `${i.name} (${i.quantity} uds)`).join(', ')}`
      : '';
  const msg = `Hola ${quote.prospect.contactName}, te escribimos de KOOL IMPORTS en respuesta a tu solicitud ${quote.leadId}${itemsText}. ¿En qué te podemos ayudar para avanzar con tu pedido mayorista?`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

export function AdminQuotesClient({
  initialQuotes,
  initialSelectedId = '',
}: AdminQuotesClientProps) {
  const router = useRouter();
  const [quotes, setQuotes] = useState<StoredQuote[]>(initialQuotes);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || initialQuotes[0]?.leadId || ''
  );

  const selectedQuote = useMemo(
    () => quotes.find((q) => q.leadId === selectedId) || null,
    [quotes, selectedId]
  );

  const [internalNotesDraft, setInternalNotesDraft] = useState<string>(
    selectedQuote?.internalNotes || ''
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return quotes.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (typeFilter && item.inquiryType !== typeFilter) return false;
      if (!q) return true;
      const itemsText = item.items.map((i) => `${i.sku} ${i.name}`).join(' ').toLowerCase();
      return (
        item.leadId.toLowerCase().includes(q) ||
        item.prospect.contactName.toLowerCase().includes(q) ||
        item.prospect.businessName.toLowerCase().includes(q) ||
        item.prospect.city.toLowerCase().includes(q) ||
        item.prospect.email.toLowerCase().includes(q) ||
        itemsText.includes(q)
      );
    });
  }, [quotes, statusFilter, typeFilter, search]);

  const handleSelect = (quote: StoredQuote) => {
    setSelectedId(quote.leadId);
    setInternalNotesDraft(quote.internalNotes || '');
    setFeedback(null);
  };

  const handleUpdateQuote = async (
    leadId: string,
    patch: { status?: QuoteStatus; internalNotes?: string }
  ) => {
    setSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/quotes/${encodeURIComponent(leadId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { ok: boolean; quote?: StoredQuote; error?: string };
      if (!res.ok || !data.ok || !data.quote) {
        setFeedback({ type: 'error', text: data.error || 'No se pudo actualizar la cotización.' });
      } else {
        setQuotes((prev) => prev.map((q) => (q.leadId === leadId ? data.quote! : q)));
        setFeedback({ type: 'ok', text: 'Cotización actualizada.' });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error de red al guardar cambios.' });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (leadId: string) => {
    const confirmed = window.confirm(`¿Eliminar la solicitud ${leadId} del historial?`);
    if (!confirmed) return;

    const res = await fetch(`/api/admin/quotes/${encodeURIComponent(leadId)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      const remaining = quotes.filter((q) => q.leadId !== leadId);
      setQuotes(remaining);
      const next = remaining[0] || null;
      setSelectedId(next?.leadId || '');
      setInternalNotesDraft(next?.internalNotes || '');
      setFeedback({ type: 'ok', text: `Solicitud ${leadId} eliminada.` });
      router.refresh();
    } else {
      setFeedback({ type: 'error', text: 'No se pudo eliminar la solicitud.' });
    }
  };

  return (
    <>
      <div className="admin-page-head">
        <div>
          <h1>Bandeja de cotizaciones</h1>
          <p>
            Todas las solicitudes enviadas desde el cotizador consolidado, registro de
            distribuidores y formulario de contacto.
          </p>
        </div>
      </div>

      {feedback && (
        <div
          className={`admin-alert ${
            feedback.type === 'ok' ? 'admin-alert--ok' : 'admin-alert--error'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="admin-card">
        <div className="admin-toolbar">
          <input
            type="search"
            placeholder="Buscar por código, cliente, empresa, ciudad o SKU..."
            className="admin-input"
            style={{ maxWidth: '340px' }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="admin-select"
            style={{ maxWidth: '200px' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filtrar por estado"
          >
            <option value="">Todos los estados</option>
            <option value="nueva">Nueva</option>
            <option value="en-proceso">En proceso</option>
            <option value="respondida">Respondida</option>
            <option value="cerrada">Cerrada</option>
          </select>
          <select
            className="admin-select"
            style={{ maxWidth: '220px' }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            aria-label="Filtrar por tipo de solicitud"
          >
            <option value="">Todos los tipos</option>
            <option value="cotizacion-consolidada">Cotización consolidada</option>
            <option value="registro-distribuidor">Registro distribuidor</option>
            <option value="contacto-comercial">Contacto comercial</option>
          </select>
        </div>

        {quotes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--muted)' }}>
            <strong style={{ display: 'block', color: 'var(--ink)', marginBottom: '0.35rem' }}>
              Bandeja vacía por ahora
            </strong>
            Cada vez que un visitante envíe una cotización desde el sitio público, aparecerá aquí
            con el listado de productos y datos de contacto.
          </div>
        ) : (
          <div className="admin-quotes-split">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {filtered.length === 0 ? (
                <p style={{ color: 'var(--muted)', padding: '1rem 0' }}>
                  No hay cotizaciones que coincidan con el filtro.
                </p>
              ) : (
                filtered.map((q) => {
                  const meta = STATUS_META[q.status] || STATUS_META.nueva;
                  const totalUnits = q.items.reduce((sum, i) => sum + i.quantity, 0);
                  return (
                    <div
                      key={q.leadId}
                      role="button"
                      tabIndex={0}
                      onClick={() => handleSelect(q)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelect(q);
                        }
                      }}
                      className={`admin-quote-row ${
                        selectedQuote?.leadId === q.leadId ? 'is-selected' : ''
                      }`}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: '0.5rem',
                          marginBottom: '0.35rem',
                        }}
                      >
                        <strong style={{ fontSize: '0.94rem' }}>
                          {q.prospect.contactName} · {q.prospect.businessName}
                        </strong>
                        <span className={`admin-pill ${meta.pillClass}`}>{meta.label}</span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted)', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        <span>{q.leadId}</span>
                        <span>·</span>
                        <span>{INQUIRY_LABELS[q.inquiryType]}</span>
                        <span>·</span>
                        <span>{q.prospect.city}</span>
                        {q.items.length > 0 && (
                          <>
                            <span>·</span>
                            <strong>
                              {q.items.length} ref. ({totalUnits} uds)
                            </strong>
                          </>
                        )}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: '0.35rem' }}>
                        {formatDate(q.receivedAt)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {selectedQuote ? (
              <div
                className="admin-card"
                style={{ background: '#fafcff', position: 'sticky', top: '1.25rem' }}
              >
                <div className="admin-card-head">
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--muted)', fontWeight: 600 }}>
                      {selectedQuote.leadId} · {INQUIRY_LABELS[selectedQuote.inquiryType]}
                    </span>
                    <h2 style={{ marginTop: '0.15rem' }}>{selectedQuote.prospect.contactName}</h2>
                  </div>
                  <select
                    className="admin-select"
                    style={{ width: 'auto' }}
                    value={selectedQuote.status}
                    disabled={saving}
                    onChange={(e) =>
                      handleUpdateQuote(selectedQuote.leadId, {
                        status: e.target.value as QuoteStatus,
                      })
                    }
                    aria-label="Estado de la cotización"
                  >
                    <option value="nueva">Nueva</option>
                    <option value="en-proceso">En proceso</option>
                    <option value="respondida">Respondida</option>
                    <option value="cerrada">Cerrada</option>
                  </select>
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '0.75rem',
                    fontSize: '0.86rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.76rem' }}>
                      Empresa / Negocio
                    </span>
                    <strong>{selectedQuote.prospect.businessName}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.76rem' }}>
                      Ciudad
                    </span>
                    <strong>{selectedQuote.prospect.city}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.76rem' }}>
                      WhatsApp
                    </span>
                    <strong>{selectedQuote.prospect.whatsapp}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.76rem' }}>
                      Correo
                    </span>
                    <strong style={{ wordBreak: 'break-all' }}>{selectedQuote.prospect.email}</strong>
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.76rem' }}>
                      Perfil comercial
                    </span>
                    <strong>{selectedQuote.prospect.businessType}</strong>
                  </div>
                </div>

                {selectedQuote.items.length > 0 && (
                  <div style={{ marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '0.86rem', margin: '0 0 0.5rem' }}>
                      Productos cotizados ({selectedQuote.items.length})
                    </h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                      {selectedQuote.items.map((item, idx) => (
                        <div
                          key={`${item.sku}-${idx}`}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.55rem 0.75rem',
                            background: '#ffffff',
                            border: '1px solid #e1e8f4',
                            borderRadius: '8px',
                            fontSize: '0.84rem',
                          }}
                        >
                          <div>
                            <strong style={{ display: 'block' }}>{item.name}</strong>
                            <span style={{ fontSize: '0.76rem', color: 'var(--muted)' }}>
                              SKU: {item.sku}
                            </span>
                          </div>
                          <span className="admin-pill admin-pill--new">{item.quantity} uds</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedQuote.notes && (
                  <div
                    style={{
                      marginBottom: '1rem',
                      padding: '0.75rem',
                      background: '#ffffff',
                      border: '1px solid #e1e8f4',
                      borderRadius: '8px',
                      fontSize: '0.86rem',
                    }}
                  >
                    <span style={{ color: 'var(--muted)', display: 'block', fontSize: '0.76rem', marginBottom: '0.25rem' }}>
                      Mensaje del cliente
                    </span>
                    {selectedQuote.notes}
                  </div>
                )}

                <div className="admin-field" style={{ marginBottom: '1rem' }}>
                  <label htmlFor="internal-notes">Notas internas del asesor</label>
                  <textarea
                    id="internal-notes"
                    className="admin-textarea"
                    placeholder="Seguimiento, precios cotizados, transportadora, fecha de contacto..."
                    value={internalNotesDraft}
                    onChange={(e) => setInternalNotesDraft(e.target.value)}
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      handleUpdateQuote(selectedQuote.leadId, {
                        internalNotes: internalNotesDraft,
                      })
                    }
                    className="admin-btn admin-btn-primary admin-btn-sm"
                  >
                    {saving ? 'Guardando…' : 'Guardar notas'}
                  </button>

                  <a
                    href={buildReplyWhatsAppUrl(selectedQuote)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn admin-btn-secondary admin-btn-sm"
                  >
                    Responder por WhatsApp ↗
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDelete(selectedQuote.leadId)}
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    style={{ marginLeft: 'auto' }}
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ) : (
              <div className="admin-card" style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
                Selecciona una cotización de la lista para ver su detalle.
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
