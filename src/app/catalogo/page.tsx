import type { Metadata } from 'next';
import { getPublishedCategories } from '@/data/categories';
import { getPublishedBrands } from '@/data/brands';
import { readProducts } from '@/lib/storage';
import { toPublicProduct } from '@/lib/public-product';
import { CatalogExplorerClient } from '@/components/CatalogExplorerClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Catálogo Mayorista de Tecnología, Mobiliario y Gadgets',
  description:
    'Explora referencias importadas directamente por KOOL IMPORTS. Filtra por categoría, marca, SKU o disponibilidad y solicita cotización mayorista en Colombia.',
};

type SearchParams = Promise<{
  categoria?: string;
  marca?: string;
  nuevos?: string;
}>;

export default async function CatalogoPage(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const products = await readProducts();
  const categories = getPublishedCategories();
  const brands = getPublishedBrands();

  return (
    <section className="section-band field-white" style={{ paddingTop: 'clamp(2.5rem, 5vw, 4rem)' }}>
      <div className="wrap">
        <div className="grid-12" style={{ alignItems: 'end', marginBottom: '2.5rem', rowGap: '1rem' }}>
          <div className="col-half-left">
            <h1 className="display-title">Catálogo mayorista</h1>
          </div>
          <div className="col-half-right">
            <p className="lead muted">
              Revisa referencias individuales, busca por SKU o alterna a la tabla rápida B2B para
              consolidar varias líneas en una sola cotización.
            </p>
          </div>
        </div>

        <CatalogExplorerClient
          products={products.map(toPublicProduct)}
          categories={categories}
          brands={brands}
          initialCategory={searchParams.categoria || ''}
          initialBrand={searchParams.marca || ''}
          initialOnlyNew={searchParams.nuevos === '1'}
        />
      </div>
    </section>
  );
}
