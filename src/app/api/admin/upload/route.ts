import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'node:crypto';
import { getAdminSession } from '@/lib/auth';
import { PRODUCT_UPLOADS_DIR, slugify } from '@/lib/storage';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: 'No se recibió ningún archivo de imagen.' },
        { status: 400 }
      );
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext || file.size === 0) {
      return NextResponse.json(
        { ok: false, error: 'Selecciona una imagen JPG, PNG o WebP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { ok: false, error: 'La imagen supera el límite máximo de 5 MB.' },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const isImage = {
      'image/jpeg': buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])),
      'image/png': buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
      'image/webp': buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP',
    }[file.type as 'image/jpeg' | 'image/png' | 'image/webp'];
    if (!isImage) {
      return NextResponse.json({ ok: false, error: 'El contenido no corresponde al formato de imagen.' }, { status: 400 });
    }

    const safeBase = slugify(path.parse(file.name).name).slice(0, 40) || 'producto';
    const filename = `${safeBase}-${randomUUID()}${ext}`;
    await fs.mkdir(PRODUCT_UPLOADS_DIR, { recursive: true });
    await fs.writeFile(path.join(PRODUCT_UPLOADS_DIR, filename), buffer, { flag: 'wx' });

    return NextResponse.json({
      ok: true,
      url: `/api/product-images/${filename}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No se pudo subir la imagen.' },
      { status: 500 }
    );
  }
}
