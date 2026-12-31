'use client';

import Link from 'next/link';
import { useState } from 'react';
import { matchesCatalogBrand, PORTFOLIO_BRANDS } from '@/data/portfolio';
import { getHomeDefaultImage, homeImageKey } from '@/data/home-images';
import type { HomeImages } from '@/data/home-images';
import type { ProductEntity } from '@/types/catalog';

export function PortfolioBrands({ products, images }: { products: ProductEntity[]; images: HomeImages }) {
  const [selected, setSelected] = useState('esgaming');
  const brand = PORTFOLIO_BRANDS.find((item) => item.slug === selected) ?? PORTFOLIO_BRANDS[0];
  const hasProducts = products.some((product) => matchesCatalogBrand(product, brand.slug));
  const banner = images[homeImageKey('portfolio', brand.slug)] ?? getHomeDefaultImage('portfolio', brand.slug);
  const href = hasProducts ? `/catalogo?marca=${brand.slug}` : '/contacto';
  const action = hasProducts ? 'Explorar referencias' : 'Consultar referencias';

  return (
    <section className="v2-section" id="marcas" aria-labelledby="brands-heading">
      <div className="wrap">
        <div className="v2-brands-head">
          <h2 id="brands-heading" className="v2-h2">Marcas del portafolio</h2>
          <Link href="/marcas" className="v2-underlined-link">Conocer las marcas</Link>
        </div>
        <div className="portfolio-choices" role="group" aria-label="Marcas del portafolio">
          {PORTFOLIO_BRANDS.map((item) => (
            <button key={item.slug} type="button" aria-pressed={selected === item.slug}
              aria-controls="portfolio-brand-detail"
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setSelected(item.slug);
              }}
              onClick={() => setSelected(item.slug)}>
              {item.logo ? <img src={item.logo} alt={item.name} width={108} height={34} /> : item.name}
            </button>
          ))}
        </div>
        <div id="portfolio-brand-detail" aria-live="polite">
          <Link
            key={brand.slug}
            href={href}
            className="portfolio-banner catalog-fade"
            aria-label={`${action} de ${brand.name}`}
          >
            {banner ? (
              <img
                className="portfolio-banner-image"
                src={banner.src}
                alt={banner.alt}
                width={2944}
                height={740}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="portfolio-banner-copy">
                <span className="v2-eyebrow">{brand.name}</span>
                <h3>{brand.headline || `Portafolio ${brand.name}`}</h3>
                <p>{brand.description || 'Consulta con un asesor las referencias disponibles para tu negocio.'}</p>
                {brand.slug === 'propias' && <p>Mesas y sillas gaming, FLOOP, NOMAD y estuches Nintendo.</p>}
                <span className="btn btn-primary btn-rounded">{action}</span>
              </div>
            )}
          </Link>
        </div>
      </div>
    </section>
  );
}
