import type { Context } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import type { AppVariables, Env, UserRow } from '../types';

const SESSION_COOKIE = 'rivocp_session';
const STATE_COOKIE = 'rivocp_oauth_state';
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14; // 14 days

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSign(secret: string, payload: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(payload));
  return toHex(sig);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function getSessionSecret(env: Env): string {
  return env.SESSION_SECRET && env.SESSION_SECRET.length >= 16
    ? env.SESSION_SECRET
    : 'dev-only-insecure-secret-change-me';
}

export async function createSessionCookie(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  userId: number
): Promise<void> {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = `${userId}.${exp}`;
  const sig = await hmacSign(getSessionSecret(c.env), payload);
  const secure = c.req.url.startsWith('https://');
  setCookie(c, SESSION_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    secure,
    sameSite: 'Lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
}

export function clearSessionCookie(c: Context<{ Bindings: Env; Variables: AppVariables }>): void {
  deleteCookie(c, SESSION_COOKIE, { path: '/' });
}

export async function readSessionUser(
  c: Context<{ Bindings: Env; Variables: AppVariables }>
): Promise<UserRow | null> {
  const raw = getCookie(c, SESSION_COOKIE);
  if (!raw) return null;
  const parts = raw.split('.');
  if (parts.length !== 3) return null;

  const [uidStr, expStr, sig] = parts;
  const uid = Number.parseInt(uidStr, 10);
  const exp = Number.parseInt(expStr, 10);
  if (!Number.isFinite(uid) || !Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) {
    return null;
  }

  const expected = await hmacSign(getSessionSecret(c.env), `${uidStr}.${expStr}`);
  if (!timingSafeEqual(sig, expected)) {
    return null;
  }

  try {
    const row = await c.env.DB.prepare('SELECT * FROM users WHERE id = ? LIMIT 1')
      .bind(uid)
      .first<UserRow>();
    return row ?? null;
  } catch {
    return null;
  }
}

export function createOAuthState(c: Context<{ Bindings: Env; Variables: AppVariables }>): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  const state = toHex(bytes.buffer);
  setCookie(c, STATE_COOKIE, state, {
    httpOnly: true,
    secure: c.req.url.startsWith('https://'),
    sameSite: 'Lax',
    path: '/',
    maxAge: 600,
  });
  return state;
}

export function verifyOAuthState(
  c: Context<{ Bindings: Env; Variables: AppVariables }>,
  received: string | undefined
): boolean {
  const expected = getCookie(c, STATE_COOKIE);
  deleteCookie(c, STATE_COOKIE, { path: '/' });
  if (!expected || !received) return false;
  return timingSafeEqual(expected, received);
}

export function sanitizeHttpsUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:') return '';
    return u.toString();
  } catch {
    return '';
  }
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}
