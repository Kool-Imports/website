'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { KoolLogoMark } from '@/components/SiteHeader';

export function AdminLoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error || 'No se pudo iniciar sesión.');
        setLoading(false);
        return;
      }
      router.push('/admin');
      router.refresh();
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-brand">
          <KoolLogoMark />
          <div>
            <strong>KOOL IMPORTS</strong>
            <span>Portal Interno de Administración</span>
          </div>
        </div>

        <h1>Iniciar sesión</h1>
        <p className="admin-login-sub">
          Accede para gestionar el catálogo de productos y atender las cotizaciones mayoristas.
        </p>

        {error && (
          <div className="admin-alert admin-alert--error" style={{ marginBottom: '1rem' }}>
            {error}
          </div>
        )}

        <form method="post" action="/api/admin/login" onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="admin-field">
            <label htmlFor="admin-email">Correo electrónico</label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="username"
              placeholder="nombre@empresa.com"
              className="admin-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="admin-field">
            <label htmlFor="admin-password">Contraseña</label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              placeholder="••••••••••••"
              className="admin-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="admin-btn admin-btn-primary"
            style={{ width: '100%', padding: '0.78rem 1rem', marginTop: '0.35rem' }}
          >
            {loading ? 'Ingresando…' : 'Ingresar al portal'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
          <Link href="/" style={{ fontSize: '0.86rem', color: 'var(--muted)', textDecoration: 'none' }}>
            ← Volver al sitio público
          </Link>
        </div>
      </div>
    </div>
  );
}
