import { SITE_CONFIG } from '@/config/site';
import type { ProductEntity, QuoteItem, WholesaleLeadPayload } from '@/types/catalog';

/**
 * Construye el enlace de WhatsApp para una ficha individual conservando
 * nombre comercial, referencia/SKU y enlace del producto (Sección 18).
 */
export function buildProductWhatsAppUrl(product: ProductEntity, customOrigin?: string, quantity?: number): string {
  const origin = customOrigin || SITE_CONFIG.url;
  const productUrl = `${origin}/catalogo/${product.slug}`;
  const amount = quantity ? ` Cantidad para cotizar: ${quantity} unidades.` : '';
  const message = `Hola, estoy interesado en comercializar el producto ${product.name}, referencia ${product.sku}.${amount} Me gustaría conocer las condiciones mayoristas. Enlace: ${productUrl}`;
  return `https://wa.me/${SITE_CONFIG.contact.whatsappE164}?text=${encodeURIComponent(message)}`;
}

/**
 * Construye el mensaje consolidado de cotización mayorista para WhatsApp
 * con el detalle de SKUs, cantidades aproximadas y datos del comerciante.
 */
export function buildConsolidatedQuoteWhatsAppUrl(
  items: QuoteItem[],
  lead?: Partial<WholesaleLeadPayload>,
  customOrigin?: string
): string {
  const origin = customOrigin || SITE_CONFIG.url;
  const lines: string[] = [
    'Hola equipo KOOL IMPORTS, quiero solicitar una cotización mayorista:',
    '',
  ];

  if (lead?.contactName || lead?.businessName) {
    lines.push(
      `Comerciante: ${lead.contactName || 'Por indicar'}${lead.businessName ? ` · ${lead.businessName}` : ''}`
    );
  }
  if (lead?.city || lead?.businessType) {
    lines.push(
      `Perfil: ${lead.businessType || 'Comercio B2B'}${lead.city ? ` (${lead.city})` : ''}`
    );
  }

  if (items.length > 0) {
    lines.push('', 'Referencias seleccionadas:');
    for (const item of items) {
      lines.push(
        `• ${item.name} | Ref: ${item.sku} | Cant. aprox: ${item.quantity} uds (${origin}/catalogo/${item.slug})`
      );
    }
  }

  if (lead?.notes?.trim()) {
    lines.push('', `Notas adicionales: ${lead.notes.trim()}`);
  }

  lines.push('', 'Quedo atento a disponibilidad y condiciones comerciales por volumen.');

  return `https://wa.me/${SITE_CONFIG.contact.whatsappE164}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralAdvisorWhatsAppUrl(topic?: string): string {
  const text =
    topic ||
    'Hola equipo KOOL IMPORTS, busco proveedor mayorista para mi negocio y me gustaría conocer el portafolio actual y condiciones comerciales.';
  return `https://wa.me/${SITE_CONFIG.contact.whatsappE164}?text=${encodeURIComponent(text)}`;
}
