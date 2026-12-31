'use client';

import Link from 'next/link';
import { useState } from 'react';
import { matchesCatalogBrand, PORTFOLIO_BRANDS } from '@/data/portfolio';
import { getPortfolioDefaultImages, homeGalleryKey } from '@/data/home-images';
import type { HomeGalleries } from '@/data/home-images';
import type { ProductEntity } from '@/types/catalog';

export function PortfolioBrands({ products, galleries }: { products: ProductEntity[]; galleries: HomeGalleries }) {
  const [selected, setSelected] = useState('esgaming');
  const brand = PORTFOLIO_BRANDS.find((item) => item.slug === selected) ?? PORTFOLIO_BRANDS[0];
  const hasProducts = products.some((product) => matchesCatalogBrand(product, brand.slug));
  const customImages = galleries[homeGalleryKey('portfolio', brand.slug)];
  const media = customImages?.length ? customImages : getPortfolioDefaultImages(brand, products);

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
        <div id="portfolio-brand-detail" className="portfolio-banner">
          <div className="portfolio-copy catalog-fade" key={brand.slug} aria-live="polite">
            <span className="v2-eyebrow">{brand.name}</span>
            <h3>{brand.headline || `Portafolio ${brand.name}`}</h3>
            <p>{brand.description || 'Consulta con un asesor las referencias disponibles para tu negocio.'}</p>
            {brand.slug === 'propias' && <p>Mesas y sillas gaming, FLOOP, NOMAD y estuches Nintendo.</p>}
            {hasProducts ? (
              <Link href={`/catalogo?marca=${brand.slug}`} className="btn btn-primary btn-rounded">Explorar referencias</Link>
            ) : (
              <Link href="/contacto" className="btn btn-primary btn-rounded">Consultar referencias</Link>
            )}
          </div>
          <div className="portfolio-media catalog-fade" key={`${brand.slug}-media`} data-count={media.length}>
            {media.map(({ src, alt }, index) => (
              <img key={`${index}-${src}`} src={src} alt={alt} width={300} height={230} loading="lazy" />
            ))}
            {!media.length && <span aria-hidden="true">{brand.name}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
