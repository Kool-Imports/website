import { NextResponse } from 'next/server';
import {
  createSessionToken,
  getSessionCookieOptions,
  isAdminConfigured,
  verifyAdminCredentials,
} from '@/lib/auth';

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return NextResponse.json({ ok: false, error: 'El acceso administrativo aún no está configurado.' }, { status: 503 });
  }

  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = body.email?.trim() || '';
    const password = body.password || '';

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, error: 'Ingresa tu correo y contraseña.' },
        { status: 400 }
      );
    }

    if (!verifyAdminCredentials(email, password)) {
      return NextResponse.json(
        { ok: false, error: 'Credenciales inválidas. Verifica tu correo y contraseña.' },
        { status: 401 }
      );
    }

    const token = createSessionToken(email);
    const cookieOpts = getSessionCookieOptions();
    const response = NextResponse.json({ ok: true, email });
    response.cookies.set(cookieOpts.name, token, {
      httpOnly: cookieOpts.httpOnly,
      sameSite: cookieOpts.sameSite,
      secure: cookieOpts.secure,
      path: cookieOpts.path,
      maxAge: cookieOpts.maxAge,
    });
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Error al procesar el inicio de sesión.' },
      { status: 500 }
    );
  }
}
