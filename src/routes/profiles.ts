import { Hono } from 'hono';
import type { AppVariables, Env, ModuleRow, UserRow } from '../types';
import { escapeHtml, renderPage } from '../lib/layout';
import { sanitizeHttpsUrl } from '../lib/session';

export const profileRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

profileRoutes.get('/u/:username', async (c) => {
  const username = c.req.param('username').toLowerCase().trim();
  const profile = await c.env.DB.prepare('SELECT * FROM users WHERE username = ? LIMIT 1')
    .bind(username)
    .first<UserRow>();

  const currentUser = c.get('user');
  if (!profile) {
    return c.html(
      renderPage({
        title: 'Profil nicht gefunden',
        user: currentUser,
        discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
        body: `<div class="card" style="max-width:560px;margin:24px auto"><h3>Profil nicht gefunden</h3><p>Der Benutzer <code>${escapeHtml(username)}</code> existiert nicht.</p></div>`,
      }),
      404
    );
  }

  const modsRes = await c.env.DB.prepare(
    "SELECT * FROM modules WHERE author_user_id = ? AND status = 'approved' ORDER BY downloads DESC"
  )
    .bind(profile.id)
    .all<ModuleRow>();
  const mods = modsRes.results ?? [];

  let badges: string[] = [];
  try {
    badges = JSON.parse(profile.badges_json || '[]') as string[];
  } catch {
    badges = [];
  }

  const isOwner = currentUser?.id === profile.id;
  const modCards =
    mods.length > 0
      ? `<div class="grid grid-3">${mods
          .map(
            (m) => `<a href="/store/${encodeURIComponent(m.slug)}" class="card" style="text-decoration:none">
              <div class="meta-row">
                <span class="tag">${escapeHtml(m.category)}</span>
                <span>v${escapeHtml(m.version)} · ${m.downloads} Installs</span>
              </div>
              <h3>${escapeHtml(m.name)}</h3>
              <p>${escapeHtml(m.summary)}</p>
            </a>`
          )
          .join('')}</div>`
      : `<div class="card"><p>Noch keine veröffentlichten Module im ModuleStore.</p>${
          isOwner ? '<div><a href="/store/submit" class="btn btn-primary btn-sm">Erstes Modul einreichen</a></div>' : ''
        }</div>`;

  return c.html(
    renderPage({
      title: `${profile.display_name} (@${profile.username})`,
      user: currentUser,
      activeNav: isOwner ? 'profile' : undefined,
      discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
      body: `
        <div class="card" style="flex-direction:row;align-items:center;gap:22px;flex-wrap:wrap;margin-bottom:24px">
          ${profile.avatar_url ? `<img src="${escapeHtml(profile.avatar_url)}" alt="${escapeHtml(profile.display_name)}" class="avatar-lg" />` : ''}
          <div style="flex:1;min-width:240px">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <h1 style="margin:0;font-size:1.6rem">${escapeHtml(profile.display_name)}</h1>
              <span style="color:var(--muted)">@${escapeHtml(profile.username)}</span>
              ${badges.map((b) => `<span class="tag tag-official">${escapeHtml(b)}</span>`).join('')}
            </div>
            ${profile.bio ? `<p style="margin-top:8px;color:var(--text)">${escapeHtml(profile.bio)}</p>` : ''}
            <div style="display:flex;gap:14px;margin-top:10px;flex-wrap:wrap;font-size:0.86rem">
              ${profile.github_url ? `<a href="${escapeHtml(profile.github_url)}" target="_blank" rel="noopener">GitHub</a>` : ''}
              ${profile.website_url ? `<a href="${escapeHtml(profile.website_url)}" target="_blank" rel="noopener">Website</a>` : ''}
              <span style="color:var(--muted)">Dabei seit ${escapeHtml(profile.created_at.slice(0, 10))}</span>
            </div>
          </div>
          ${isOwner ? `<a href="/profile/edit" class="btn btn-ghost btn-sm">Profil bearbeiten</a>` : ''}
        </div>
        <h2 style="margin:0 0 14px;font-size:1.25rem">Veröffentlichte Module (${mods.length})</h2>
        ${modCards}
      `,
    })
  );
});

profileRoutes.get('/profile/edit', (c) => {
  const user = c.get('user');
  if (!user) return c.redirect('/auth/discord');

  const saved = c.req.query('saved') === '1';
  return c.html(
    renderPage({
      title: 'Profil bearbeiten',
      user,
      activeNav: 'profile',
      discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
      body: `
        <div class="card" style="max-width:640px;margin:0 auto">
          <h1 style="margin:0 0 6px;font-size:1.45rem">Benutzerprofil bearbeiten</h1>
          <p style="margin-bottom:16px">Öffentliches Entwickler- & Community-Profil für <code>@${escapeHtml(user.username)}</code>.</p>
          ${saved ? '<div class="alert alert-ok">Profil erfolgreich gespeichert.</div>' : ''}
          <form method="post" action="/profile/edit">
            <div class="form-field">
              <label for="display_name">Anzeigename</label>
              <input id="display_name" name="display_name" required maxlength="64" value="${escapeHtml(user.display_name)}" />
            </div>
            <div class="form-field">
              <label for="bio">Kurzbeschreibung / Bio</label>
              <textarea id="bio" name="bio" rows="3" maxlength="300">${escapeHtml(user.bio)}</textarea>
            </div>
            <div class="form-field">
              <label for="github_url">GitHub Profil-URL (https://...)</label>
              <input id="github_url" name="github_url" type="url" placeholder="https://github.com/username" value="${escapeHtml(user.github_url)}" />
            </div>
            <div class="form-field">
              <label for="website_url">Website-URL (https://...)</label>
              <input id="website_url" name="website_url" type="url" placeholder="https://example.org" value="${escapeHtml(user.website_url)}" />
            </div>
            <div style="display:flex;gap:10px">
              <button type="submit" class="btn btn-primary">Speichern</button>
              <a href="/u/${encodeURIComponent(user.username)}" class="btn btn-ghost">Abbrechen</a>
            </div>
          </form>
        </div>`,
    })
  );
});

profileRoutes.post('/profile/edit', async (c) => {
  const user = c.get('user');
  if (!user) return c.redirect('/auth/discord');

  const form = await c.req.parseBody();
  const displayName = String(form.display_name ?? '').trim().slice(0, 64) || user.display_name;
  const bio = String(form.bio ?? '').trim().slice(0, 300);
  const githubUrl = sanitizeHttpsUrl(String(form.github_url ?? ''));
  const websiteUrl = sanitizeHttpsUrl(String(form.website_url ?? ''));

  await c.env.DB.prepare(
    "UPDATE users SET display_name = ?, bio = ?, github_url = ?, website_url = ?, updated_at = datetime('now') WHERE id = ?"
  )
    .bind(displayName, bio, githubUrl, websiteUrl, user.id)
    .run();

  return c.redirect('/profile/edit?saved=1');
});
