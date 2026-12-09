import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { deleteQuoteFromStore, updateQuoteInStore } from '@/lib/storage';
import type { QuoteStatus } from '@/types/catalog';

const VALID_STATUSES: QuoteStatus[] = ['nueva', 'en-proceso', 'respondida', 'cerrada'];

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = (await request.json()) as {
      status?: QuoteStatus;
      internalNotes?: string;
    };

    const patch: { status?: QuoteStatus; internalNotes?: string } = {};
    if (body.status && VALID_STATUSES.includes(body.status)) {
      patch.status = body.status;
    }
    if (typeof body.internalNotes === 'string') {
      patch.internalNotes = body.internalNotes;
    }

    const updated = await updateQuoteInStore(id, patch);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Cotización no encontrada.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, quote: updated });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'No se pudo actualizar la cotización.' },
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
  const deleted = await deleteQuoteFromStore(id);
  if (!deleted) {
    return NextResponse.json({ ok: false, error: 'Cotización no encontrada.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
