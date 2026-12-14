import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getAdminSession } from '@/lib/auth';
import { deleteProductFromStore, updateProductInStore } from '@/lib/storage';
import { getCatalogBrands } from '@/data/portfolio';
import { CATEGORIES } from '@/data/categories';
import type { ProductEntity } from '@/types/catalog';

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<ProductEntity>;

    const patch: Partial<ProductEntity> = { ...body };

    if (patch.brandSlug) {
      const brand = getCatalogBrands([]).find((b) => b.slug === patch.brandSlug);
      if (brand) patch.brandName = brand.name;
    }
    if (patch.categorySlug) {
      const category = CATEGORIES.find((c) => c.slug === patch.categorySlug);
      if (category) patch.categoryName = category.name;
    }
    if (patch.image && (!patch.gallery || patch.gallery.length === 0)) {
      patch.gallery = [patch.image];
    }

    const updated = await updateProductInStore(id, patch);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Producto no encontrado.' }, { status: 404 });
    }

    revalidatePath('/');
    revalidatePath('/catalogo');
    revalidatePath(`/catalogo/${updated.slug}`);
    revalidatePath('/nuevas-importaciones');
    revalidatePath(`/marcas/${updated.brandSlug}`);

    return NextResponse.json({ ok: true, product: updated });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No se pudo actualizar el producto.' },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteProductFromStore(id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: 'Producto no encontrado.' }, { status: 404 });
  }

  revalidatePath('/');
  revalidatePath('/catalogo');
  revalidatePath('/nuevas-importaciones');

  return NextResponse.json({ ok: true });
}
