export type AvailabilityStatus =
  | 'Disponible'
  | 'Nuevo ingreso'
  | 'Próximamente'
  | 'Consultar disponibilidad'
  | 'Agotado';

export interface ProductSpec {
  label: string;
  value: string;
}

export interface CategoryEntity {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  summary: string;
  seoTitle: string;
  seoDescription: string;
  subcategories: string[];
  heroSpecimenImage: string;
  tileTone: 'surface' | 'ice' | 'ink' | 'accent';
  published: boolean;
  isExpansionLine?: boolean;
}

export interface BrandEntity {
  id: string;
  slug: string;
  name: string;
  summary: string;
  commercialFocus: string;
  categories: string[];
  featuredInHome: boolean;
  published: boolean;
}

export interface ProductEntity {
  id: string;
  slug: string;
  sku: string;
  name: string;
  model: string;
  brandSlug: string;
  brandName: string;
  categorySlug: string;
  categoryName: string;
  subcategory: string;
  availability: AvailabilityStatus;
  isNewImport: boolean;
  isFeatured: boolean;
  importBatchLabel: string;
  shortCommercialHook: string;
  description: string;
  quickHighlights: string[];
  specs: ProductSpec[];
  idealForProfiles: string[];
  image: string;
  gallery: string[];
  videoUrl?: string;
  datasheetUrl?: string;
  // Configuración comercial flexible por producto (Sección 16)
  showPublicPrice: boolean;
  wholesalePriceCop?: number;
  moqUnits?: number;
  wholesaleConditionsNote: string;
  isSampleReference: boolean;
}

export interface QuoteItem {
  productId: string;
  slug: string;
  sku: string;
  name: string;
  brandName: string;
  availability: AvailabilityStatus;
  image: string;
  quantity: number;
}

export interface WholesaleLeadPayload {
  contactName: string;
  businessName: string;
  city: string;
  whatsapp: string;
  email: string;
  businessType: string;
  notes?: string;
  sourcePage: string;
  inquiryType: 'cotizacion-consolidada' | 'registro-distribuidor' | 'contacto-comercial';
  items: Array<{
    sku: string;
    name: string;
    quantity: number;
  }>;
}

export type QuoteStatus = 'nueva' | 'en-proceso' | 'respondida' | 'cerrada';

export interface StoredQuote {
  leadId: string;
  receivedAt: string;
  updatedAt: string;
  channel: string;
  status: QuoteStatus;
  inquiryType: 'cotizacion-consolidada' | 'registro-distribuidor' | 'contacto-comercial';
  sourcePage: string;
  prospect: {
    contactName: string;
    businessName: string;
    city: string;
    whatsapp: string;
    email: string;
    businessType: string;
  };
  items: Array<{
    sku: string;
    name: string;
    quantity: number;
  }>;
  notes: string;
  internalNotes: string;
}
