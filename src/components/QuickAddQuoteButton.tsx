'use client';

import type { ProductEntity } from '@/types/catalog';
import { useQuote } from '@/context/QuoteContext';

interface QuickAddQuoteButtonProps {
  product: ProductEntity;
  variant?: 'primary' | 'ink' | 'surface' | 'paper';
  size?: 'normal' | 'small';
  openDrawerOnAdd?: boolean;
  label?: string;
}

export function QuickAddQuoteButton({
  product,
  variant = 'primary',
  size = 'small',
  openDrawerOnAdd = true,
  label,
}: QuickAddQuoteButtonProps) {
  const { addProduct, hasProduct } = useQuote();
  const inQuote = hasProduct(product.id);

  const variantClass =
    variant === 'ink'
      ? 'btn-ink'
      : variant === 'surface'
      ? 'btn-surface'
      : variant === 'paper'
      ? 'btn-paper'
      : 'btn-primary';

  return (
    <button
      type="button"
      className={`btn ${variantClass} ${size === 'small' ? 'btn-small' : ''}`}
      onClick={() => addProduct(product, product.moqUnits ?? 4, openDrawerOnAdd)}
    >
      {label ? label : inQuote ? 'En lista · Sumar lote' : 'Cotizar referencia'}
    </button>
  );
}
