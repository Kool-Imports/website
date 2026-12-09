import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { addQuoteToStore } from '@/lib/storage';
import type { StoredQuote, WholesaleLeadPayload } from '@/types/catalog';

function trimmed(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function isQuoteItem(value: unknown): value is StoredQuote['items'][number] {
  if (!value || typeof value !== 'object') return false;
  const item = value as Partial<StoredQuote['items'][number]>;
  return Boolean(trimmed(item.sku) && trimmed(item.name)) &&
    typeof item.quantity === 'number' && Number.isSafeInteger(item.quantity) && item.quantity > 0;
}

function invalidLead(error: string) {
  return NextResponse.json({ ok: false, error }, { status: 400 });
}

export async function POST(request: Request) {
  const input: unknown = await request.json().catch(() => null);
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return invalidLead('La solicitud debe contener los datos del formulario.');
  }

  const body = input as Partial<WholesaleLeadPayload>;
  try {
    const contactName = trimmed(body.contactName);
    const businessName = trimmed(body.businessName);
    const city = trimmed(body.city);
    const whatsapp = trimmed(body.whatsapp);
    const email = trimmed(body.email);
    const businessType = trimmed(body.businessType);

    if (!contactName || !city || !whatsapp || !email) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Completa nombre, ciudad, número de WhatsApp y correo electrónico para registrar la solicitud.',
        },
        { status: 400 }
      );
    }

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailValid) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Ingresa un correo electrónico válido (ejemplo: compras@tunegocio.com).',
        },
        { status: 400 }
      );
    }

    if (!/^\+?[\d\s().-]+$/.test(whatsapp) || !/^\d{7,15}$/.test(whatsapp.replace(/\D/g, ''))) {
      return invalidLead('Ingresa un número de WhatsApp válido.');
    }

    const items = body.items ?? [];
    if (!Array.isArray(items) || !items.every(isQuoteItem)) {
      return invalidLead('Revisa las referencias y las cantidades de tu cotización.');
    }

    const inquiryType = body.inquiryType ?? 'cotizacion-consolidada';
    if (!['cotizacion-consolidada', 'registro-distribuidor', 'contacto-comercial'].includes(inquiryType)) {
      return invalidLead('El tipo de solicitud comercial no es válido.');
    }

    const now = new Date().toISOString();
    const structuredLead: StoredQuote = {
      leadId: `KOOL-${randomUUID().toUpperCase()}`,
      receivedAt: now,
      updatedAt: now,
      channel: 'web-b2b',
      status: 'nueva',
      inquiryType,
      sourcePage: trimmed(body.sourcePage) || '/',
      prospect: {
        contactName,
        businessName: businessName || 'Comerciante independiente',
        city,
        whatsapp,
        email,
        businessType: businessType || 'Comercio mayorista / Reseller',
      },
      items: items.map(({ sku, name, quantity }) => ({ sku: sku.trim(), name: name.trim(), quantity })),
      notes: trimmed(body.notes),
      internalNotes: '',
    };

    await addQuoteToStore(structuredLead);

    const webhookUrl = process.env.CRM_WEBHOOK_URL;
    if (webhookUrl) {
      try {
        const delivery = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(structuredLead),
          redirect: 'error',
          signal: AbortSignal.timeout(3000),
        });
        if (!delivery.ok) console.error('El CRM rechazó la solicitud', structuredLead.leadId, delivery.status);
      } catch {
        console.error('Falló el envío de la solicitud al CRM', structuredLead.leadId);
      }
    }

    return NextResponse.json({
      ok: true,
      leadId: structuredLead.leadId,
      receivedAt: structuredLead.receivedAt,
    });
  } catch (error) {
    console.error('Falló el registro de la solicitud comercial', error);
    return NextResponse.json(
      {
        ok: false,
        error: 'No pudimos registrar tu solicitud en este momento. Intenta nuevamente.',
      },
      { status: 500 }
    );
  }
}
