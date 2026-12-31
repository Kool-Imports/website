'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { HOME_SHOWCASE, homeGalleryKey } from '@/data/home-images';
import type { HomeGalleries } from '@/data/home-images';

export function HomeHeroPlinth({ galleries }: { galleries: HomeGalleries }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const blockClick = useRef(false);
  const active = HOME_SHOWCASE[activeIndex];
  const customImages = galleries[homeGalleryKey('hero', active.slug)];
  const photos = customImages?.length ? customImages : active.photos;

  function move(offset: number) {
    setActiveIndex((index) => (index + offset + HOME_SHOWCASE.length) % HOME_SHOWCASE.length);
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
          <div key={active.label} className="hero-showcase-photos catalog-fade" data-count={photos.length}>
            {photos.map(({ src, alt }, index) => (
              <img key={`${index}-${src}`} src={src} alt={alt}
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
          {HOME_SHOWCASE.map((item, index) => (
            <button key={item.label} className="hero-showcase-tab" type="button"
              aria-pressed={index === activeIndex} onClick={() => setActiveIndex(index)}>{item.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
