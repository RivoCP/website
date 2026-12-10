import type { UserRow } from '../types';

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderPage(opts: {
  title: string;
  description?: string;
  user: UserRow | null;
  discordInvite: string;
  activeNav?: 'home' | 'store' | 'community' | 'profile';
  body: string;
}): string {
  const desc = opts.description ?? 'RivoCP — Modernes, modulares Multi-Server Linux Hosting Control Panel (Laravel 13 + Filament 5 + Go rivocpd + NGINX / Caddy / Apache2).';
  const nav = opts.activeNav ?? 'home';

  const authBlock = opts.user
    ? `<div class="nav-user">
        <a href="/u/${encodeURIComponent(opts.user.username)}" class="pill pill-user ${nav === 'profile' ? 'active' : ''}">
          ${opts.user.avatar_url ? `<img src="${escapeHtml(opts.user.avatar_url)}" alt="" class="avatar-xs" />` : ''}
          <span>${escapeHtml(opts.user.display_name)}</span>
        </a>
        <form method="post" action="/auth/logout" style="display:inline">
          <button type="submit" class="btn btn-ghost btn-sm">Logout</button>
        </form>
      </div>`
    : `<a href="/auth/discord" class="btn btn-discord btn-sm">Mit Discord anmelden</a>`;

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(opts.title)} — RivoCP</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <style>
    :root {
      --bg: #070b14;
      --bg-card: #0f172a;
      --bg-elev: #162036;
      --border: #1e293b;
      --text: #e2e8f0;
      --muted: #94a3b8;
      --accent: #10b981;
      --accent-2: #06b6d4;
      --discord: #5865f2;
      --danger: #ef4444;
      --amber: #f59e0b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
      background: radial-gradient(circle at 20% 0%, rgba(16,185,129,0.12), transparent 45%), var(--bg);
      color: var(--text);
      line-height: 1.6;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    a { color: var(--accent); text-decoration: none; }
    a:hover { text-decoration: underline; }
    .container { width: 100%; max-width: 1140px; margin: 0 auto; padding: 0 20px; }
    header.topbar {
      position: sticky; top: 0; z-index: 40;
      background: rgba(7, 11, 20, 0.88);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid var(--border);
    }
    .topbar-inner {
      display: flex; align-items: center; justify-content: space-between;
      gap: 16px; min-height: 64px; flex-wrap: wrap;
    }
    .brand {
      display: inline-flex; align-items: center; gap: 10px;
      font-weight: 800; font-size: 1.15rem; color: #fff; text-decoration: none;
    }
    .brand:hover { text-decoration: none; }
    .brand-mark {
      width: 32px; height: 32px; border-radius: 9px;
      background: linear-gradient(135deg, var(--accent), var(--accent-2));
      display: inline-flex; align-items: center; justify-content: center;
      font-weight: 900; color: #041311; font-size: 1rem;
    }
    nav.links { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
    nav.links a { color: var(--muted); font-size: 0.92rem; font-weight: 500; }
    nav.links a.active, nav.links a:hover { color: #fff; text-decoration: none; }
    .nav-user { display: flex; align-items: center; gap: 8px; }
    .avatar-xs { width: 22px; height: 22px; border-radius: 50%; object-fit: cover; }
    .avatar-lg { width: 84px; height: 84px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent); }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      padding: 10px 18px; border-radius: 10px; font-weight: 600; font-size: 0.92rem;
      border: 1px solid transparent; cursor: pointer; text-decoration: none; transition: .15s;
    }
    .btn:hover { text-decoration: none; transform: translateY(-1px); }
    .btn-primary { background: linear-gradient(135deg, var(--accent), #059669); color: #031510; }
    .btn-discord { background: var(--discord); color: #fff; }
    .btn-ghost { background: transparent; border-color: var(--border); color: var(--text); }
    .btn-ghost:hover { border-color: var(--accent); }
    .btn-sm { padding: 6px 12px; font-size: 0.84rem; border-radius: 8px; }
    .pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 4px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 600;
      background: rgba(16,185,129,0.14); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.3);
    }
    .pill-user { background: var(--bg-elev); color: var(--text); border-color: var(--border); }
    .pill-amber { background: rgba(245,158,11,0.14); color: #fcd34d; border-color: rgba(245,158,11,0.3); }
    .pill-blue { background: rgba(6,182,212,0.14); color: #67e8f9; border-color: rgba(6,182,212,0.3); }
    main { flex: 1; padding: 36px 0 64px; }
    .hero { text-align: center; padding: 48px 0 36px; }
    .hero h1 { font-size: clamp(2rem, 4.5vw, 3.3rem); line-height: 1.12; margin: 16px auto 14px; max-width: 820px; letter-spacing: -0.02em; }
    .hero p { color: var(--muted); font-size: 1.1rem; max-width: 680px; margin: 0 auto 28px; }
    .hero-actions { display: flex; justify-content: center; gap: 12px; flex-wrap: wrap; }
    .codebox {
      background: #030712; border: 1px solid var(--border); border-radius: 12px;
      padding: 14px 18px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 0.85rem; color: #6ee7b7; overflow-x: auto; text-align: left;
    }
    .grid { display: grid; gap: 18px; }
    .grid-3 { grid-template-columns: repeat(auto-fill, minmax(290px, 1fr)); }
    .grid-2 { grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); }
    .card {
      background: var(--bg-card); border: 1px solid var(--border); border-radius: 14px;
      padding: 20px; display: flex; flex-direction: column; gap: 10px;
    }
    .card h3 { margin: 0; font-size: 1.06rem; color: #fff; }
    .card p { margin: 0; color: var(--muted); font-size: 0.9rem; }
    .meta-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap; font-size: 0.8rem; color: var(--muted); }
    .form-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .form-field label { font-size: 0.85rem; font-weight: 600; color: #cbd5e1; }
    .form-field input, .form-field select, .form-field textarea {
      background: #030712; border: 1px solid var(--border); border-radius: 10px;
      color: #fff; padding: 10px 12px; font-size: 0.92rem; font-family: inherit;
    }
    .form-field input:focus, .form-field select:focus, .form-field textarea:focus {
      outline: none; border-color: var(--accent);
    }
    .alert { padding: 12px 16px; border-radius: 10px; font-size: 0.9rem; margin-bottom: 16px; }
    .alert-err { background: rgba(239,68,68,0.12); border: 1px solid rgba(239,68,68,0.35); color: #fca5a5; }
    .alert-ok { background: rgba(16,185,129,0.12); border: 1px solid rgba(16,185,129,0.35); color: #6ee7b7; }
    footer {
      border-top: 1px solid var(--border); padding: 26px 0;
      color: var(--muted); font-size: 0.85rem;
    }
    .footer-inner { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  </style>
</head>
<body>
  <header class="topbar">
    <div class="container topbar-inner">
      <a href="/" class="brand">
        <span class="brand-mark">R</span>
        <span>RivoCP</span>
      </a>
      <nav class="links">
        <a href="/" class="${nav === 'home' ? 'active' : ''}">Übersicht</a>
        <a href="/store" class="${nav === 'store' ? 'active' : ''}">ModuleStore</a>
        <a href="https://github.com/RivoCP/rivocp" target="_blank" rel="noopener">GitHub</a>
        <a href="${escapeHtml(opts.discordInvite)}" target="_blank" rel="noopener">Discord</a>
        <a href="https://donate.goover.dev" target="_blank" rel="noopener">Support</a>
      </nav>
      ${authBlock}
    </div>
  </header>
  <main class="container">
    ${opts.body}
  </main>
  <footer>
    <div class="container footer-inner">
      <div>© ${new Date().getFullYear()} RivoCP Project · Open-Source Linux Hosting Control Panel (v0.0.1 Beta)</div>
      <div style="display:flex;gap:16px;flex-wrap:wrap">
        <a href="/store">ModuleStore</a>
        <a href="/api/v1/modules">Store API</a>
        <a href="https://github.com/RivoCP" target="_blank" rel="noopener">GitHub Org</a>
        <a href="${escapeHtml(opts.discordInvite)}" target="_blank" rel="noopener">Discord Community</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}
