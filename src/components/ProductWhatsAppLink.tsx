'use client';

import { useQuote } from '@/context/QuoteContext';
import { buildProductWhatsAppUrl } from '@/lib/whatsapp';
import type { ProductEntity } from '@/types/catalog';

export function ProductWhatsAppLink({ product }: { product: ProductEntity }) {
  const { items } = useQuote();
  const quantity = items.find((item) => item.productId === product.id)?.quantity;

  return (
    <a href={buildProductWhatsAppUrl(product, undefined, quantity)} target="_blank" rel="noopener noreferrer"
      className="text-link caption">Consultar por WhatsApp</a>
  );
}
