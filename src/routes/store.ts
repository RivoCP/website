import { Hono } from 'hono';
import type { AppVariables, Env, ModuleRow, ReviewRow } from '../types';
import { escapeHtml, renderPage } from '../lib/layout';
import { sanitizeHttpsUrl, slugify } from '../lib/session';
import { notifyDiscordWebhook } from '../lib/discord';

export const storeRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

const CATEGORIES = ['Database', 'Containers', 'Security', 'DevOps', 'Files & Storage', 'Backup & Ops', 'System', 'Mail', 'Themes'];

// Public JSON API for RivoCP Panel ModuleStore integration
storeRoutes.get('/api/v1/modules', async (c) => {
  const category = (c.req.query('category') ?? '').trim();
  const q = (c.req.query('q') ?? '').trim();

  let sql = "SELECT slug, name, type, category, version, min_rivocp_version, official, author_name, license, repository_url, summary, install_command, capabilities_json, downloads, updated_at FROM modules WHERE status = 'approved'";
  const binds: unknown[] = [];

  if (category) {
    sql += ' AND category = ?';
    binds.push(category);
  }
  if (q) {
    sql += ' AND (name LIKE ? OR summary LIKE ? OR slug LIKE ?)';
    const like = `%${q}%`;
    binds.push(like, like, like);
  }
  sql += ' ORDER BY official DESC, downloads DESC, name ASC LIMIT 100';

  const res = await c.env.DB.prepare(sql).bind(...binds).all<ModuleRow>();
  return c.json({
    schema_version: '1.0',
    source: 'rivocp.com',
    count: (res.results ?? []).length,
    modules: (res.results ?? []).map((m) => ({
      ...m,
      official: Boolean(m.official),
      capabilities: safeJsonArray(m.capabilities_json),
    })),
  });
});

storeRoutes.get('/api/v1/modules/:slug', async (c) => {
  const slug = c.req.param('slug').toLowerCase().trim();
  const mod = await c.env.DB.prepare(
    "SELECT slug, name, type, category, version, min_rivocp_version, official, author_name, license, repository_url, summary, description_md, install_command, capabilities_json, downloads, updated_at FROM modules WHERE slug = ? AND status = 'approved' LIMIT 1"
  )
    .bind(slug)
    .first<ModuleRow>();

  if (!mod) return c.json({ error: 'Module not found' }, 404);
  return c.json({
    ...mod,
    official: Boolean(mod.official),
    capabilities: safeJsonArray(mod.capabilities_json),
  });
});

// HTML ModuleStore catalog
storeRoutes.get('/store', async (c) => {
  const user = c.get('user');
  const q = (c.req.query('q') ?? '').trim();
  const category = (c.req.query('category') ?? '').trim();

  let sql = "SELECT * FROM modules WHERE status = 'approved'";
  const binds: unknown[] = [];
  if (category) {
    sql += ' AND category = ?';
    binds.push(category);
  }
  if (q) {
    sql += ' AND (name LIKE ? OR summary LIKE ? OR slug LIKE ?)';
    const like = `%${q}%`;
    binds.push(like, like, like);
  }
  sql += ' ORDER BY official DESC, downloads DESC, name ASC LIMIT 100';

  const res = await c.env.DB.prepare(sql).bind(...binds).all<ModuleRow>();
  const modules = res.results ?? [];

  const catPills = [
    `<a href="/store" class="pill ${!category ? '' : 'pill-user'}">Alle</a>`,
    ...CATEGORIES.map(
      (cat) =>
        `<a href="/store?category=${encodeURIComponent(cat)}" class="pill ${
          category === cat ? '' : 'pill-user'
        }">${escapeHtml(cat)}</a>`
    ),
  ].join(' ');

  const cards =
    modules.length > 0
      ? `<div class="grid grid-3">${modules
          .map(
            (m) => `<a href="/store/${encodeURIComponent(m.slug)}" class="card" style="text-decoration:none">
              <div class="meta-row">
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <span class="pill">${escapeHtml(m.category)}</span>
                  ${m.official ? '<span class="pill pill-blue">Offiziell</span>' : '<span class="pill pill-amber">Community</span>'}
                </div>
                <span>v${escapeHtml(m.version)}</span>
              </div>
              <h3>${escapeHtml(m.name)}</h3>
              <p style="flex:1">${escapeHtml(m.summary)}</p>
              <div class="meta-row" style="padding-top:8px;border-top:1px solid var(--border)">
                <span>von ${escapeHtml(m.author_name)}</span>
                <span>${m.downloads.toLocaleString('de-DE')} Installs</span>
              </div>
            </a>`
          )
          .join('')}</div>`
      : `<div class="card"><p>Keine Module für diesen Filter gefunden.</p></div>`;

  return c.html(
    renderPage({
      title: 'ModuleStore',
      user,
      activeNav: 'store',
      discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
      body: `
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:22px">
          <div>
            <span class="pill">Offizielle & Community Erweiterungen</span>
            <h1 style="margin:10px 0 6px;font-size:2rem">RivoCP ModuleStore</h1>
            <p style="margin:0;color:var(--muted)">Module, Addons & Themes für RivoCP — direkt über das Panel oder CLI installierbar.</p>
          </div>
          <a href="${user ? '/store/submit' : '/auth/discord'}" class="btn btn-primary">
            ${user ? '+ Modul einreichen' : 'Mit Discord einloggen & Modul einreichen'}
          </a>
        </div>

        <form method="get" action="/store" style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap">
          <input type="text" name="q" value="${escapeHtml(q)}" placeholder="Module durchsuchen (z. B. Docker, Caddy, Backup)..." style="flex:1;min-width:240px;background:#030712;border:1px solid var(--border);border-radius:10px;color:#fff;padding:10px 14px" />
          ${category ? `<input type="hidden" name="category" value="${escapeHtml(category)}" />` : ''}
          <button type="submit" class="btn btn-ghost">Suchen</button>
        </form>

        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:22px">${catPills}</div>
        ${cards}
      `,
    })
  );
});

storeRoutes.get('/store/submit', (c) => {
  const user = c.get('user');
  if (!user) return c.redirect('/auth/discord');

  return c.html(
    renderPage({
      title: 'Modul einreichen',
      user,
      activeNav: 'store',
      discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
      body: `
        <div class="card" style="max-width:700px;margin:0 auto">
          <h1 style="margin:0 0 6px;font-size:1.5rem">Neues Modul im ModuleStore einreichen</h1>
          <p style="margin-bottom:18px">Community-Module werden nach kurzer Sicherheitsprüfung freigeschaltet und direkt in RivoCP sichtbar.</p>
          <form method="post" action="/store/submit">
            <div class="form-field">
              <label for="name">Modul-Name</label>
              <input id="name" name="name" required maxlength="80" placeholder="z. B. Cloudflare Tunnel Manager" />
            </div>
            <div class="grid grid-2">
              <div class="form-field">
                <label for="type">Typ</label>
                <select id="type" name="type">
                  <option value="module">Panel-Modul</option>
                  <option value="addon">Server-Addon</option>
                  <option value="theme">Theme</option>
                </select>
              </div>
              <div class="form-field">
                <label for="category">Kategorie</label>
                <select id="category" name="category">
                  ${CATEGORIES.map((cat) => `<option value="${escapeHtml(cat)}">${escapeHtml(cat)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="grid grid-2">
              <div class="form-field">
                <label for="version">Version (SemVer)</label>
                <input id="version" name="version" required value="0.1.0" maxlength="24" />
              </div>
              <div class="form-field">
                <label for="license">Lizenz</label>
                <input id="license" name="license" required value="MIT" maxlength="32" />
              </div>
            </div>
            <div class="form-field">
              <label for="repository_url">GitHub Repository-URL (https://github.com/...)</label>
              <input id="repository_url" name="repository_url" type="url" required placeholder="https://github.com/owner/rivocp-module" />
            </div>
            <div class="form-field">
              <label for="summary">Kurzbeschreibung</label>
              <textarea id="summary" name="summary" rows="3" required maxlength="280"></textarea>
            </div>
            <div class="form-field">
              <label for="install_command">Installationsbefehl (optional)</label>
              <input id="install_command" name="install_command" maxlength="250" placeholder="rivocp-module install mein-modul" />
            </div>
            <div style="display:flex;gap:10px">
              <button type="submit" class="btn btn-primary">Zur Prüfung einreichen</button>
              <a href="/store" class="btn btn-ghost">Abbrechen</a>
            </div>
          </form>
        </div>`,
    })
  );
});

storeRoutes.post('/store/submit', async (c) => {
  const user = c.get('user');
  if (!user) return c.redirect('/auth/discord');

  const form = await c.req.parseBody();
  const name = String(form.name ?? '').trim().slice(0, 80);
  const slug = slugify(name);
  const type = ['module', 'addon', 'theme'].includes(String(form.type)) ? String(form.type) : 'module';
  const category = CATEGORIES.includes(String(form.category)) ? String(form.category) : 'System';
  const version = String(form.version ?? '0.1.0').trim().slice(0, 24);
  const license = String(form.license ?? 'MIT').trim().slice(0, 32);
  const repoUrl = sanitizeHttpsUrl(String(form.repository_url ?? ''));
  const summary = String(form.summary ?? '').trim().slice(0, 280);
  const installCmd = String(form.install_command ?? '').trim().slice(0, 250);

  if (!name || !slug || !repoUrl || !summary) {
    return c.text('Bitte alle Pflichtfelder (Name, gültige HTTPS-Repository-URL, Kurzbeschreibung) ausfüllen.', 400);
  }

  const initialStatus = user.role === 'admin' ? 'approved' : 'pending';
  await c.env.DB.prepare(
    `INSERT INTO modules (slug, name, type, category, version, official, author_user_id, author_name, license, repository_url, summary, install_command, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(
      slug,
      name,
      type,
      category,
      version,
      user.role === 'admin' ? 1 : 0,
      user.id,
      user.display_name,
      license,
      repoUrl,
      summary,
      installCmd || `rivocp-module install ${slug}`,
      initialStatus
    )
    .run();

  await notifyDiscordWebhook(
    c.env,
    `Neues Modul eingereicht: ${name} (v${version})`,
    `${summary}\n\nEingereicht von **${user.display_name}** (@${user.username}) · Status: \`${initialStatus}\``,
    repoUrl
  );

  return c.redirect(initialStatus === 'approved' ? `/store/${encodeURIComponent(slug)}` : '/store?submitted=1');
});

storeRoutes.get('/store/:slug', async (c) => {
  const user = c.get('user');
  const slug = c.req.param('slug').toLowerCase().trim();
  const mod = await c.env.DB.prepare(
    "SELECT * FROM modules WHERE slug = ? AND status = 'approved' LIMIT 1"
  )
    .bind(slug)
    .first<ModuleRow>();

  if (!mod) {
    return c.html(
      renderPage({
        title: 'Modul nicht gefunden',
        user,
        activeNav: 'store',
        discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
        body: `<div class="card" style="max-width:560px;margin:24px auto"><h3>Modul nicht gefunden</h3><p>Das Modul <code>${escapeHtml(slug)}</code> existiert nicht.</p><a href="/store" class="btn btn-ghost btn-sm">Zurück zum ModuleStore</a></div>`,
      }),
      404
    );
  }

  const revRes = await c.env.DB.prepare(
    `SELECT r.*, u.username, u.display_name, u.avatar_url
     FROM module_reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.module_id = ?
     ORDER BY r.created_at DESC LIMIT 30`
  )
    .bind(mod.id)
    .all<ReviewRow>();
  const reviews = revRes.results ?? [];

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : '—';

  const reviewForm = user
    ? `<form method="post" action="/store/${encodeURIComponent(mod.slug)}/review" class="card" style="margin-top:20px">
        <h3>Bewertung schreiben</h3>
        <div class="form-field">
          <label for="rating">Bewertung (1–5 Sterne)</label>
          <select id="rating" name="rating">
            <option value="5">★★★★★ (5 — Ausgezeichnet)</option>
            <option value="4">★★★★☆ (4 — Sehr gut)</option>
            <option value="3">★★★☆☆ (3 — Solide)</option>
            <option value="2">★★☆☆☆ (2 — Ausbaufähig)</option>
            <option value="1">★☆☆☆☆ (1 — Problematisch)</option>
          </select>
        </div>
        <div class="form-field">
          <label for="comment">Kommentar</label>
          <textarea id="comment" name="comment" rows="3" maxlength="500" required placeholder="Wie läuft das Modul auf deinem Server?"></textarea>
        </div>
        <div><button type="submit" class="btn btn-primary btn-sm">Bewertung speichern</button></div>
      </form>`
    : `<div class="card" style="margin-top:20px"><p>Melde dich mit Discord an, um dieses Modul zu bewerten.</p><div><a href="/auth/discord" class="btn btn-discord btn-sm">Mit Discord anmelden</a></div></div>`;

  return c.html(
    renderPage({
      title: `${mod.name} — ModuleStore`,
      user,
      activeNav: 'store',
      discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
      body: `
        <div style="margin-bottom:14px"><a href="/store" style="color:var(--muted);font-size:0.88rem">← Zurück zum ModuleStore</a></div>
        <div class="card" style="gap:16px">
          <div class="meta-row">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <span class="pill">${escapeHtml(mod.category)}</span>
              ${mod.official ? '<span class="pill pill-blue">Offizielles RivoCP Modul</span>' : '<span class="pill pill-amber">Community Modul</span>'}
              <span class="pill pill-user">${escapeHtml(mod.license)}</span>
            </div>
            <span>v${escapeHtml(mod.version)} · ★ ${avgRating} (${reviews.length}) · ${mod.downloads.toLocaleString('de-DE')} Installs</span>
          </div>
          <h1 style="margin:0;font-size:1.9rem">${escapeHtml(mod.name)}</h1>
          <p style="font-size:1.02rem;color:var(--text)">${escapeHtml(mod.summary)}</p>
          <div>
            <div style="font-size:0.82rem;color:var(--muted);margin-bottom:6px">Installation auf deinem RivoCP-Server:</div>
            <div class="codebox">${escapeHtml(mod.install_command || `rivocp-module install ${mod.slug}`)}</div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <a href="${escapeHtml(mod.repository_url)}" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Quellcode auf GitHub</a>
            <span style="align-self:center;font-size:0.85rem;color:var(--muted)">Autor: ${escapeHtml(mod.author_name)} · Min. RivoCP ${escapeHtml(mod.min_rivocp_version)}</span>
          </div>
        </div>

        <h2 style="margin:28px 0 12px;font-size:1.25rem">Community-Bewertungen (${reviews.length})</h2>
        <div class="grid" style="gap:12px">
          ${
            reviews.length > 0
              ? reviews
                  .map(
                    (r) => `<div class="card">
                      <div class="meta-row">
                        <a href="/u/${encodeURIComponent(r.username ?? '')}" style="font-weight:600;color:#fff">${escapeHtml(r.display_name ?? r.username ?? 'User')}</a>
                        <span style="color:var(--amber)">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</span>
                      </div>
                      <p style="color:var(--text)">${escapeHtml(r.comment)}</p>
                    </div>`
                  )
                  .join('')
              : '<div class="card"><p>Noch keine Bewertungen vorhanden.</p></div>'
          }
        </div>
        ${reviewForm}
      `,
    })
  );
});

storeRoutes.post('/store/:slug/review', async (c) => {
  const user = c.get('user');
  if (!user) return c.redirect('/auth/discord');

  const slug = c.req.param('slug').toLowerCase().trim();
  const mod = await c.env.DB.prepare("SELECT id FROM modules WHERE slug = ? AND status = 'approved' LIMIT 1")
    .bind(slug)
    .first<{ id: number }>();
  if (!mod) return c.text('Modul nicht gefunden', 404);

  const form = await c.req.parseBody();
  const rating = Math.min(5, Math.max(1, Number.parseInt(String(form.rating ?? '5'), 10) || 5));
  const comment = String(form.comment ?? '').trim().slice(0, 500);
  if (!comment) return c.redirect(`/store/${encodeURIComponent(slug)}`);

  await c.env.DB.prepare(
    `INSERT INTO module_reviews (module_id, user_id, rating, comment)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(module_id, user_id) DO UPDATE SET rating = excluded.rating, comment = excluded.comment`
  )
    .bind(mod.id, user.id, rating, comment)
    .run();

  return c.redirect(`/store/${encodeURIComponent(slug)}`);
});

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
