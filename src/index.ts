import { Hono } from 'hono';
import type { AppVariables, Env, ModuleRow } from './types';
import { readSessionUser } from './lib/session';
import { escapeHtml, renderPage } from './lib/layout';
import { authRoutes } from './routes/auth';
import { profileRoutes } from './routes/profiles';
import { storeRoutes } from './routes/store';

export const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

// Global security headers & session loader
app.use('*', async (c, next) => {
  c.set('user', await readSessionUser(c));
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'SAMEORIGIN');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  c.header(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' https://cdn.discordapp.com data:; style-src 'self' 'unsafe-inline'; form-action 'self' https://discord.com; frame-ancestors 'self'"
  );
});

app.get('/api/v1/health', (c) =>
  c.json({
    status: 'ok',
    service: 'rivocp-website',
    version: '0.0.1',
    timestamp: new Date().toISOString(),
  })
);

app.get('/', async (c) => {
  const user = c.get('user');
  const discordInvite = c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp';

  let featured: ModuleRow[] = [];
  try {
    const res = await c.env.DB.prepare(
      "SELECT * FROM modules WHERE status = 'approved' ORDER BY official DESC, downloads DESC LIMIT 6"
    ).all<ModuleRow>();
    featured = res.results ?? [];
  } catch {
    featured = [];
  }

  const featuredHtml = featured
    .map(
      (m) => `<a href="/store/${encodeURIComponent(m.slug)}" class="card" style="text-decoration:none">
        <div class="meta-row">
          <span class="pill">${escapeHtml(m.category)}</span>
          <span>v${escapeHtml(m.version)}</span>
        </div>
        <h3>${escapeHtml(m.name)}</h3>
        <p>${escapeHtml(m.summary)}</p>
      </a>`
    )
    .join('');

  return c.html(
    renderPage({
      title: 'Modernes Linux Hosting Control Panel',
      user,
      activeNav: 'home',
      discordInvite,
      body: `
        <section class="hero">
          <span class="pill">v0.0.1 Beta · 100% Open Source · Zero-Dependency Go Agent</span>
          <h1>Das moderne, modulare Multi-Server Linux Hosting Control Panel</h1>
          <p>Laravel 13 + Filament 5 Panel, nativer Go-Daemon (<code>rivocpd</code>), NGINX / Caddy / Apache2 mit HTTP/3 QUIC, Enterprise-Mail mit GoBD-Archivierung, Docker &amp; GitHub Auto-Deploy — 100% DSGVO-konform.</p>
          <div class="hero-actions">
            <a href="/store" class="btn btn-primary">ModuleStore entdecken</a>
            <a href="${escapeHtml(discordInvite)}" target="_blank" rel="noopener" class="btn btn-discord">Discord Community beitreten</a>
            <a href="https://github.com/RivoCP/rivocp" target="_blank" rel="noopener" class="btn btn-ghost">GitHub Repository</a>
          </div>
          <div style="max-width:760px;margin:28px auto 0">
            <div style="font-size:0.82rem;color:var(--muted);margin-bottom:6px;text-align:left">1-Klick Installation (Debian 11–13 · Ubuntu 22.04–26.04 LTS · AlmaLinux / Rocky / RHEL 9–10):</div>
            <div class="codebox">curl -fsSL https://raw.githubusercontent.com/RivoCP/autoinstaller/main/rivocp-ai.sh | sudo bash</div>
          </div>
        </section>

        <section style="margin:28px 0 44px">
          <div class="grid grid-3">
            <div class="card">
              <span class="pill">Webserver &amp; HTTP/3</span>
              <h3>NGINX, Caddy &amp; Apache2</h3>
              <p>Offizielle nginx.org Mainline/Stable-Pakete, Caddy Auto-HTTPS (ohne acme.sh-Konflikte), Hybrid-Modus, Multi-PHP 8.1–8.5 &amp; Live-Template-Editor.</p>
            </div>
            <div class="card">
              <span class="pill pill-blue">Go Daemon (rivocpd)</span>
              <h3>Echtzeit statt Cron-Wartezeit</h3>
              <p>Zero-Dependency Go-Agent mit 2-Lane-Worker-Pool, AutoHeal, Live-Telemetrie, CrowdSec-Integration und automatischem Config-Rollback.</p>
            </div>
            <div class="card">
              <span class="pill pill-amber">Docker, GitHub &amp; Mail</span>
              <h3>Alles modular erweiterbar</h3>
              <p>Docker Compose Workspace, GitHub Auto-Deploy, Enterprise-Mail (Rspamd, DKIM, DMARC, MTA-STS, GoBD-Archiv) und offizieller ModuleStore.</p>
            </div>
          </div>
        </section>

        <section style="margin:0 0 44px">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px">
            <h2 style="margin:0;font-size:1.45rem">Beliebte Module im ModuleStore</h2>
            <a href="/store" class="btn btn-ghost btn-sm">Alle Module ansehen →</a>
          </div>
          <div class="grid grid-3">${featuredHtml || '<div class="card"><p>ModuleStore wird geladen…</p></div>'}</div>
        </section>

        <section class="card" style="background:linear-gradient(135deg, rgba(88,101,242,0.16), rgba(16,185,129,0.1));border-color:rgba(88,101,242,0.4);flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px">
          <div style="max-width:620px">
            <span class="pill" style="background:rgba(88,101,242,0.2);color:#c7d2fe;border-color:rgba(88,101,242,0.45)">Discord Integration &amp; Entwicklerprofile</span>
            <h2 style="margin:10px 0 6px;font-size:1.4rem">Werde Teil der RivoCP-Community</h2>
            <p>Melde dich mit deinem Discord-Account an, erstelle dein Entwicklerprofil, bewerte Module und reiche eigene RivoCP-Module direkt im Store ein.</p>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <a href="/auth/discord" class="btn btn-discord">Mit Discord anmelden</a>
            <a href="${escapeHtml(discordInvite)}" target="_blank" rel="noopener" class="btn btn-ghost">Zum Discord-Server</a>
          </div>
        </section>
      `,
    })
  );
});

app.route('/', authRoutes);
app.route('/', profileRoutes);
app.route('/', storeRoutes);

app.onError((err, c) => {
  console.error(JSON.stringify({ event: 'unhandled_error', path: c.req.path, message: String(err) }));
  return c.json({ error: 'Internal Server Error' }, 500);
});

export default app;
