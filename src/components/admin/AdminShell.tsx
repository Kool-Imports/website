'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { KoolLogo } from '@/components/KoolBrand';

interface AdminShellProps {
  userEmail: string;
  newQuotesCount: number;
  productsCount: number;
  children: React.ReactNode;
}

export function AdminShell({
  userEmail,
  newQuotesCount,
  productsCount,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      router.push('/admin/login');
      router.refresh();
    }
  };

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar" aria-label="Navegación del portal interno">
        <Link href="/admin" className="admin-sidebar-brand">
          <KoolLogo variant="white" />
          <span>Portal interno B2B</span>
        </Link>

        <nav className="admin-nav">
          <Link
            href="/admin"
            className={`admin-nav-link ${pathname === '/admin' ? 'is-active' : ''}`}
          >
            <span>Resumen</span>
          </Link>

          <Link
            href="/admin/productos"
            className={`admin-nav-link ${pathname?.startsWith('/admin/productos') ? 'is-active' : ''}`}
          >
            <span>Productos</span>
            <span className="admin-nav-badge">{productsCount}</span>
          </Link>

          <Link
            href="/admin/imagenes"
            className={`admin-nav-link ${pathname === '/admin/imagenes' ? 'is-active' : ''}`}
            aria-current={pathname === '/admin/imagenes' ? 'page' : undefined}
          >
            <span>Imágenes del inicio</span>
          </Link>

          <Link
            href="/admin/cotizaciones"
            className={`admin-nav-link ${pathname?.startsWith('/admin/cotizaciones') ? 'is-active' : ''}`}
          >
            <span>Cotizaciones</span>
            {newQuotesCount > 0 ? (
              <span className="admin-nav-badge">{newQuotesCount}</span>
            ) : null}
          </Link>
        </nav>

        <div className="admin-sidebar-footer">
          <span className="admin-user-email" title={userEmail}>
            {userEmail}
          </span>
          <Link href="/" target="_blank" className="admin-btn admin-btn-ghost">
            Ver sitio público ↗
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="admin-btn admin-btn-ghost"
          >
            {loggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      </aside>

      <main className="admin-main">{children}</main>
    </div>
  );
}
