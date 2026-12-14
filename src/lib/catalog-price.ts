import type { ProductEntity } from '@/types/catalog';

const cop = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

export const PRICE_NOTE =
  'Precios unitarios de referencia del catálogo comercial, en COP y antes de IVA. Confirma vigencia, disponibilidad y tarifa por volumen con un asesor.';

export function publicPrice(product: ProductEntity) {
  const price = product.wholesalePriceCop;
  return product.showPublicPrice && !product.isSampleReference && typeof price === 'number' &&
    Number.isFinite(price) && price > 0 ? price : undefined;
}

export function formatPrice(price: number) {
  return cop.format(price);
}
