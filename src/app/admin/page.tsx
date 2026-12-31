import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth';
import { readProducts, readQuotes } from '@/lib/storage';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

const STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  nueva: { label: 'Nueva', cls: 'admin-pill--new' },
  'en-proceso': { label: 'En proceso', cls: 'admin-pill--warn' },
  respondida: { label: 'Respondida', cls: 'admin-pill--ok' },
  cerrada: { label: 'Cerrada', cls: 'admin-pill--muted' },
};

const INQUIRY_LABELS: Record<string, string> = {
  'cotizacion-consolidada': 'Cotización consolidada',
  'registro-distribuidor': 'Registro distribuidor',
  'contacto-comercial': 'Contacto comercial',
};

export default async function AdminDashboardPage() {
  const session = await getAdminSession();
  if (!session) {
    redirect('/admin/login');
  }

  const [products, quotes] = await Promise.all([readProducts(), readQuotes()]);
  const featuredCount = products.filter((p) => p.isFeatured).length;
  const newQuotesCount = quotes.filter((q) => q.status === 'nueva').length;
  const inProgressCount = quotes.filter((q) => q.status === 'en-proceso').length;
  const recentQuotes = quotes.slice(0, 6);
  const featuredProducts = products.filter((p) => p.isFeatured).slice(0, 5);

  return (
    <AdminShell
      userEmail={session.email}
      newQuotesCount={newQuotesCount}
      productsCount={products.length}
    >
      <div className="admin-page-head">
        <div>
          <h1>Resumen operativo</h1>
          <p>Control centralizado del catálogo publicado y solicitudes comerciales B2B.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <Link href="/admin/productos?nuevo=1" className="admin-btn admin-btn-primary">
            + Registrar producto
          </Link>
          <Link href="/admin/imagenes" className="admin-btn admin-btn-secondary">
            Editar imágenes del inicio
          </Link>
          <Link href="/admin/cotizaciones" className="admin-btn admin-btn-secondary">
            Ver cotizaciones
          </Link>
        </div>
      </div>

      <section className="admin-stats-grid" aria-label="Indicadores principales">
        <div className="admin-stat-card">
          <span className="admin-stat-label">Productos activos</span>
          <strong className="admin-stat-value">{products.length}</strong>
          <span className="admin-stat-sub">Publicados en el catálogo</span>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-label">En página principal</span>
          <strong className="admin-stat-value">{featuredCount}</strong>
          <span className="admin-stat-sub">Marcados como destacados</span>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-label">Cotizaciones nuevas</span>
          <strong className="admin-stat-value" style={{ color: newQuotesCount > 0 ? 'var(--accent)' : undefined }}>
            {newQuotesCount}
          </strong>
          <span className="admin-stat-sub">Pendientes por revisar</span>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-label">Total solicitudes</span>
          <strong className="admin-stat-value">{quotes.length}</strong>
          <span className="admin-stat-sub">{inProgressCount} en seguimiento activo</span>
        </div>
      </section>

      <div className="admin-two-col">
        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Últimas cotizaciones recibidas</h2>
            <Link href="/admin/cotizaciones" className="admin-btn admin-btn-secondary admin-btn-sm">
              Abrir bandeja
            </Link>
          </div>

          {recentQuotes.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>
              Aún no se han recibido cotizaciones desde el sitio público. Cuando un cliente envíe una
              solicitud en el cotizador o formulario de contacto, aparecerá aquí automáticamente.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {recentQuotes.map((q) => {
                const st = STATUS_LABELS[q.status] || STATUS_LABELS.nueva;
                return (
                  <Link
                    key={q.leadId}
                    href={`/admin/cotizaciones?id=${encodeURIComponent(q.leadId)}`}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem 0.9rem',
                      borderRadius: '10px',
                      border: '1px solid #eef2f9',
                      textDecoration: 'none',
                      color: 'inherit',
                    }}
                  >
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ display: 'block', fontSize: '0.92rem' }}>
                        {q.prospect.contactName} · {q.prospect.businessName}
                      </strong>
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                        {q.leadId} · {INQUIRY_LABELS[q.inquiryType] || q.inquiryType} · {q.prospect.city}
                      </span>
                    </div>
                    <span className={`admin-pill ${st.cls}`}>{st.label}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="admin-card">
          <div className="admin-card-head">
            <h2>Destacados en página principal</h2>
            <Link href="/admin/productos" className="admin-btn admin-btn-secondary admin-btn-sm">
              Gestionar todos
            </Link>
          </div>

          {featuredProducts.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: '0.92rem' }}>
              No hay productos marcados como destacados. Activa &ldquo;En inicio&rdquo; en cualquier
              producto para mostrarlo en la página principal.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {featuredProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    padding: '0.6rem 0.75rem',
                    borderRadius: '10px',
                    border: '1px solid #eef2f9',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', minWidth: 0 }}>
                    <img src={p.image} alt={p.name} className="admin-thumb" />
                    <div style={{ minWidth: 0 }}>
                      <strong
                        style={{
                          display: 'block',
                          fontSize: '0.9rem',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {p.name}
                      </strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                        {p.brandName} · {p.sku}
                      </span>
                    </div>
                  </div>
                  <span className="admin-pill admin-pill--ok">{p.availability}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
