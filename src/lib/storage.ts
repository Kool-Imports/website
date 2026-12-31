import { randomUUID } from 'node:crypto';
import { promises as fs } from 'fs';
import path from 'path';
import { PRODUCTS } from '@/data/products';
import { HOME_IMAGE_GROUPS, HOME_IMAGE_SECTIONS, homeGalleryKey } from '@/data/home-images';
import type { HomeGalleries, HomeImage, HomeImageSection } from '@/data/home-images';
import type { ProductEntity, StoredQuote } from '@/types/catalog';

const configuredDataDir = process.env.KOOL_DATA_DIR;
const DATA_DIR = configuredDataDir
  ? path.resolve(/*turbopackIgnore: true*/ configuredDataDir)
  : path.join(process.cwd(), 'data');
export const PRODUCT_UPLOADS_DIR = path.join(DATA_DIR, 'product-images');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const QUOTES_FILE = path.join(DATA_DIR, 'quotes.json');
const HOME_IMAGES_DIR = path.join(DATA_DIR, 'home-images');

async function readCollection<T>(file: string, initialItems: T[]): Promise<T[]> {
  let contents: string;
  try {
    contents = await fs.readFile(file, 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [...initialItems];
    throw error;
  }

  const items: unknown = JSON.parse(contents);
  if (!Array.isArray(items)) throw new Error(`Se esperaba una lista en ${path.basename(file)}.`);
  return items;
}

async function writeCollection<T>(file: string, items: T[]): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const temporaryFile = `${file}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(temporaryFile, JSON.stringify(items, null, 2), {
      encoding: 'utf-8',
      mode: 0o600,
    });
    await fs.rename(temporaryFile, file);
  } finally {
    await fs.rm(temporaryFile, { force: true });
  }
}

// Cada operación de lectura y escritura termina antes de iniciar la siguiente
// sobre el mismo archivo dentro de la instancia de Node.
const pendingWrites = new Map<string, Promise<void>>();

function serializeWrite<T>(file: string, operation: () => Promise<T>): Promise<T> {
  const result = (pendingWrites.get(file) ?? Promise.resolve()).then(operation);
  const finished = result.then(() => undefined, () => undefined);
  pendingWrites.set(file, finished);
  void finished.then(() => {
    if (pendingWrites.get(file) === finished) pendingWrites.delete(file);
  });
  return result;
}

export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export async function readHomeGallery(section: HomeImageSection, slug: string) {
  const file = path.join(HOME_IMAGES_DIR, `${homeGalleryKey(section, slug)}.json`);
  const images = await readCollection<HomeImage>(file, []);
  return images.slice(0, HOME_IMAGE_SECTIONS[section].maxImages);
}

export async function readHomeGalleries(): Promise<HomeGalleries> {
  return Object.fromEntries(await Promise.all(
    HOME_IMAGE_GROUPS.map(async ({ section, slug }) => [
      homeGalleryKey(section, slug),
      await readHomeGallery(section, slug),
    ] as const)
  ));
}

export function writeHomeGallery(section: HomeImageSection, slug: string, images: HomeImage[]) {
  const key = homeGalleryKey(section, slug);
  const file = path.join(HOME_IMAGES_DIR, `${key}.json`);
  return serializeWrite(file, () => writeCollection(file, images));
}

/* ============================================================================
   PRODUCTOS
   ============================================================================ */

export function readProducts(): Promise<ProductEntity[]> {
  return readCollection(PRODUCTS_FILE, PRODUCTS);
}

export async function getProductBySlugFromStore(slug: string): Promise<ProductEntity | undefined> {
  const products = await readProducts();
  return products.find((p) => p.slug === slug);
}

export async function getFeaturedProductsFromStore(): Promise<ProductEntity[]> {
  const products = await readProducts();
  return products.filter((p) => p.isFeatured);
}

export async function getNewImportProductsFromStore(): Promise<ProductEntity[]> {
  const products = await readProducts();
  return products.filter((p) => p.isNewImport);
}

export async function getProductsByBrandFromStore(brandSlug: string): Promise<ProductEntity[]> {
  const products = await readProducts();
  return products.filter((p) => p.brandSlug === brandSlug);
}

export async function createProductInStore(
  input: Omit<ProductEntity, 'id' | 'slug'> & { slug?: string }
): Promise<ProductEntity> {
  return serializeWrite(PRODUCTS_FILE, async () => {
    const products = await readProducts();
    const baseSlug = slugify(input.slug || `${input.brandName}-${input.name}`) || `producto-${Date.now()}`;
    let uniqueSlug = baseSlug;
    let suffix = 2;
    while (products.some((p) => p.slug === uniqueSlug)) {
      uniqueSlug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const newProduct: ProductEntity = {
      ...input,
      id: `prod-${randomUUID()}`,
      slug: uniqueSlug,
    };

    products.unshift(newProduct);
    await writeCollection(PRODUCTS_FILE, products);
    return newProduct;
  });
}

export async function updateProductInStore(
  id: string,
  patch: Partial<ProductEntity>
): Promise<ProductEntity | null> {
  return serializeWrite(PRODUCTS_FILE, async () => {
    const products = await readProducts();
    const idx = products.findIndex((p) => p.id === id);
    if (idx === -1) return null;

    const updated: ProductEntity = {
      ...products[idx],
      ...patch,
      id: products[idx].id,
    };
    products[idx] = updated;
    await writeCollection(PRODUCTS_FILE, products);
    return updated;
  });
}

export async function deleteProductFromStore(id: string): Promise<boolean> {
  return serializeWrite(PRODUCTS_FILE, async () => {
    const products = await readProducts();
    const next = products.filter((p) => p.id !== id);
    if (next.length === products.length) return false;
    await writeCollection(PRODUCTS_FILE, next);
    return true;
  });
}

/* ============================================================================
   COTIZACIONES Y LEADS
   ============================================================================ */

export function readQuotes(): Promise<StoredQuote[]> {
  return readCollection<StoredQuote>(QUOTES_FILE, []);
}

export async function addQuoteToStore(quote: StoredQuote): Promise<StoredQuote> {
  return serializeWrite(QUOTES_FILE, async () => {
    const quotes = await readQuotes();
    quotes.unshift(quote);
    await writeCollection(QUOTES_FILE, quotes);
    return quote;
  });
}

export async function updateQuoteInStore(
  leadId: string,
  patch: Partial<Pick<StoredQuote, 'status' | 'internalNotes'>>
): Promise<StoredQuote | null> {
  return serializeWrite(QUOTES_FILE, async () => {
    const quotes = await readQuotes();
    const idx = quotes.findIndex((q) => q.leadId === leadId);
    if (idx === -1) return null;

    const updated: StoredQuote = {
      ...quotes[idx],
      ...patch,
      updatedAt: new Date().toISOString(),
    };
    quotes[idx] = updated;
    await writeCollection(QUOTES_FILE, quotes);
    return updated;
  });
}

export async function deleteQuoteFromStore(leadId: string): Promise<boolean> {
  return serializeWrite(QUOTES_FILE, async () => {
    const quotes = await readQuotes();
    const next = quotes.filter((q) => q.leadId !== leadId);
    if (next.length === quotes.length) return false;
    await writeCollection(QUOTES_FILE, next);
    return true;
  });
}
