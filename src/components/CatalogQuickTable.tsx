'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuote } from '@/context/QuoteContext';
import { SITE_CONFIG } from '@/config/site';
import { formatPrice, publicPrice } from '@/lib/catalog-price';
import { buildProductWhatsAppUrl } from '@/lib/whatsapp';
import type { ProductEntity } from '@/types/catalog';

function QuoteQuantity({ product, quantity }: { product: ProductEntity; quantity: number }) {
  const { addProduct, updateQuantity } = useQuote();
  const [draft, setDraft] = useState<string | null>(null);

  function save() {
    if (draft === null) return;
    setDraft(null);
    const units = Number(draft);
    if (!Number.isInteger(units) || units < 0 || units > 9999) return;
    if (quantity) updateQuantity(product.id, units);
    else if (units) addProduct(product, units, false);
  }

  return (
    <div className="b2b-quantity">
      <input
        className="form-control"
        type="number"
        inputMode="numeric"
        min={0}
        max={9999}
        step={1}
        aria-label={`Unidades para cotizar de ${product.name}`}
        placeholder="0"
        value={draft ?? (quantity || '')}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur();
        }}
      />
      {SITE_CONFIG.contact.whatsappE164 && (
        <a className="text-link caption" href={buildProductWhatsAppUrl(product, undefined, quantity)}
          target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
      )}
    </div>
  );
}

export function CatalogQuickTable({ products }: { products: ProductEntity[] }) {
  const { items, totalReferences, openDrawer } = useQuote();
  const quantities = new Map(items.map((item) => [item.productId, item.quantity]));

  return (
    <div className="b2b-quick-table">
      <table>
        <caption className="sr-only">Tabla rápida B2B</caption>
        <thead>
          <tr>
            <th scope="col">Producto</th>
            <th scope="col">SKU</th>
            <th scope="col">Precio antes de IVA</th>
            <th scope="col">Unidades para cotizar</th>
          </tr>
        </thead>
        <tbody>
          {products.map((product) => {
            const price = publicPrice(product);
            const quantity = quantities.get(product.id) ?? 0;
            return (
              <tr key={product.id} data-selected={quantity > 0}>
                <th scope="row">
                  <Link href={`/catalogo/${product.slug}`}>{product.name}</Link>
                  <span className="caption muted">{product.brandName} · {product.isSampleReference ? 'Referencia de muestra' : product.availability}</span>
                </th>
                <td data-label="SKU">{product.sku}</td>
                <td data-label="Precio antes de IVA">{price === undefined ? 'Consultar precios' : formatPrice(price)}</td>
                <td data-label="Unidades para cotizar"><QuoteQuantity product={product} quantity={quantity} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="b2b-table-actions">
        <span aria-live="polite">{totalReferences} en la cotización</span>
        <button className="btn btn-primary btn-rounded" type="button" onClick={openDrawer} disabled={!totalReferences}>
          Revisar cotización
        </button>
      </div>
    </div>
  );
}
