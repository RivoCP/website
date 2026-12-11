import { describe, it, expect } from 'vitest';
import { app } from '../src/index';
import { sanitizeHttpsUrl, slugify } from '../src/lib/session';
import type { Env } from '../src/types';

function createMockEnv(): Env {
  const emptyAll = async () => ({ results: [], success: true, meta: {} });
  const emptyFirst = async () => null;
  const emptyRun = async () => ({ success: true, meta: {} });
  const stmt = {
    bind: () => stmt,
    all: emptyAll,
    first: emptyFirst,
    run: emptyRun,
  };
  return {
    DB: { prepare: () => stmt } as unknown as D1Database,
    SITE_URL: 'https://rivocp.com',
    DISCORD_INVITE_URL: 'https://discord.gg/rivocp',
  };
}

describe('RivoCP Website API & Security (rivocp.com)', () => {
  it('returns healthy status and security headers on /api/v1/health', async () => {
    const res = await app.request('/api/v1/health', {}, createMockEnv());
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
    const json = (await res.json()) as { status: string; version: string };
    expect(json.status).toBe('ok');
    expect(json.version).toBe('0.0.3');
  });

  it('returns current session state and discord invite on /api/v1/me', async () => {
    const res = await app.request('/api/v1/me', {}, createMockEnv());
    expect(res.status).toBe(200);
    const data = (await res.json()) as { user: null; discord_invite_url: string };
    expect(data.user).toBeNull();
    expect(data.discord_invite_url).toBe('https://discord.gg/rivocp');
  });

  it('returns ModuleStore catalog JSON on /api/v1/modules', async () => {
    const apiRes = await app.request('/api/v1/modules', {}, createMockEnv());
    expect(apiRes.status).toBe(200);
    const data = (await apiRes.json()) as { source: string; modules: unknown[]; categories: string[] };
    expect(data.source).toBe('rivocp.com');
    expect(Array.isArray(data.modules)).toBe(true);
    expect(data.categories.length).toBeGreaterThan(3);
  });

  it('blocks unauthenticated profile updates and module submissions with 401', async () => {
    const r1 = await app.request('/api/v1/profile', { method: 'PUT', body: '{}' }, createMockEnv());
    expect(r1.status).toBe(401);

    const r2 = await app.request('/api/v1/modules', { method: 'POST', body: '{}' }, createMockEnv());
    expect(r2.status).toBe(401);
  });

  it('sanitizes URLs strictly to https:// and slugifies names safely', () => {
    expect(sanitizeHttpsUrl('https://github.com/RivoCP/rivocp')).toBe('https://github.com/RivoCP/rivocp');
    expect(sanitizeHttpsUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeHttpsUrl('http://insecure.example.org')).toBe('');
    expect(slugify('Cloudflare Tunnel Manager!')).toBe('cloudflare-tunnel-manager');
  });
});
