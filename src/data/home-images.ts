import { PORTFOLIO_BRANDS } from '@/data/portfolio';

export type HomeImage = { src: string; alt: string };
export type HomeImageSection = 'hero' | 'portfolio';
export type HomeImages = Record<string, HomeImage | null>;

export const MAX_IMAGE_DESCRIPTION = 160;

const productPhoto = (name: string, alt = ''): HomeImage => ({
  src: `/images/products/${name}.webp`,
  alt,
});

export const HOME_SHOWCASE = [
  {
    slug: 'esgaming', label: 'ESGAMING', title: 'Chasises ESGAMING', detail: 'Exclusivo de Kool Imports',
    href: '/catalogo?marca=esgaming',
    image: productPhoto('chassis-zero-max', 'ESGAMING Zero Max (F8)'),
  },
  {
    slug: 'mesas', label: 'Mesas', title: 'Mesas gaming y de oficina', detail: 'Mesa motorizada en negro y café',
    href: '/catalogo?categoria=mesas',
    image: productPhoto('mesa-motorizada-negra', 'Mesa motorizada negra'),
  },
  {
    slug: 'sillas', label: 'Sillas', title: 'Sillas gaming y de oficina', detail: 'VALK NV-9499 · Nova NV-2704',
    href: '/catalogo?categoria=sillas',
    image: productPhoto('silla-valk-nv9499', 'Silla gaming VALK NV-9499'),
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

export function homeImageKey(section: HomeImageSection, slug: string) {
  // Los banners se guardan en un archivo distinto de las galerías de productos anteriores.
  return section === 'portfolio' ? `portfolio-banner-${slug}` : `hero-${slug}`;
}

const portfolioBanners: HomeImages = {
  esgaming: { src: '/images/banners/portfolio/esgaming.jpg', alt: 'ESGAMING · Chasises para PC' },
  aula: { src: '/images/banners/portfolio/aula.jpg', alt: 'AULA · Periféricos para gaming' },
  airsky: { src: '/images/banners/portfolio/airsky.jpg', alt: 'AIRSKY · Conectividad y accesorios' },
};

export function getHomeDefaultImage(section: HomeImageSection, slug: string): HomeImage | null {
  if (section === 'portfolio') return portfolioBanners[slug] ?? null;
  return HOME_SHOWCASE.find((item) => item.slug === slug)?.image ?? null;
}
