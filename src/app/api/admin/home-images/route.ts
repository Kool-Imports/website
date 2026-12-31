import { stat } from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getHomeDefaultImage, HOME_IMAGE_GROUPS, MAX_IMAGE_DESCRIPTION } from '@/data/home-images';
import type { HomeImage } from '@/data/home-images';
import { getAdminSession } from '@/lib/auth';
import { UPLOADED_IMAGE_FILENAME } from '@/lib/image-upload';
import { PRODUCT_UPLOADS_DIR, readHomeImage, writeHomeImage } from '@/lib/storage';

const UPLOAD_URL_PREFIX = '/api/product-images/';

async function isStoredUpload(src: string) {
  if (!src.startsWith(UPLOAD_URL_PREFIX)) return false;
  const filename = src.slice(UPLOAD_URL_PREFIX.length);
  if (!UPLOADED_IMAGE_FILENAME.test(filename)) return false;
  try {
    return (await stat(path.join(PRODUCT_UPLOADS_DIR, filename))).isFile();
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return false;
    throw error;
  }
}

export async function PUT(request: Request) {
  if (!(await getAdminSession())) {
    return NextResponse.json({ ok: false, error: 'No autorizado.' }, { status: 401 });
  }

  const payload: { section?: unknown; slug?: unknown; images?: unknown } | null =
    await request.json().catch(() => null);
  const group = HOME_IMAGE_GROUPS.find(({ section, slug }) => section === payload?.section && slug === payload.slug);
  if (!group || !Array.isArray(payload?.images)) {
    return NextResponse.json({ ok: false, error: 'Selecciona una pestaña y revisa el archivo.' }, { status: 400 });
  }

  if (payload.images.length > 1) {
    const error = group.section === 'hero'
      ? 'Cada pestaña de la portada admite una sola imagen.'
      : 'Cada marca admite un solo banner.';
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }

  let image: HomeImage | null = null;
  if (payload.images.length) {
    const [selected] = payload.images;
    if (typeof selected?.src !== 'string' || !selected.src || typeof selected.alt !== 'string') {
      return NextResponse.json({ ok: false, error: 'Revisa la imagen seleccionada.' }, { status: 400 });
    }
    image = { src: selected.src, alt: selected.alt.trim().slice(0, MAX_IMAGE_DESCRIPTION) };
  }

  try {
    if (image) {
      const saved = await readHomeImage(group.section, group.slug);
      const defaultImage = getHomeDefaultImage(group.section, group.slug);
      if (image.src !== saved?.src && image.src !== defaultImage?.src && !await isStoredUpload(image.src)) {
        return NextResponse.json({
          ok: false,
          error: 'La imagen ya no está disponible. Vuelve a seleccionarla antes de publicar.',
        }, { status: 400 });
      }
    }

    await writeHomeImage(group.section, group.slug, image);
    revalidatePath('/');
    return NextResponse.json({ ok: true, images: image ? [image] : [] });
  } catch {
    return NextResponse.json({ ok: false, error: 'No se pudo publicar la imagen.' }, { status: 500 });
  }
}
