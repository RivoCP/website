import { Hono } from 'hono';
import type { AppVariables, Env, ModuleRow } from './types';
import { readSessionUser } from './lib/session';
import { escapeHtml, renderPage } from './lib/layout';
import { authRoutes } from './routes/auth';
import { profileRoutes } from './routes/profiles';
import { storeRoutes } from './routes/store';

export const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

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
      (m) => `<a href="/store/${encodeURIComponent(m.slug)}" class="card">
        <div class="meta-row">
          <span class="tag ${m.official ? 'tag-official' : ''}">${escapeHtml(m.category)}</span>
          <span>v${escapeHtml(m.version)}</span>
        </div>
        <h3>${escapeHtml(m.name)}</h3>
        <p style="flex:1">${escapeHtml(m.summary)}</p>
        <div class="meta-row" style="padding-top:8px;border-top:1px solid var(--border)">
          <span>${escapeHtml(m.author_name)}</span>
          <span>${m.downloads.toLocaleString('de-DE')} Installs</span>
        </div>
      </a>`
    )
    .join('');

  return c.html(
    renderPage({
      title: 'Linux Hosting Control Panel',
      user,
      activeNav: 'home',
      discordInvite,
      body: `
        <section class="hero-grid">
          <div>
            <div class="kicker">
              <span class="dot-live"></span>
              <span>Open Source · Debian 11–13 · Ubuntu 22–26 LTS · EL 9–10</span>
            </div>
            <h1 class="hero-title">Linux Server-Hosting ohne Altlasten.</h1>
            <p class="hero-sub">
              RivoCP kombiniert ein modulares <strong>Laravel 13 + Filament 5</strong> Panel mit einem nativen <strong>Go-Daemon (<code>rivocpd</code>)</strong> — für NGINX, Caddy, Apache2, Enterprise-Mail, Docker und GitHub Auto-Deploy.
            </p>
            <div class="install-bar">
              <code><span class="install-prompt">$</span>curl -fsSL https://raw.githubusercontent.com/RivoCP/autoinstaller/main/rivocp-ai.sh | sudo bash</code>
            </div>
            <div class="hero-actions">
              <a href="/store" class="btn btn-primary">ModuleStore öffnen</a>
              <a href="https://github.com/RivoCP/rivocp" target="_blank" rel="noopener" class="btn btn-secondary">Quellcode auf GitHub</a>
              <a href="${escapeHtml(discordInvite)}" target="_blank" rel="noopener" class="btn btn-ghost">Discord</a>
            </div>
          </div>

          <div class="node-window">
            <div class="node-bar">
              <span>node-01.rivocp.local</span>
              <span style="color:var(--green)">● rivocpd 0.0.2 active</span>
            </div>
            <div class="node-body">
              <table class="svc-table">
                <tr>
                  <td class="svc-name">webserver</td>
                  <td class="svc-meta">NGINX Mainline / Caddy HTTP/3</td>
                  <td class="svc-ok">active (443/udp)</td>
                </tr>
                <tr>
                  <td class="svc-name">php-fpm</td>
                  <td class="svc-meta">Multi-PHP 8.1 – 8.5 Pools</td>
                  <td class="svc-ok">active</td>
                </tr>
                <tr>
                  <td class="svc-name">mail-stack</td>
                  <td class="svc-meta">Postfix · Dovecot · Rspamd · GoBD</td>
                  <td class="svc-ok">active (TLS 1.3)</td>
                </tr>
                <tr>
                  <td class="svc-name">crowdsec</td>
                  <td class="svc-meta">nftables Bouncer · LAPI 127.0.0.1</td>
                  <td class="svc-ok">active</td>
                </tr>
                <tr>
                  <td class="svc-name">docker</td>
                  <td class="svc-meta">Compose V2 · GitHub Webhooks</td>
                  <td class="svc-ok">active</td>
                </tr>
              </table>
            </div>
            <div class="node-foot">
              <span>AutoHeal: enabled</span>
              <span>conf-custom: validated</span>
              <span>DSGVO: 0 external CDNs</span>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2>Architektur &amp; Funktionsumfang</h2>
              <p>Kein Cron-Polling, keine versteckten Cloud-Abhängigkeiten — volle Kontrolle auf deiner eigenen Hardware.</p>
            </div>
          </div>
          <div class="spec-grid">
            <div class="spec-cell">
              <div class="spec-label">01 / Webserver</div>
              <h3>NGINX, Caddy &amp; Apache2</h3>
              <p>Offizielle nginx.org Mainline/Stable-Pakete, natives Caddy Auto-HTTPS (ohne acme.sh-Konflikte), Hybrid-Modus und HTTP/3 QUIC.</p>
            </div>
            <div class="spec-cell">
              <div class="spec-label">02 / Daemon</div>
              <h3>Go Agent (rivocpd)</h3>
              <p>Zero-Dependency Go-Binary mit 2-Lane-Worker-Pool, Live-Telemetrie, AutoHeal und automatischem Config-Rollback bei Syntaxfehlern.</p>
            </div>
            <div class="spec-cell">
              <div class="spec-label">03 / Mail &amp; Compliance</div>
              <h3>Enterprise E-Mail</h3>
              <p>Postfix, Dovecot, Rspamd, DKIM, DMARC-Analytics, MTA-STS, Visual Sieve, SnappyMail SSO und GoBD-konforme Archivierung.</p>
            </div>
            <div class="spec-cell">
              <div class="spec-label">04 / Container &amp; Git</div>
              <h3>Docker &amp; GitHub Deploy</h3>
              <p>Compose-V2-Workspace mit 14 Templates, Live-Logs, Container-Crons, S3-Backups und eingebettetem GitHub Auto-Deploy.</p>
            </div>
            <div class="spec-cell">
              <div class="spec-label">05 / Konfiguration</div>
              <h3>Service-Template-Editor</h3>
              <p>Update-sichere <code>conf-custom</code>-Overrides direkt im Panel mit Variablen-Katalog, Live-Vorschau, Diff und 1-Klick-Reset.</p>
            </div>
            <div class="spec-cell">
              <div class="spec-label">06 / Sicherheit</div>
              <h3>Hardened by Default</h3>
              <p>TLS 1.2/1.3 only, CrowdSec IPS, App- &amp; Datenbank-Tools ohne Admin-Schranken, OpenAPI 3.1 und 100% DSGVO-konformes UI.</p>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2>ModuleStore</h2>
              <p>Offizielle und Community-Module — durchsuchbar im Web und direkt per API im RivoCP-Panel verfügbar.</p>
            </div>
            <a href="/store" class="btn btn-secondary btn-sm">Alle Module anzeigen</a>
          </div>
          <div class="grid grid-3">${featuredHtml || '<div class="card"><p>Keine Module geladen.</p></div>'}</div>
        </section>

        <section class="section">
          <div class="card" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:20px;padding:24px">
            <div style="max-width:620px">
              <div class="spec-label" style="margin-bottom:4px">Community &amp; Entwickler</div>
              <h3 style="font-size:1.15rem;margin-bottom:6px">Discord-Anbindung &amp; Entwicklerprofile</h3>
              <p>Melde dich mit deinem Discord-Konto an, richte dein Profil ein, bewerte Module oder reiche eigene Erweiterungen für den ModuleStore ein.</p>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <a href="/auth/discord" class="btn btn-primary btn-sm">Mit Discord anmelden</a>
              <a href="${escapeHtml(discordInvite)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm">Discord-Server</a>
            </div>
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
