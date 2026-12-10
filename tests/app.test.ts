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

describe('RivoCP Website (rivocp.com)', () => {
  it('returns healthy status and security headers on /api/v1/health', async () => {
    const res = await app.request('/api/v1/health', {}, createMockEnv());
    expect(res.status).toBe(200);
    expect(res.headers.get('X-Content-Type-Options')).toBe('nosniff');
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN');
    const json = (await res.json()) as { status: string; version: string };
    expect(json.status).toBe('ok');
    expect(json.version).toBe('0.0.1');
  });

  it('renders homepage with ModuleStore and Discord CTA', async () => {
    const res = await app.request('/', {}, createMockEnv());
    expect(res.status).toBe(200);
    const html = await res.text();
    expect(html).toContain('RivoCP');
    expect(html).toContain('ModuleStore');
    expect(html).toContain('Discord');
  });

  it('renders /store and /api/v1/modules cleanly', async () => {
    const htmlRes = await app.request('/store', {}, createMockEnv());
    expect(htmlRes.status).toBe(200);
    const apiRes = await app.request('/api/v1/modules', {}, createMockEnv());
    expect(apiRes.status).toBe(200);
    const data = (await apiRes.json()) as { source: string; modules: unknown[] };
    expect(data.source).toBe('rivocp.com');
    expect(Array.isArray(data.modules)).toBe(true);
  });

  it('redirects unauthenticated /profile/edit and /store/submit to Discord login', async () => {
    const r1 = await app.request('/profile/edit', {}, createMockEnv());
    expect(r1.status).toBe(302);
    expect(r1.headers.get('location')).toBe('/auth/discord');

    const r2 = await app.request('/store/submit', {}, createMockEnv());
    expect(r2.status).toBe(302);
    expect(r2.headers.get('location')).toBe('/auth/discord');
  });

  it('sanitizes URLs strictly to https:// and slugifies names safely', () => {
    expect(sanitizeHttpsUrl('https://github.com/RivoCP/rivocp')).toBe('https://github.com/RivoCP/rivocp');
    expect(sanitizeHttpsUrl('javascript:alert(1)')).toBe('');
    expect(sanitizeHttpsUrl('http://insecure.example.org')).toBe('');
    expect(slugify('Cloudflare Tunnel Manager!')).toBe('cloudflare-tunnel-manager');
  });
});
