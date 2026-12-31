import { promises as fs } from 'node:fs';
import path from 'node:path';
import { UPLOADED_IMAGE_FILENAME } from '@/lib/image-upload';
import { PRODUCT_UPLOADS_DIR } from '@/lib/storage';

const IMAGE_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
};

export async function GET(_request: Request, { params }: { params: Promise<{ filename: string }> }) {
  const { filename } = await params;
  const match = UPLOADED_IMAGE_FILENAME.exec(filename);
  if (!match) return new Response(null, { status: 404 });

  try {
    const image = await fs.readFile(path.join(PRODUCT_UPLOADS_DIR, filename));
    return new Response(new Uint8Array(image), {
      headers: {
        'Content-Type': IMAGE_TYPES[match[1]],
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return new Response(null, { status: 404 });
    throw error;
  }
}
