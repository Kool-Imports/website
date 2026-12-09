import type { ProductEntity } from '@/types/catalog';

export function toPublicProduct(product: ProductEntity): ProductEntity {
  if (product.showPublicPrice) return product;
  const { wholesalePriceCop, ...publicProduct } = product;
  return publicProduct;
}
