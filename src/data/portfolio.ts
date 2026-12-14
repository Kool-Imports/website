import { getPublishedBrands } from '@/data/brands';
import { catalogCategorySlugs } from '@/data/categories';
import type { ProductEntity } from '@/types/catalog';

const existing = getPublishedBrands();

const brandProfiles: Array<{
  slug: string;
  name: string;
  headline?: string;
  image?: string;
  logo?: string;
  description?: string;
}> = [
  { slug: 'esgaming', name: 'ESGAMING', headline: 'Componentes para ensamblaje', image: 'chassis-zero-max' },
  { slug: 'aula', name: 'AULA', headline: 'Periféricos para gaming', image: 'aula-f75' },
  { slug: 'airsky', name: 'AIRSKY', headline: 'Conectividad y accesorios', image: 'airsky-hc87' },
  { slug: 'monster', name: 'MONSTER' },
  { slug: 'magcubic', name: 'MAGCUBIC' },
  { slug: 'ldnio', name: 'LDNIO', headline: 'Carga y conectividad', description: 'Consulta cargadores y accesorios de conectividad para tu portafolio.' },
  { slug: 'veger', name: 'VEGER', headline: 'Energía portátil', description: 'Conoce las opciones de baterías externas y accesorios de carga.' },
  { slug: 'remax', name: 'REMAX', headline: 'Accesorios para el día a día', description: 'Consulta novedades en accesorios tecnológicos para tu tienda.' },
  { slug: 'propias', name: 'PROPIAS', headline: 'Productos propios', image: 'floop-m27s7t' },
];

export const PORTFOLIO_BRANDS = brandProfiles.map((brand) => ({
  ...brand,
  description: brand.slug === 'propias'
    ? 'Amplía tu portafolio con productos de calidad hechos por nosotros.'
    : brand.description ?? existing.find((item) => item.slug === brand.slug)?.commercialFocus,
}));

export function matchesCatalogBrand(product: ProductEntity, brand: string) {
  if (brand !== 'propias') return product.brandSlug === brand;
  return ['propias', 'floop', 'nomad'].includes(product.brandSlug) ||
    catalogCategorySlugs(product).some((slug) => slug === 'mesas' || slug === 'sillas') ||
    /estuches?.*nintendo/i.test(product.name);
}

export function getCatalogBrands(products: ProductEntity[]) {
  const brands = new Map(existing.map(({ slug, name }) => [slug, { slug, name }]));
  for (const brand of PORTFOLIO_BRANDS) brands.set(brand.slug, { slug: brand.slug, name: brand.name });
  for (const { brandSlug, brandName } of products) {
    if (brandSlug && brandName && !brands.has(brandSlug)) {
      brands.set(brandSlug, { slug: brandSlug, name: brandName });
    }
  }
  return Array.from(brands.values());
}
