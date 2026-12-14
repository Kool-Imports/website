import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/auth';
import { createProductInStore, readProducts } from '@/lib/storage';
import { getCatalogBrands } from '@/data/portfolio';
import { CATEGORIES } from '@/data/categories';
import type { AvailabilityStatus, ProductSpec } from '@/types/catalog';

const VALID_AVAILABILITY: AvailabilityStatus[] = [
  'Disponible',
  'Nuevo ingreso',
  'Próximamente',
  'Consultar disponibilidad',
  'Agotado',
];

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }
  const products = await readProducts();
  return NextResponse.json({ ok: true, products });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const name = String(body.name || '').trim();
    const sku = String(body.sku || '').trim().toUpperCase();
    const model = String(body.model || '').trim() || sku;
    const brandSlug = String(body.brandSlug || '').trim();
    const categorySlug = String(body.categorySlug || '').trim();
    const subcategory = String(body.subcategory || '').trim();
    const shortCommercialHook = String(body.shortCommercialHook || '').trim();
    const description = String(body.description || '').trim() || shortCommercialHook;

    if (!name || !sku || !brandSlug || !categorySlug) {
      return NextResponse.json(
        { ok: false, error: 'Completa nombre, SKU, marca y categoría del producto.' },
        { status: 400 }
      );
    }

    const brand = getCatalogBrands([]).find((b) => b.slug === brandSlug);
    const category = CATEGORIES.find((c) => c.slug === categorySlug);
    const brandName = brand?.name || String(body.brandName || brandSlug).toUpperCase();
    const categoryName = category?.name || String(body.categoryName || categorySlug);

    const rawAvailability = String(body.availability || 'Disponible') as AvailabilityStatus;
    const availability = VALID_AVAILABILITY.includes(rawAvailability)
      ? rawAvailability
      : 'Disponible';

    const image = String(body.image || '').trim() || '/images/specimens/monitor-qhd.svg';

    const quickHighlights = Array.isArray(body.quickHighlights)
      ? body.quickHighlights.map((item) => String(item).trim()).filter(Boolean)
      : [];

    const specs: ProductSpec[] = Array.isArray(body.specs)
      ? body.specs
          .map((s) => {
            const row = s as { label?: string; value?: string };
            return {
              label: String(row.label || '').trim(),
              value: String(row.value || '').trim(),
            };
          })
          .filter((s) => s.label && s.value)
      : [];

    const idealForProfiles = Array.isArray(body.idealForProfiles)
      ? body.idealForProfiles.map((p) => String(p).trim()).filter(Boolean)
      : ['Distribuidor de tecnología', 'Tienda de computadores y accesorios'];

    const moqRaw = Number(body.moqUnits);
    const priceRaw = Number(body.wholesalePriceCop);

    const created = await createProductInStore({
      sku,
      name,
      model,
      brandSlug,
      brandName,
      categorySlug,
      categoryName,
      subcategory: subcategory || category?.subcategories[0] || 'General',
      availability,
      isNewImport: Boolean(body.isNewImport),
      isFeatured: Boolean(body.isFeatured),
      importBatchLabel:
        String(body.importBatchLabel || '').trim() || 'Stock nacional · Cartagena',
      shortCommercialHook:
        shortCommercialHook || 'Referencia seleccionada para distribución mayorista en Colombia.',
      description,
      quickHighlights:
        quickHighlights.length > 0 ? quickHighlights : ['Importación directa KOOL IMPORTS'],
      specs:
        specs.length > 0
          ? specs
          : [{ label: 'Referencia', value: `${brandName} ${model}` }],
      idealForProfiles,
      image,
      gallery: [image],
      showPublicPrice: Boolean(body.showPublicPrice),
      wholesalePriceCop: Number.isFinite(priceRaw) && priceRaw > 0 ? priceRaw : undefined,
      moqUnits: Number.isFinite(moqRaw) && moqRaw > 0 ? moqRaw : undefined,
      wholesaleConditionsNote:
        String(body.wholesaleConditionsNote || '').trim() ||
        'Precio mayorista escalonado según volumen. Consultar condiciones con tu asesor.',
      isSampleReference: false,
    });

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath('/nuevas-importaciones');
    revalidatePath(`/marcas/${created.brandSlug}`);

    return NextResponse.json({ ok: true, product: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No se pudo registrar el producto.' },
      { status: 500 }
    );
  }
}
