export interface ValidationItem {
  field: string;
  currentPlaceholder: string;
  note: string;
}

export const LEGAL_POLICIES: ReadonlyArray<{ label: string; href?: string }> = [
  { label: 'Política de privacidad' },
  { label: 'Política de tratamiento de datos personales' },
  { label: 'Términos y condiciones' },
  { label: 'Política de garantías' },
  { label: 'Política de cambios y devoluciones' },
  { label: 'Política de envíos' },
];

const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_E164?.trim() || '';

export const SITE_CONFIG = {
  name: 'KOOL IMPORTS',
  domain: 'koolimports.com',
  url: 'https://koolimports.com',
  essence: ['Viajamos.', 'Descubrimos.', 'Seleccionamos.', 'Traemos.'] as const,
  tagline: 'Importación directa y distribución mayorista para comercios en Colombia.',
  conceptStatement:
    'Nosotros exploramos el mundo. Nuestros clientes descubren nuevas oportunidades de negocio.',
  hq: {
    city: 'Cartagena',
    department: 'Bolívar',
    country: 'Colombia',
    coverage: 'Distribución mayorista a nivel nacional',
    showroomStatus: 'Showroom comercial en Cartagena — agenda previa con asesor mayorista',
    showroomAddressPending: 'Zona comercial e industrial de Cartagena (dirección exacta por confirmar antes de publicación)',
    businessHoursPending: 'Lunes a viernes · Horario comercial por confirmar',
  },
  contact: {
    // Referencia de la maqueta. Confirmar con Julieth antes de activar en producción.
    whatsappPreviewE164: '573234649072',
    // Configurable en un único punto antes de salir a producción (Sección 23)
    whatsappE164:
      /^[1-9]\d{7,14}$/.test(whatsappNumber) && whatsappNumber !== '573000000000' ? whatsappNumber : '',
    salesEmail: 'comercial@koolimports.com',
    distributorEmail: 'distribuidores@koolimports.com',
    isContactPendingValidation: true,
  },
  analytics: {
    ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_ID || '',
    gtmContainerId: process.env.NEXT_PUBLIC_GTM_ID || '',
  },
  businessProfiles: [
    'Distribuidor de tecnología',
    'Tienda de computadores y accesorios',
    'Tiendas de celulares y accesorios',
    'Tienda especializada en gaming',
    'Vendedor de Mercado Libre / E-commerce',
    'Vendedor por Instagram y redes sociales',
    'Ensamblador / Integrador de soluciones',
    'Tienda de mobiliario y equipamiento',
    'Mayorista regional',
    'Comerciante independiente / Reseller',
  ] as const,
  pendingPreLaunchValidation: [
    {
      field: 'Razón social, NIT y textos legales',
      currentPlaceholder: 'KOOL IMPORTS · Datos societarios en proceso de validación pre-lanzamiento',
      note: 'Confirmar razón social exacta y política de tratamiento de datos (Ley 1581).',
    },
    {
      field: 'WhatsApp oficial de atención mayorista',
      currentPlaceholder: 'Canal oculto hasta configurar NEXT_PUBLIC_WHATSAPP_E164',
      note: 'Configurar la línea exclusiva B2B conectada al CRM.',
    },
    {
      field: 'Dirección y horarios del Showroom en Cartagena',
      currentPlaceholder: 'Cartagena, Colombia · Atención con cita comercial',
      note: 'Publicar nomenclatura definitiva y protocolo de visitas cuando esté operativo.',
    },
    {
      field: 'Condiciones mayoristas, MOQ, garantías y despacho',
      currentPlaceholder: 'Variables según referencia, volumen y ciudad de destino',
      note: 'Validar políticas de garantía, transportadoras aliadas y medios de pago B2B.',
    },
  ] satisfies ValidationItem[],
} as const;
