'use client';

import Link from 'next/link';
import { useState } from 'react';
import { matchesCatalogBrand, PORTFOLIO_BRANDS } from '@/data/portfolio';
import type { ProductEntity } from '@/types/catalog';

const PORTFOLIO_PHOTOS: Record<string, string[]> = {
  esgaming: ['chassis-zero-max', 'chassis-enkido', 'chassis-lumina', 'chassis-edgeflow'],
  propias: ['mesa-motorizada-negra', 'silla-valk-nv9499', 'floop-m27s7t'],
};

export function PortfolioBrands({ products }: { products: ProductEntity[] }) {
  const [selected, setSelected] = useState('esgaming');
  const brand = PORTFOLIO_BRANDS.find((item) => item.slug === selected) ?? PORTFOLIO_BRANDS[0];
  const matchingProducts = products.filter((product) => matchesCatalogBrand(product, brand.slug));
  const photos = matchingProducts
    .filter((product) => !product.isSampleReference && product.image && !product.image.startsWith('/images/specimens/'))
    .map((product) => ({ src: product.image, alt: product.name }));
  const fallback = PORTFOLIO_PHOTOS[brand.slug] ?? (brand.image ? [brand.image] : []);
  const media = photos.length ? photos : fallback.map((image) => ({ src: `/images/products/${image}.webp`, alt: '' }));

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
            {matchingProducts.length ? (
              <Link href={`/catalogo?marca=${brand.slug}`} className="btn btn-primary btn-rounded">Explorar referencias</Link>
            ) : (
              <Link href="/contacto" className="btn btn-primary btn-rounded">Consultar referencias</Link>
            )}
          </div>
          <div className="portfolio-media catalog-fade" key={`${brand.slug}-media`} data-count={Math.min(media.length, 4)}>
            {media.slice(0, 4).map((item) => (
              <img key={item.src} src={item.src} alt={item.alt} width={300} height={230} loading="lazy" />
            ))}
            {!media.length && <span aria-hidden="true">{brand.name}</span>}
          </div>
        </div>
      </div>
    </section>
  );
}
