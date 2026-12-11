import { Hono } from 'hono';
import type { AppVariables, Env, ModuleRow, ReviewRow, UserRow } from './types';
import { readSessionUser, sanitizeHttpsUrl, slugify } from './lib/session';
import { notifyDiscordWebhook } from './lib/discord';
import { authRoutes } from './routes/auth';

export const app = new Hono<{ Bindings: Env; Variables: AppVariables }>();

const CATEGORIES = [
  'Database',
  'Containers',
  'Security',
  'DevOps',
  'Files & Storage',
  'Backup & Ops',
  'System',
  'Mail',
  'Themes',
];

function safeJsonArray(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

// Security headers & session resolution
app.use('*', async (c, next) => {
  c.set('user', await readSessionUser(c));
  await next();
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'SAMEORIGIN');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
});

// Auth routes (/auth/discord, /auth/discord/callback, /auth/logout)
app.route('/', authRoutes);

// Health & Site Config
app.get('/api/v1/health', (c) =>
  c.json({
    status: 'ok',
    service: 'rivocp-website',
    version: '0.0.3',
    timestamp: new Date().toISOString(),
  })
);

app.get('/api/v1/me', (c) => {
  const user = c.get('user');
  return c.json({
    user: user
      ? {
          id: user.id,
          username: user.username,
          display_name: user.display_name,
          avatar_url: user.avatar_url,
          bio: user.bio,
          github_url: user.github_url,
          website_url: user.website_url,
          role: user.role,
          badges: safeJsonArray(user.badges_json),
          created_at: user.created_at,
        }
      : null,
    discord_invite_url: c.env.DISCORD_INVITE_URL || 'https://discord.gg/rivocp',
    discord_oauth_enabled: Boolean(c.env.DISCORD_CLIENT_ID && c.env.DISCORD_CLIENT_SECRET),
  });
});

// User profile API
app.get('/api/v1/users/:username', async (c) => {
  const username = c.req.param('username').toLowerCase().trim();
  const profile = await c.env.DB.prepare(
    'SELECT id, username, display_name, avatar_url, bio, github_url, website_url, role, badges_json, created_at FROM users WHERE username = ? LIMIT 1'
  )
    .bind(username)
    .first<UserRow>();

  if (!profile) return c.json({ error: 'User not found' }, 404);

  const modsRes = await c.env.DB.prepare(
    "SELECT slug, name, type, category, version, official, author_name, license, summary, downloads FROM modules WHERE author_user_id = ? AND status = 'approved' ORDER BY downloads DESC"
  )
    .bind(profile.id)
    .all<ModuleRow>();

  return c.json({
    profile: {
      username: profile.username,
      display_name: profile.display_name,
      avatar_url: profile.avatar_url,
      bio: profile.bio,
      github_url: profile.github_url,
      website_url: profile.website_url,
      role: profile.role,
      badges: safeJsonArray(profile.badges_json),
      created_at: profile.created_at,
    },
    modules: (modsRes.results ?? []).map((m) => ({ ...m, official: Boolean(m.official) })),
  });
});

app.put('/api/v1/profile', async (c) => {
  const user = c.get('user');
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const displayName = String(body.display_name ?? '').trim().slice(0, 64) || user.display_name;
  const bio = String(body.bio ?? '').trim().slice(0, 300);
  const githubUrl = sanitizeHttpsUrl(String(body.github_url ?? ''));
  const websiteUrl = sanitizeHttpsUrl(String(body.website_url ?? ''));

  await c.env.DB.prepare(
    "UPDATE users SET display_name = ?, bio = ?, github_url = ?, website_url = ?, updated_at = datetime('now') WHERE id = ?"
  )
    .bind(displayName, bio, githubUrl, websiteUrl, user.id)
    .run();

  return c.json({ ok: true });
});

// ModuleStore API (used by both SPA and RivoCP Panel)
app.get('/api/v1/modules', async (c) => {
  const category = (c.req.query('category') ?? '').trim();
  const q = (c.req.query('q') ?? '').trim();

  let sql =
    "SELECT slug, name, type, category, version, min_rivocp_version, official, author_name, license, repository_url, summary, install_command, capabilities_json, downloads, updated_at FROM modules WHERE status = 'approved'";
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
    categories: CATEGORIES,
    count: (res.results ?? []).length,
    modules: (res.results ?? []).map((m) => ({
      ...m,
      official: Boolean(m.official),
      capabilities: safeJsonArray(m.capabilities_json),
    })),
  });
});

app.get('/api/v1/modules/:slug', async (c) => {
  const slug = c.req.param('slug').toLowerCase().trim();
  const mod = await c.env.DB.prepare(
    "SELECT id, slug, name, type, category, version, min_rivocp_version, official, author_name, license, repository_url, summary, description_md, install_command, capabilities_json, downloads, updated_at FROM modules WHERE slug = ? AND status = 'approved' LIMIT 1"
  )
    .bind(slug)
    .first<ModuleRow>();

  if (!mod) return c.json({ error: 'Module not found' }, 404);

  const revRes = await c.env.DB.prepare(
    `SELECT r.id, r.rating, r.comment, r.created_at, u.username, u.display_name, u.avatar_url
     FROM module_reviews r
     JOIN users u ON u.id = r.user_id
     WHERE r.module_id = ?
     ORDER BY r.created_at DESC LIMIT 30`
  )
    .bind(mod.id)
    .all<ReviewRow>();

  return c.json({
    ...mod,
    official: Boolean(mod.official),
    capabilities: safeJsonArray(mod.capabilities_json),
    reviews: revRes.results ?? [],
  });
});

app.post('/api/v1/modules', async (c) => {
  const user = c.get('user');
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const name = String(body.name ?? '').trim().slice(0, 80);
  const slug = slugify(name);
  const type = ['module', 'addon', 'theme'].includes(String(body.type)) ? String(body.type) : 'module';
  const category = CATEGORIES.includes(String(body.category)) ? String(body.category) : 'System';
  const version = String(body.version ?? '0.1.0').trim().slice(0, 24);
  const license = String(body.license ?? 'MIT').trim().slice(0, 32);
  const repoUrl = sanitizeHttpsUrl(String(body.repository_url ?? ''));
  const summary = String(body.summary ?? '').trim().slice(0, 280);
  const installCmd = String(body.install_command ?? '').trim().slice(0, 250);

  if (!name || !slug || !repoUrl || !summary) {
    return c.json({ error: 'Bitte Name, gültige HTTPS-Repository-URL und Kurzbeschreibung angeben.' }, 400);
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

  return c.json({ ok: true, slug, status: initialStatus }, 201);
});

app.post('/api/v1/modules/:slug/reviews', async (c) => {
  const user = c.get('user');
  if (!user) return c.json({ error: 'Unauthorized' }, 401);

  const slug = c.req.param('slug').toLowerCase().trim();
  const mod = await c.env.DB.prepare("SELECT id FROM modules WHERE slug = ? AND status = 'approved' LIMIT 1")
    .bind(slug)
    .first<{ id: number }>();
  if (!mod) return c.json({ error: 'Module not found' }, 404);

  const body = (await c.req.json().catch(() => ({}))) as Record<string, unknown>;
  const rating = Math.min(5, Math.max(1, Number.parseInt(String(body.rating ?? '5'), 10) || 5));
  const comment = String(body.comment ?? '').trim().slice(0, 500);
  if (!comment) return c.json({ error: 'Kommentar darf nicht leer sein.' }, 400);

  await c.env.DB.prepare(
    `INSERT INTO module_reviews (module_id, user_id, rating, comment)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(module_id, user_id) DO UPDATE SET rating = excluded.rating, comment = excluded.comment`
  )
    .bind(mod.id, user.id, rating, comment)
    .run();

  return c.json({ ok: true }, 201);
});

// Fallback to Cloudflare Workers Static Assets SPA (when invoked directly)
app.all('*', async (c) => {
  if (c.env.ASSETS) {
    return c.env.ASSETS.fetch(c.req.raw);
  }
  return c.json({ error: 'Not Found' }, 404);
});

app.onError((err, c) => {
  console.error(JSON.stringify({ event: 'unhandled_error', path: c.req.path, message: String(err) }));
  return c.json({ error: 'Internal Server Error' }, 500);
});

export default app;
