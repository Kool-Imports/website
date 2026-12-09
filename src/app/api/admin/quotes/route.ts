import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { readQuotes } from '@/lib/storage';

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: 'No autorizado' }, { status: 401 });
  }
  const quotes = await readQuotes();
  return NextResponse.json({ ok: true, quotes });
}
