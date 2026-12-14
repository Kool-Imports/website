import type { CategoryEntity, ProductEntity } from '@/types/catalog';

export const CATEGORIES: CategoryEntity[] = [
  {
    id: 'cat-monitores',
    slug: 'monitores',
    name: 'Monitores',
    shortName: 'Monitores',
    summary:
      'Paneles gaming de alta tasa de refresco, monitores QHD para productividad y formatos corporativos listos para vitrina y proyectos.',
    seoTitle: 'Importadores y Distribuidores de Monitores al por Mayor en Colombia | KOOL IMPORTS',
    seoDescription:
      'Abastecimiento mayorista de monitores gaming, oficina y productividad con importación directa desde Cartagena para toda Colombia.',
    subcategories: ['Monitores gaming', 'Monitores de oficina', 'Monitores para productividad', 'Formatos QHD y curvos'],
    heroSpecimenImage: '/images/specimens/monitor-qhd.svg',
    tileTone: 'ice',
    published: true,
  },
  {
    id: 'cat-componentes',
    slug: 'componentes-computadores',
    name: 'Componentes de computadores',
    shortName: 'Componentes PC',
    summary:
      'Chasises panorámicos, fuentes certificadas, tarjetas madre, memorias RAM, procesadores y accesorios térmicos para ensambladores y tiendas.',
    seoTitle: 'Componentes de Computadores al por Mayor en Colombia | KOOL IMPORTS',
    seoDescription:
      'Proveedor mayorista de chasises ATX, tarjetas madre, memorias RAM, fuentes de poder y partes de PC importadas directamente.',
    subcategories: ['Chasises y gabinetes', 'Tarjetas madre', 'Memorias RAM', 'Fuentes de poder', 'Procesadores', 'Refrigeración y ensamblaje'],
    heroSpecimenImage: '/images/specimens/chassis-atx.svg',
    tileTone: 'surface',
    published: true,
  },
  {
    id: 'cat-mobiliario',
    slug: 'mobiliario',
    name: 'Mobiliario',
    shortName: 'Mobiliario',
    summary:
      'Mesas motorizadas de altura ajustable, escritorios técnicos, sillas ejecutivas de malla y sillas gamer de alta rotación comercial.',
    seoTitle: 'Distribuidores de Sillas Gamer y Escritorios Motorizados al por Mayor | KOOL IMPORTS',
    seoDescription:
      'Importación directa de sillas ejecutivas, sillas gamer y mesas con altura ajustable para distribuidores de mobiliario y tecnología.',
    subcategories: ['Mesas motorizadas', 'Mesas con altura ajustable', 'Sillas ejecutivas', 'Sillas gamer', 'Escritorios para setup'],
    heroSpecimenImage: '/images/specimens/desk-motorized.svg',
    tileTone: 'ice',
    published: true,
  },
  {
    id: 'cat-mesas',
    slug: 'mesas',
    name: 'Mesas gaming y de oficina',
    shortName: 'Mesas',
    summary: 'Escritorios gaming, mesas de oficina y modelos motorizados de altura ajustable.',
    seoTitle: 'Mesas gaming y de oficina al por mayor',
    seoDescription: 'Mesas gaming, de oficina y motorizadas para compradores mayoristas.',
    subcategories: ['Mesas motorizadas', 'Mesas gaming', 'Mesas de oficina'],
    heroSpecimenImage: '/images/specimens/desk-motorized.svg',
    tileTone: 'surface',
    published: true,
  },
  {
    id: 'cat-sillas',
    slug: 'sillas',
    name: 'Sillas gaming y de oficina',
    shortName: 'Sillas',
    summary: 'Sillas gaming, ejecutivas y de oficina para renovar el portafolio de mobiliario.',
    seoTitle: 'Sillas gaming y de oficina al por mayor',
    seoDescription: 'Sillas gaming y de oficina para compradores mayoristas.',
    subcategories: ['Sillas gaming', 'Sillas de oficina', 'Sillas ejecutivas'],
    heroSpecimenImage: '/images/specimens/chair-ergonomic.svg',
    tileTone: 'ice',
    published: true,
  },
  {
    id: 'cat-perifericos',
    slug: 'perifericos-accesorios',
    name: 'Periféricos y accesorios',
    shortName: 'Periféricos',
    summary:
      'Teclados mecánicos inalámbricos, mouse de precisión, hubs multipuerto y equipamiento de escritorio que eleva el ticket promedio.',
    seoTitle: 'Periféricos y Accesorios de Computador al por Mayor | KOOL IMPORTS',
    seoDescription:
      'Teclados, mouse, hubs de conectividad y accesorios para setups al por mayor con despacho nacional desde Cartagena.',
    subcategories: ['Teclados', 'Mouse', 'Hubs y conectividad', 'Accesorios para setups', 'Accesorios de computador'],
    heroSpecimenImage: '/images/specimens/keyboard-mech.svg',
    tileTone: 'surface',
    published: true,
  },
  {
    id: 'cat-gadgets',
    slug: 'gadgets-tecnologia',
    name: 'Gadgets y tecnología innovadora',
    shortName: 'Gadgets',
    summary:
      'Pantallas pixel interactivas, audio con diseño industrial y dispositivos novedosos que diferencian tu catálogo frente al comercio tradicional.',
    seoTitle: 'Importadores de Gadgets Tecnológicos al por Mayor en Colombia | KOOL IMPORTS',
    seoDescription:
      'Descubre gadgets funcionales, dispositivos de entretenimiento y accesorios tecnológicos diferenciadores para e-commerce y retail.',
    subcategories: ['Pantallas y objetos interactivos', 'Audio y escritorio', 'Gadgets funcionales', 'Accesorios diferenciadores'],
    heroSpecimenImage: '/images/specimens/gadget-pixel.svg',
    tileTone: 'accent',
    published: true,
  },
  {
    id: 'cat-ensamblados',
    slug: 'computadores-ensamblados',
    name: 'Computadores ensamblados',
    shortName: 'Equipos ensamblados',
    summary:
      'Configuraciones balanceadas para gaming, estudio y operación corporativa orientadas a distribuidores y tiendas regionales.',
    seoTitle: 'Computadores Ensamblados para Distribuidores y Tiendas | KOOL IMPORTS',
    seoDescription:
      'Línea proyectada de equipos ensamblados B2B para comercializadores de tecnología e integradores en Colombia.',
    subcategories: ['Equipos gaming B2B', 'Estaciones de trabajo', 'Equipos corporativos'],
    heroSpecimenImage: '/images/specimens/motherboard-kit.svg',
    tileTone: 'ink',
    published: true,
  },
  {
    id: 'cat-expansion',
    slug: 'lineas-en-expansion',
    name: 'Nuevas líneas en exploración',
    shortName: 'Expansión',
    summary:
      'Categorías evaluadas en ferias internacionales: iluminación ambiental, decoración tecnológica, lifestyle y movilidad eléctrica.',
    seoTitle: 'Nuevas Categorías de Importación Mayorista | KOOL IMPORTS',
    seoDescription:
      'Portafolio dinámico en constante apertura hacia audio, iluminación, accesorios lifestyle y movilidad.',
    subcategories: ['Audio', 'Iluminación', 'Decoración tecnológica', 'Accesorios lifestyle', 'Movilidad eléctrica'],
    heroSpecimenImage: '/images/specimens/gadget-pixel.svg',
    tileTone: 'surface',
    published: true,
    isExpansionLine: true,
  },
];

export function getPublishedCategories(): CategoryEntity[] {
  return CATEGORIES.filter((cat) => cat.published);
}

export function getCategoryBySlug(slug: string): CategoryEntity | undefined {
  return CATEGORIES.find((cat) => cat.published && cat.slug === slug);
}

export function catalogCategorySlugs(product: ProductEntity) {
  switch (product.categorySlug) {
    case 'mobiliario':
      if (/^(mesas?|escritorios?)/i.test(product.subcategory)) return ['mobiliario', 'mesas'];
      if (/^sillas?/i.test(product.subcategory)) return ['mobiliario', 'sillas'];
      break;
    case 'mesas':
    case 'sillas':
      return [product.categorySlug, 'mobiliario'];
  }
  return [product.categorySlug];
}
