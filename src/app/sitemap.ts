import type { MetadataRoute } from 'next';
import { SITE_CONFIG } from '@/config/site';
import { readProducts } from '@/lib/storage';
import { getPublishedBrands } from '@/data/brands';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_CONFIG.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/catalogo',
    '/nuevas-importaciones',
    '/marcas',
    '/distribuidores',
    '/nosotros',
    '/contacto',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === '' || route === '/catalogo' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/catalogo' ? 0.9 : 0.8,
  }));

  const brandRoutes: MetadataRoute.Sitemap = getPublishedBrands().map((brand) => ({
    url: `${baseUrl}/marcas/${brand.slug}`,
    changeFrequency: 'weekly',
    priority: 0.75,
  }));

  const productRoutes: MetadataRoute.Sitemap = (await readProducts()).map((product) => ({
    url: `${baseUrl}/catalogo/${product.slug}`,
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticRoutes, ...brandRoutes, ...productRoutes];
}
