import { matchesCatalogBrand, PORTFOLIO_BRANDS } from '@/data/portfolio';
import type { ProductEntity } from '@/types/catalog';

export type HomeImage = { src: string; alt: string };
export type HomeImageSection = 'hero' | 'portfolio';
export type HomeGalleries = Record<string, HomeImage[]>;

export const MAX_HOME_IMAGES = 4;
export const MAX_IMAGE_DESCRIPTION = 160;

const productPhoto = (name: string, alt = ''): HomeImage => ({
  src: `/images/products/${name}.webp`,
  alt,
});

export const HOME_SHOWCASE = [
  {
    slug: 'esgaming', label: 'ESGAMING', title: 'Chasises ESGAMING', detail: 'Exclusivo de Kool Imports',
    href: '/catalogo?marca=esgaming',
    photos: [
      productPhoto('chassis-zero-max', 'ESGAMING Zero Max (F8)'),
      productPhoto('chassis-enkido', 'ESGAMING Enkido (N7)'),
      productPhoto('chassis-lumina', 'ESGAMING Lumina (BK03)'),
      productPhoto('chassis-edgeflow', 'ESGAMING Edgeflow (N8)'),
    ],
  },
  {
    slug: 'mesas', label: 'Mesas', title: 'Mesas gaming y de oficina', detail: 'Mesa motorizada en negro y café',
    href: '/catalogo?categoria=mesas',
    photos: [productPhoto('mesa-motorizada-negra', 'Mesa motorizada negra')],
  },
  {
    slug: 'sillas', label: 'Sillas', title: 'Sillas gaming y de oficina', detail: 'VALK NV-9499 · Nova NV-2704',
    href: '/catalogo?categoria=sillas',
    photos: [
      productPhoto('silla-valk-nv9499', 'Silla gaming VALK NV-9499'),
      productPhoto('silla-nova-nv2704', 'Silla de oficina Nova NV-2704 negra'),
    ],
  },
];

export const HOME_IMAGE_SECTIONS = {
  hero: {
    label: 'Portada',
    groups: HOME_SHOWCASE.map(({ slug, label }) => ({ slug, label })),
  },
  portfolio: {
    label: 'Marcas del portafolio',
    groups: PORTFOLIO_BRANDS.map(({ slug, name }) => ({ slug, label: name })),
  },
};

export const HOME_IMAGE_GROUPS = (Object.keys(HOME_IMAGE_SECTIONS) as HomeImageSection[])
  .flatMap((section) => HOME_IMAGE_SECTIONS[section].groups.map(({ slug }) => ({ section, slug })));

export function homeGalleryKey(section: HomeImageSection, slug: string) {
  return `${section}-${slug}`;
}

const portfolioFallbacks: HomeGalleries = {
  esgaming: HOME_SHOWCASE[0].photos.map(({ src }) => ({ src, alt: '' })),
  propias: ['mesa-motorizada-negra', 'silla-valk-nv9499', 'floop-m27s7t'].map((name) => productPhoto(name)),
};

export function getPortfolioDefaultImages(brand: typeof PORTFOLIO_BRANDS[number], products: ProductEntity[]) {
  const photos = products
    .filter((product) => matchesCatalogBrand(product, brand.slug)
      && !product.isSampleReference && product.image && !product.image.startsWith('/images/specimens/'))
    .slice(0, MAX_HOME_IMAGES)
    .map((product) => ({ src: product.image, alt: product.name }));

  if (photos.length) return photos;
  return portfolioFallbacks[brand.slug] ?? (brand.image ? [productPhoto(brand.image)] : []);
}

export function getHomeDefaultImages(section: HomeImageSection, slug: string, products: ProductEntity[]) {
  if (section === 'hero') return HOME_SHOWCASE.find((item) => item.slug === slug)?.photos ?? [];
  const brand = PORTFOLIO_BRANDS.find((item) => item.slug === slug);
  return brand ? getPortfolioDefaultImages(brand, products) : [];
}
