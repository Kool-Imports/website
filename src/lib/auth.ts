import crypto from 'crypto';
import { cookies } from 'next/headers';

export const ADMIN_COOKIE_NAME = 'kool_admin_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días

function getConfig() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!email || !password?.trim() || !secret?.trim()) return null;
  if (process.env.NODE_ENV === 'production' && (password.length < 16 || secret.length < 32)) {
    return null;
  }
  return { email, password, secret };
}

export function isAdminConfigured(): boolean {
  return getConfig() !== null;
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

export function verifyAdminCredentials(email: string, password: string): boolean {
  const cfg = getConfig();
  const normalizedEmail = email.trim().toLowerCase();
  if (!cfg || normalizedEmail !== cfg.email) return false;

  const expectedBuf = Buffer.from(cfg.password, 'utf8');
  const actualBuf = Buffer.from(password, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function createSessionToken(email: string): string {
  const cfg = getConfig();
  if (!cfg) throw new Error('El acceso administrativo no está configurado.');
  const payload = {
    email: email.trim().toLowerCase(),
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(payloadB64, cfg.secret);
  return `${payloadB64}.${signature}`;
}

export function verifySessionToken(token: string | undefined): { email: string } | null {
  if (!token || !token.includes('.')) return null;
  const cfg = getConfig();
  const [payloadB64, signature, ...extraParts] = token.split('.');
  if (!cfg || !payloadB64 || !signature || extraParts.length) return null;

  const expectedSig = signPayload(payloadB64, cfg.secret);
  const sigBuf = Buffer.from(signature, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (parsed.email !== cfg.email || typeof parsed.exp !== 'number' || Date.now() >= parsed.exp) {
      return null;
    }
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{ email: string } | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export function getSessionCookieOptions() {
  return {
    name: ADMIN_COOKIE_NAME,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  };
}
