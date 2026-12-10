import { Hono } from 'hono';
import type { AppVariables, Env, UserRow } from '../types';
import {
  clearSessionCookie,
  createOAuthState,
  createSessionCookie,
  slugify,
  verifyOAuthState,
} from '../lib/session';
import {
  buildDiscordAuthorizeUrl,
  discordAvatarUrl,
  exchangeDiscordCode,
  fetchDiscordUser,
} from '../lib/discord';
import { renderPage } from '../lib/layout';

export const authRoutes = new Hono<{ Bindings: Env; Variables: AppVariables }>();

authRoutes.get('/auth/discord', (c) => {
  if (!c.env.DISCORD_CLIENT_ID || !c.env.DISCORD_CLIENT_SECRET) {
    return c.html(
      renderPage({
        title: 'Discord Login einrichten',
        user: c.get('user'),
        discordInvite: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
        body: `
          <div class="card" style="max-width:640px;margin:24px auto">
            <h3>Discord OAuth2 ist noch nicht konfiguriert</h3>
            <p>Setze <code>DISCORD_CLIENT_ID</code>, <code>DISCORD_CLIENT_SECRET</code> und <code>SESSION_SECRET</code> via <code>wrangler secret put</code>, um Discord-Login zu aktivieren.</p>
            <div style="margin-top:8px"><a href="/" class="btn btn-ghost btn-sm">Zurück zur Startseite</a></div>
          </div>`,
      }),
      503
    );
  }

  const state = createOAuthState(c);
  return c.redirect(buildDiscordAuthorizeUrl(c.env, state));
});

authRoutes.get('/auth/discord/callback', async (c) => {
  const code = c.req.query('code');
  const state = c.req.query('state');

  if (!code || !verifyOAuthState(c, state)) {
    return c.text('Ungültiger OAuth2 State oder fehlender Authorization Code.', 400);
  }

  try {
    const token = await exchangeDiscordCode(c.env, code);
    const dUser = await fetchDiscordUser(token);
    const avatar = discordAvatarUrl(dUser);
    const displayName = (dUser.global_name || dUser.username).slice(0, 64);

    let existing = await c.env.DB.prepare('SELECT * FROM users WHERE discord_id = ? LIMIT 1')
      .bind(dUser.id)
      .first<UserRow>();

    if (existing) {
      await c.env.DB.prepare(
        "UPDATE users SET display_name = ?, avatar_url = ?, updated_at = datetime('now') WHERE id = ?"
      )
        .bind(displayName, avatar, existing.id)
        .run();
    } else {
      let baseSlug = slugify(dUser.username) || `user-${dUser.id.slice(-6)}`;
      const conflict = await c.env.DB.prepare('SELECT id FROM users WHERE username = ? LIMIT 1')
        .bind(baseSlug)
        .first();
      if (conflict) {
        baseSlug = `${baseSlug}-${dUser.id.slice(-4)}`;
      }
      await c.env.DB.prepare(
        'INSERT INTO users (discord_id, username, display_name, avatar_url) VALUES (?, ?, ?, ?)'
      )
        .bind(dUser.id, baseSlug, displayName, avatar)
        .run();
      existing = await c.env.DB.prepare('SELECT * FROM users WHERE discord_id = ? LIMIT 1')
        .bind(dUser.id)
        .first<UserRow>();
    }

    if (!existing) {
      return c.text('Benutzerprofil konnte nicht erstellt werden.', 500);
    }

    await createSessionCookie(c, existing.id);
    return c.redirect(`/u/${encodeURIComponent(existing.username)}`);
  } catch (err) {
    console.error(JSON.stringify({ event: 'discord_oauth_error', message: String(err) }));
    return c.text('Discord-Anmeldung fehlgeschlagen. Bitte erneut versuchen.', 502);
  }
});

authRoutes.post('/auth/logout', (c) => {
  clearSessionCookie(c);
  return c.redirect('/');
});
