'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';

const SHOWCASE_ITEMS = [
  {
    label: 'ESGAMING', title: 'Chasises ESGAMING', detail: 'Exclusivo de Kool Imports',
    href: '/catalogo?marca=esgaming',
    photos: [
      ['chassis-zero-max', 'ESGAMING Zero Max (F8)'],
      ['chassis-enkido', 'ESGAMING Enkido (N7)'],
      ['chassis-lumina', 'ESGAMING Lumina (BK03)'],
      ['chassis-edgeflow', 'ESGAMING Edgeflow (N8)'],
    ],
  },
  {
    label: 'Mesas', title: 'Mesas gaming y de oficina', detail: 'Mesa motorizada en negro y café',
    href: '/catalogo?categoria=mesas',
    photos: [['mesa-motorizada-negra', 'Mesa motorizada negra']],
  },
  {
    label: 'Sillas', title: 'Sillas gaming y de oficina', detail: 'VALK NV-9499 · Nova NV-2704',
    href: '/catalogo?categoria=sillas',
    photos: [['silla-valk-nv9499', 'Silla gaming VALK NV-9499'], ['silla-nova-nv2704', 'Silla de oficina Nova NV-2704 negra']],
  },
];

export function HomeHeroPlinth() {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const blockClick = useRef(false);
  const active = SHOWCASE_ITEMS[activeIndex];

  function move(offset: number) {
    setActiveIndex((index) => (index + offset + SHOWCASE_ITEMS.length) % SHOWCASE_ITEMS.length);
  }

  return (
    <div className="hero-card-col">
      <div className="hero-showcase-card">
        <Link href={active.href} className="hero-showcase-stage hero-showcase-gallery"
          aria-label={`Explorar ${active.label}`}
          onClick={(event) => {
            if (blockClick.current) event.preventDefault();
            blockClick.current = false;
          }}
          onTouchStart={(event) => {
            blockClick.current = false;
            touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
          }}
          onTouchEnd={(event) => {
            if (!touchStart.current) return;
            const end = event.changedTouches[0];
            const delta = end.clientX - touchStart.current.x;
            if (Math.abs(delta) > 45 && Math.abs(delta) > Math.abs(end.clientY - touchStart.current.y)) {
              blockClick.current = true;
              move(delta < 0 ? 1 : -1);
            }
            touchStart.current = null;
          }}
        >
          <div key={active.label} className="hero-showcase-photos catalog-fade" data-count={active.photos.length}>
            {active.photos.map(([image, label]) => (
              <img key={image} src={`/images/products/${image}.webp`} alt={label}
                width={300} height={230} decoding="async" fetchPriority={activeIndex === 0 ? 'high' : 'auto'} />
            ))}
          </div>
        </Link>
        <div className="hero-showcase-info">
          <div aria-live="polite">
            <h2 className="hero-showcase-headline">{active.title}</h2>
            <p className="hero-showcase-meta">{active.detail}</p>
          </div>
          <button type="button" className="hero-showcase-next" onClick={() => move(1)} aria-label="Ver siguiente línea destacada">
            <span aria-hidden="true">→</span>
          </button>
        </div>
        <div className="hero-showcase-tabs" role="group" aria-label="Líneas destacadas">
          {SHOWCASE_ITEMS.map((item, index) => (
            <button key={item.label} className="hero-showcase-tab" type="button"
              aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}>{item.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
