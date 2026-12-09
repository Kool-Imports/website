import type { BrandEntity } from '@/types/catalog';

/**
 * Marcas gestionadas de manera independiente dentro del ecosistema comercial de KOOL IMPORTS.
 * Nota de cumplimiento (Sección 8): No se afirman exclusividades ni representaciones oficiales
 * permanentes sin validación previa.
 */
export const BRANDS: BrandEntity[] = [
  {
    id: 'brand-floop',
    slug: 'floop',
    name: 'FLOOP',
    summary:
      'Línea enfocada en monitores de alto desempeño y soluciones visuales con excelente relación especificación-precio para el canal comercial colombiano.',
    commercialFocus: 'Monitores IPS de alta frecuencia, formatos QHD y pantallas para productividad.',
    categories: ['monitores'],
    featuredInHome: true,
    published: true,
  },
  {
    id: 'brand-esgaming',
    slug: 'esgaming',
    name: 'ESGAMING',
    summary:
      'Componentes térmicos, gabinetes panorámicos de doble cámara y fuentes de alimentación pensadas para tiendas de ensamblaje y vitrinas gaming.',
    commercialFocus: 'Chasises ATX panorámicos, refrigeración ARGB/PWM y arquitectura de PC.',
    categories: ['componentes-computadores', 'computadores-ensamblados'],
    featuredInHome: true,
    published: true,
  },
  {
    id: 'brand-aula',
    slug: 'aula',
    name: 'AULA',
    summary:
      'Periféricos mecánicos, mouse inalámbricos y equipamiento competitivo con alta demanda en comercio electrónico y tiendas especializadas.',
    commercialFocus: 'Teclados mecánicos hot-swap, mouse ligeros y periféricos para setup.',
    categories: ['perifericos-accesorios'],
    featuredInHome: true,
    published: true,
  },
  {
    id: 'brand-divoom',
    slug: 'divoom',
    name: 'Divoom',
    summary:
      'Objetos tecnológicos interactivos, pantallas pixel LED y parlantes de diseño que abren conversación en vitrina física y redes sociales.',
    commercialFocus: 'Gadgets interactivos, audio con pantalla LED y decoración tecnológica.',
    categories: ['gadgets-tecnologia', 'lineas-en-expansion'],
    featuredInHome: true,
    published: true,
  },
  {
    id: 'brand-nomad',
    slug: 'nomad',
    name: 'NOMAD',
    summary:
      'Accesorios de conectividad, carga y movilidad construidos con materiales durables para usuarios exigentes y tiendas de accesorios premium.',
    commercialFocus: 'Hubs USB-C, cables reforzados y accesorios de productividad móvil.',
    categories: ['perifericos-accesorios', 'gadgets-tecnologia'],
    featuredInHome: true,
    published: true,
  },
  {
    id: 'brand-aibimy',
    slug: 'aibimy',
    name: 'AIBIMY',
    summary:
      'Electrónica de consumo, audio inalámbrico y gadgets funcionales de rotación ágil para revendedores y emprendedores digitales.',
    commercialFocus: 'Audio portátil, accesorios inteligentes y referencias de ticket accesible.',
    categories: ['gadgets-tecnologia', 'perifericos-accesorios'],
    featuredInHome: true,
    published: true,
  },
];

export function getPublishedBrands(): BrandEntity[] {
  return BRANDS.filter((b) => b.published);
}

export function getBrandBySlug(slug: string): BrandEntity | undefined {
  return BRANDS.find((b) => b.published && b.slug === slug);
}
