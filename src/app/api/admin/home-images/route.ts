import { stat } from 'node:fs/promises';
import path from 'node:path';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { getHomeDefaultImages, HOME_IMAGE_GROUPS, HOME_IMAGE_SECTIONS, MAX_IMAGE_DESCRIPTION } from '@/data/home-images';
import type { HomeImage } from '@/data/home-images';
import { getAdminSession } from '@/lib/auth';
import { UPLOADED_IMAGE_FILENAME } from '@/lib/image-upload';
import { PRODUCT_UPLOADS_DIR, readHomeGallery, readProducts, writeHomeGallery } from '@/lib/storage';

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
    return NextResponse.json({ ok: false, error: 'Selecciona una pestaña y revisa las imágenes.' }, { status: 400 });
  }

  const { maxImages } = HOME_IMAGE_SECTIONS[group.section];
  if (payload.images.length > maxImages) {
    const error = group.section === 'hero'
      ? 'Cada pestaña de la portada admite una sola imagen.'
      : `Selecciona hasta ${maxImages} imágenes para esta marca.`;
    return NextResponse.json({ ok: false, error }, { status: 400 });
  }

  const images: HomeImage[] = [];
  for (const image of payload.images) {
    if (typeof image?.src !== 'string' || !image.src || typeof image.alt !== 'string') {
      return NextResponse.json({ ok: false, error: 'Revisa las imágenes seleccionadas.' }, { status: 400 });
    }
    images.push({ src: image.src, alt: image.alt.trim().slice(0, MAX_IMAGE_DESCRIPTION) });
  }

  try {
    if (images.length) {
      const [products, saved] = await Promise.all([
        group.section === 'portfolio' ? readProducts() : [],
        readHomeGallery(group.section, group.slug),
      ]);
      const defaults = getHomeDefaultImages(group.section, group.slug, products);
      const existing = new Set([...defaults, ...saved].map(({ src }) => src));
      const valid = await Promise.all(images.map(({ src }) => existing.has(src) || isStoredUpload(src)));
      if (valid.includes(false)) {
        return NextResponse.json({
          ok: false,
          error: 'Una imagen ya no está disponible. Vuelve a seleccionarla antes de publicar.',
        }, { status: 400 });
      }
    }

    await writeHomeGallery(group.section, group.slug, images);
    revalidatePath('/');
    return NextResponse.json({ ok: true, images });
  } catch {
    return NextResponse.json({ ok: false, error: 'No se pudieron publicar las imágenes.' }, { status: 500 });
  }
}
