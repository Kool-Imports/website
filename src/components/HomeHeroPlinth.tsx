'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface ShowcaseItem {
  id: string;
  tabLabel: string;
  eyebrow: string;
  headline: string;
  modelMeta: string;
  image: string;
  imageAlt: string;
  href: string;
}

const SHOWCASE_ITEMS: ShowcaseItem[] = [
  {
    id: 'monitores',
    tabLabel: 'Monitores',
    eyebrow: 'MONITORES FLOOP',
    headline: 'Una nueva perspectiva.',
    modelMeta: 'FLOOP Q27-180P · Monitores',
    image: '/images/products/monitor-floop.jpg',
    imageAlt: 'Monitor FLOOP 27 pulgadas QHD IPS 180Hz para gaming y productividad',
    href: '/catalogo?categoria=monitores',
  },
  {
    id: 'mesas',
    tabLabel: 'Mesas',
    eyebrow: 'MESAS MOTORIZADAS',
    headline: 'Espacios que se adaptan.',
    modelMeta: 'Sit-Stand Pro 140 · Mobiliario',
    image: '/images/products/desk-motorized.jpg',
    imageAlt: 'Escritorio motorizado de altura ajustable con estructura de acero',
    href: '/catalogo?categoria=mobiliario',
  },
  {
    id: 'sillas',
    tabLabel: 'Sillas',
    eyebrow: 'SILLAS EJECUTIVAS',
    headline: 'Comodidad que se nota.',
    modelMeta: 'ErgoMesh S4 · Mobiliario',
    image: '/images/products/chair-ergonomic.jpg',
    imageAlt: 'Silla ergonómica ejecutiva en malla técnica con soporte lumbar',
    href: '/catalogo?categoria=mobiliario',
  },
];

export function HomeHeroPlinth() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pausedByUser, setPausedByUser] = useState(false);

  useEffect(() => {
    if (pausedByUser) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reduced.matches) return;

    const timer = setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
    }, 5200);

    return () => clearInterval(timer);
  }, [pausedByUser]);

  const active = SHOWCASE_ITEMS[activeIndex] || SHOWCASE_ITEMS[0];

  const handleNext = () => {
    setPausedByUser(true);
    setActiveIndex((prev) => (prev + 1) % SHOWCASE_ITEMS.length);
  };

  return (
    <div
      className="hero-card-col"
      data-load-fade=""
      style={{ ['--load-delay' as string]: '220ms' }}
    >
      <div className="hero-showcase-card">
        <div className="hero-showcase-top">
          <span className="hero-showcase-eyebrow">{active.eyebrow}</span>
          <span className="hero-showcase-pill">Nuestro portafolio</span>
        </div>

        <Link href={active.href} className="hero-showcase-stage" aria-label={`Explorar ${active.tabLabel}`}>
          {SHOWCASE_ITEMS.map((item, idx) => (
            <img
              key={item.id}
              src={item.image}
              alt={item.imageAlt}
              width={720}
              height={480}
              fetchPriority={idx === 0 ? 'high' : 'low'}
              loading={idx === 0 ? undefined : 'lazy'}
              decoding="async"
              className={`hero-showcase-img ${idx === activeIndex ? 'is-active' : ''}`}
            />
          ))}
        </Link>

        <div className="hero-showcase-info">
          <div>
            <h2 className="hero-showcase-headline">{active.headline}</h2>
            <p className="hero-showcase-meta">{active.modelMeta}</p>
          </div>
          <button
            type="button"
            className="hero-showcase-next"
            onClick={handleNext}
            aria-label="Ver siguiente línea destacada"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M6 3.5 10.5 8 6 12.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <div
          className="hero-showcase-tabs"
          role="tablist"
          aria-label="Líneas destacadas en vitrina"
        >
          {SHOWCASE_ITEMS.map((item, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className="hero-showcase-tab"
                onClick={() => {
                  setPausedByUser(true);
                  setActiveIndex(idx);
                }}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
