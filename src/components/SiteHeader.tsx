'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuote } from '@/context/QuoteContext';

const NAV_LINKS = [
  { href: '/catalogo', label: 'Nuestras líneas' },
  { href: '/nosotros', label: 'Quiénes somos' },
  { href: '/marcas', label: 'Marcas' },
  { href: '/distribuidores', label: 'Distribuidores' },
] as const;

const MOBILE_EXTRA_LINKS = [
  { href: '/nuevas-importaciones', label: 'Nuevas importaciones' },
  { href: '/contacto', label: 'Contacto' },
] as const;

export function KoolLogoMark() {
  return (
    <span className="kool-mark" aria-hidden="true">
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none">
        <rect width="36" height="36" rx="9" fill="#0047FF" />
        <rect x="8" y="8" width="9" height="20" rx="2.5" fill="#FFFFFF" />
        <path
          d="M20.5 8h7.5l-6.5 9.5L28.5 28h-7.8l-5.2-8.2V17.4L20.5 8Z"
          fill="#CFE0FF"
        />
      </svg>
    </span>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { totalReferences, openDrawer } = useQuote();
  const [isScrolled, setIsScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (typeof HTMLElement !== 'undefined' && !Object.hasOwn(HTMLElement.prototype, 'popover')) {
      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js';
      script.async = true;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    const header = headerRef.current;
    const inner = innerRef.current;
    const menu = menuRef.current;
    if (!header || !inner || !menu) return;

    let lastWidth = inner.clientWidth;

    const syncLayout = (forceMeasure = false) => {
      const currentWidth = inner.clientWidth;
      const isCurrentlyWide = header.classList.contains('is-wide');

      if (!forceMeasure && !isCurrentlyWide && currentWidth <= lastWidth) {
        lastWidth = currentWidth;
        return;
      }
      lastWidth = currentWidth;

      header.classList.add('is-measuring', 'is-wide');
      menu.removeAttribute('popover');

      const fitsInline = inner.scrollWidth <= inner.clientWidth;

      if (fitsInline) {
        header.classList.add('is-wide');
        menu.removeAttribute('popover');
      } else {
        header.classList.remove('is-wide');
        menu.setAttribute('popover', 'auto');
      }

      requestAnimationFrame(() => {
        header.classList.remove('is-measuring');
      });
    };

    syncLayout(true);

    const ro = new ResizeObserver(() => syncLayout(false));
    ro.observe(inner);

    return () => ro.disconnect();
  }, []);

  const handleLinkClick = () => {
    const menu = menuRef.current;
    if (menu && menu.hasAttribute('popover') && menu.matches(':popover-open')) {
      menu.hidePopover();
    }
  };

  return (
    <>
      <div className="site-topbar">
        <div className="wrap site-topbar-inner">
          <span>Importación directa · Cartagena, Colombia</span>
          <span>Atención para distribuidores y comercios</span>
        </div>
      </div>

      <header
        ref={headerRef}
        className="site-header"
        data-scrolled={isScrolled ? 'true' : undefined}
      >
        <div ref={innerRef} className="header-inner">
          <Link href="/" className="site-wordmark" aria-label="KOOL IMPORTS — Ir al inicio">
            <KoolLogoMark />
            <span className="site-wordmark-stack">
              <strong>KOOL</strong>
              <span>IMPORTS</span>
            </span>
          </Link>

          <nav className="site-nav" aria-label="Principal">
            <button
              className="menu-button"
              type="button"
              popoverTarget="site-primary-menu"
              popoverTargetAction="toggle"
              aria-controls="site-primary-menu"
              aria-label="Abrir menú de navegación"
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M4 7h16M4 12h16M4 17h16"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <ul
              ref={menuRef}
              id="site-primary-menu"
              className="site-menu"
              popover="auto"
            >
              <li className="site-menu-mobile-head">
                <Link
                  href="/"
                  className="site-menu-wordmark"
                  aria-label="KOOL IMPORTS — Ir al inicio"
                  onClick={handleLinkClick}
                >
                  <KoolLogoMark />
                  <span className="site-wordmark-stack site-wordmark-stack--dark">
                    <strong>KOOL</strong>
                    <span>IMPORTS</span>
                  </span>
                </Link>
                <button
                  type="button"
                  className="menu-close-button"
                  popoverTarget="site-primary-menu"
                  popoverTargetAction="hide"
                  aria-label="Cerrar menú de navegación"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M6 6l12 12M18 6 6 18"
                      stroke="currentColor"
                      strokeWidth="2.1"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              </li>

              {NAV_LINKS.map((item) => {
                const isCurrent =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={handleLinkClick}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}

              {MOBILE_EXTRA_LINKS.map((item) => {
                const isCurrent =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href} className="site-menu-mobile-only">
                    <Link
                      href={item.href}
                      aria-current={isCurrent ? 'page' : undefined}
                      onClick={handleLinkClick}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}

              <li className="site-menu-mobile-foot">
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%', borderRadius: '10px' }}
                  onClick={() => {
                    handleLinkClick();
                    openDrawer();
                  }}
                >
                  Solicitar cotización
                  {totalReferences > 0 && (
                    <span className="quote-count-pill">{totalReferences}</span>
                  )}
                </button>
                <span className="site-menu-mobile-note">
                  Importación directa B2B · Cartagena, Colombia
                </span>
              </li>
            </ul>
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-primary btn-small header-cta-btn"
              onClick={openDrawer}
              aria-haspopup="dialog"
            >
              <span className="cta-label-full">Solicitar cotización</span>
              <span className="cta-label-short">Cotizar</span>
              {totalReferences > 0 && (
                <span className="quote-count-pill" aria-label={`${totalReferences} referencias en lista`}>
                  {totalReferences}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
