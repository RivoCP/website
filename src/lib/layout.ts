import type { UserRow } from '../types';

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const RIVO_LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="26" height="26" aria-hidden="true">
  <defs>
    <linearGradient id="rl-bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1529"/><stop offset="100%" stop-color="#050a14"/>
    </linearGradient>
    <linearGradient id="rl-flow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#38bdf8"/><stop offset="55%" stop-color="#2dd4bf"/><stop offset="100%" stop-color="#10b981"/>
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="52" fill="url(#rl-bg)"/>
  <rect x="6" y="6" width="244" height="244" rx="46" fill="none" stroke="#1e3a5f" stroke-width="4" opacity="0.7"/>
  <path d="M70 62 H138 C168 62 186 79 186 105 C186 127 172 142 150 146 L188 196 H158 L124 149 H96 V196 H70 Z M96 86 V125 H135 C150 125 160 117 160 105 C160 94 150 86 135 86 Z" fill="url(#rl-flow)"/>
  <circle cx="128" cy="76" r="11" fill="#38bdf8"/>
  <circle cx="84" cy="128" r="11" fill="#38bdf8"/>
  <circle cx="132" cy="128" r="11" fill="#34d399"/>
</svg>`;

export function renderPage(opts: {
  title: string;
  description?: string;
  user: UserRow | null;
  discordInvite: string;
  activeNav?: 'home' | 'store' | 'community' | 'profile';
  body: string;
}): string {
  const desc =
    opts.description ??
    'RivoCP — Multi-Server Linux Hosting Control Panel (Laravel 13, Filament 5, Go rivocpd, NGINX / Caddy / Apache2).';
  const nav = opts.activeNav ?? 'home';

  const authBlock = opts.user
    ? `<div class="nav-auth">
        <a href="/u/${encodeURIComponent(opts.user.username)}" class="user-chip ${nav === 'profile' ? 'active' : ''}">
          ${opts.user.avatar_url ? `<img src="${escapeHtml(opts.user.avatar_url)}" alt="" class="avatar-xs" />` : ''}
          <span>${escapeHtml(opts.user.display_name)}</span>
        </a>
        <form method="post" action="/auth/logout" style="display:inline">
          <button type="submit" class="btn btn-ghost btn-sm">Abmelden</button>
        </form>
      </div>`
    : `<a href="/auth/discord" class="btn btn-secondary btn-sm">Discord Login</a>`;

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(opts.title)} — RivoCP</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <style>
    :root {
      --bg: #09090b;
      --surface: #111114;
      --surface-2: #18181c;
      --border: #242429;
      --border-strong: #32323a;
      --text: #f4f4f5;
      --text-secondary: #a1a1aa;
      --text-muted: #71717a;
      --green: #22c55e;
      --green-dim: rgba(34, 197, 94, 0.12);
      --amber: #f59e0b;
      --red: #ef4444;
      --mono: ui-monospace, 'Cascadia Code', 'JetBrains Mono', SFMono-Regular, Menlo, Consolas, monospace;
      --sans: -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', Roboto, sans-serif;
    }
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; }
    body {
      font-family: var(--sans);
      background: var(--bg);
      color: var(--text);
      line-height: 1.55;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      -webkit-font-smoothing: antialiased;
    }
    a { color: var(--text); text-decoration: none; }
    code, pre, .mono { font-family: var(--mono); }
    .container { width: 100%; max-width: 1120px; margin: 0 auto; padding: 0 24px; }

    /* Header */
    header.site-header {
      position: sticky; top: 0; z-index: 40;
      background: rgba(9, 9, 11, 0.9);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--border);
    }
    .header-inner {
      display: flex; align-items: center; justify-content: space-between;
      height: 58px; gap: 20px;
    }
    .header-left { display: flex; align-items: center; gap: 28px; }
    .brand {
      display: inline-flex; align-items: center; gap: 9px;
      font-weight: 700; font-size: 0.98rem; letter-spacing: -0.02em; color: #fff;
    }
    .brand-ver {
      font-family: var(--mono); font-size: 0.72rem; color: var(--text-muted);
      border: 1px solid var(--border); padding: 1px 6px; border-radius: 4px;
    }
    nav.primary-nav { display: flex; align-items: center; gap: 20px; }
    nav.primary-nav a {
      font-size: 0.86rem; color: var(--text-secondary); transition: color .12s;
    }
    nav.primary-nav a:hover, nav.primary-nav a.active { color: #fff; }
    .nav-auth { display: flex; align-items: center; gap: 8px; }
    .user-chip {
      display: inline-flex; align-items: center; gap: 7px;
      padding: 4px 10px 4px 5px; border-radius: 6px;
      border: 1px solid var(--border); background: var(--surface);
      font-size: 0.83rem; color: var(--text);
    }
    .user-chip:hover, .user-chip.active { border-color: var(--border-strong); }
    .avatar-xs { width: 20px; height: 20px; border-radius: 50%; object-fit: cover; }
    .avatar-lg { width: 72px; height: 72px; border-radius: 12px; object-fit: cover; border: 1px solid var(--border-strong); }

    /* Buttons */
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 7px;
      padding: 9px 15px; border-radius: 6px; font-weight: 500; font-size: 0.87rem;
      border: 1px solid transparent; cursor: pointer; transition: background .12s, border-color .12s;
    }
    .btn-primary { background: #fafafa; color: #09090b; font-weight: 600; }
    .btn-primary:hover { background: #e4e4e7; }
    .btn-secondary { background: var(--surface-2); border-color: var(--border-strong); color: var(--text); }
    .btn-secondary:hover { background: #222228; border-color: #3f3f46; }
    .btn-ghost { background: transparent; border-color: var(--border); color: var(--text-secondary); }
    .btn-ghost:hover { color: #fff; border-color: var(--border-strong); }
    .btn-sm { padding: 6px 11px; font-size: 0.82rem; }

    /* Main */
    main { flex: 1; padding: 48px 0 80px; }
    .section { margin-top: 72px; }
    .section-head {
      display: flex; align-items: flex-end; justify-content: space-between;
      gap: 16px; flex-wrap: wrap; padding-bottom: 16px;
      border-bottom: 1px solid var(--border); margin-bottom: 24px;
    }
    .section-head h2 { margin: 0; font-size: 1.25rem; letter-spacing: -0.02em; font-weight: 600; }
    .section-head p { margin: 4px 0 0; font-size: 0.88rem; color: var(--text-secondary); }

    /* Editorial Hero */
    .hero-grid {
      display: grid; grid-template-columns: 1.05fr 0.95fr; gap: 40px; align-items: start;
      padding: 16px 0 8px;
    }
    @media (max-width: 900px) {
      .hero-grid { grid-template-columns: 1fr; gap: 28px; }
      nav.primary-nav { gap: 14px; }
    }
    .kicker {
      font-family: var(--mono); font-size: 0.78rem; color: var(--text-secondary);
      display: inline-flex; align-items: center; gap: 8px; margin-bottom: 14px;
    }
    .dot-live {
      width: 7px; height: 7px; border-radius: 50%; background: var(--green);
      display: inline-block;
    }
    .hero-title {
      margin: 0 0 16px; font-size: clamp(2rem, 3.8vw, 2.85rem);
      line-height: 1.08; letter-spacing: -0.035em; font-weight: 700; color: #fff;
    }
    .hero-sub {
      margin: 0 0 24px; font-size: 0.98rem; color: var(--text-secondary); max-width: 520px;
    }
    .install-bar {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      background: var(--surface); border: 1px solid var(--border-strong);
      border-radius: 7px; padding: 10px 12px; margin-bottom: 18px;
      font-family: var(--mono); font-size: 0.8rem; color: #e4e4e7; overflow-x: auto;
    }
    .install-bar code { white-space: nowrap; }
    .install-prompt { color: var(--text-muted); user-select: none; margin-right: 6px; }
    .hero-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    /* Realistic Node Window */
    .node-window {
      background: var(--surface); border: 1px solid var(--border);
      border-radius: 8px; overflow: hidden; font-size: 0.8rem;
    }
    .node-bar {
      display: flex; align-items: center; justify-content: space-between;
      padding: 9px 14px; border-bottom: 1px solid var(--border);
      background: var(--surface-2); font-family: var(--mono); font-size: 0.75rem; color: var(--text-secondary);
    }
    .node-body { padding: 14px; display: flex; flex-direction: column; gap: 12px; }
    .svc-table { width: 100%; border-collapse: collapse; font-family: var(--mono); font-size: 0.76rem; }
    .svc-table tr { border-bottom: 1px solid var(--border); }
    .svc-table tr:last-child { border-bottom: none; }
    .svc-table td { padding: 7px 4px; }
    .svc-name { color: #fff; font-weight: 500; }
    .svc-meta { color: var(--text-muted); }
    .svc-ok { color: var(--green); text-align: right; }
    .node-foot {
      padding: 9px 14px; border-top: 1px solid var(--border);
      display: flex; justify-content: space-between; font-family: var(--mono);
      font-size: 0.73rem; color: var(--text-muted); background: #0c0c0f;
    }

    /* Hairline Spec Grid (Linear / Tailscale style) */
    .spec-grid {
      display: grid; grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid var(--border); border-left: 1px solid var(--border);
    }
    @media (max-width: 820px) { .spec-grid { grid-template-columns: 1fr; } }
    .spec-cell {
      padding: 22px 20px; border-right: 1px solid var(--border);
      border-bottom: 1px solid var(--border); background: var(--bg);
    }
    .spec-label {
      font-family: var(--mono); font-size: 0.73rem; color: var(--text-muted);
      text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;
    }
    .spec-cell h3 { margin: 0 0 6px; font-size: 0.98rem; font-weight: 600; color: #fff; }
    .spec-cell p { margin: 0; font-size: 0.86rem; color: var(--text-secondary); }

    /* Cards & Registry List */
    .grid { display: grid; gap: 14px; }
    .grid-3 { grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); }
    .grid-2 { grid-template-columns: repeat(auto-fill, minmax(360px, 1fr)); }
    .card {
      background: var(--surface); border: 1px solid var(--border); border-radius: 7px;
      padding: 18px; display: flex; flex-direction: column; gap: 8px;
      transition: border-color .12s;
    }
    a.card:hover { border-color: var(--border-strong); }
    .card h3 { margin: 0; font-size: 0.98rem; font-weight: 600; color: #fff; }
    .card p { margin: 0; font-size: 0.86rem; color: var(--text-secondary); }
    .meta-row {
      display: flex; align-items: center; justify-content: space-between;
      gap: 8px; flex-wrap: wrap; font-size: 0.77rem; color: var(--text-muted);
      font-family: var(--mono);
    }
    .tag {
      display: inline-flex; align-items: center; gap: 4px;
      padding: 2px 7px; border-radius: 4px; font-family: var(--mono);
      font-size: 0.72rem; border: 1px solid var(--border); color: var(--text-secondary);
      background: var(--surface-2);
    }
    .tag-official { border-color: rgba(34,197,94,0.35); color: #86efac; background: var(--green-dim); }
    .tag-active { border-color: #fff; color: #09090b; background: #fafafa; font-weight: 600; }

    /* Code & Forms */
    .codebox {
      background: #050507; border: 1px solid var(--border); border-radius: 6px;
      padding: 12px 14px; font-family: var(--mono); font-size: 0.81rem;
      color: #d4d4d8; overflow-x: auto;
    }
    .form-field { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
    .form-field label { font-size: 0.82rem; font-weight: 500; color: #d4d4d8; }
    .form-field input, .form-field select, .form-field textarea {
      background: #09090b; border: 1px solid var(--border-strong); border-radius: 6px;
      color: #fff; padding: 9px 11px; font-size: 0.88rem; font-family: inherit;
    }
    .form-field input:focus, .form-field select:focus, .form-field textarea:focus {
      outline: none; border-color: #a1a1aa;
    }
    .alert { padding: 10px 14px; border-radius: 6px; font-size: 0.86rem; margin-bottom: 14px; border: 1px solid var(--border); }
    .alert-ok { background: var(--green-dim); border-color: rgba(34,197,94,0.35); color: #86efac; }
    .alert-err { background: rgba(239,68,68,0.1); border-color: rgba(239,68,68,0.35); color: #fca5a5; }

    /* Footer */
    footer.site-footer {
      border-top: 1px solid var(--border); padding: 24px 0;
      font-size: 0.81rem; color: var(--text-muted);
    }
    .footer-inner { display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
    .footer-links { display: flex; gap: 18px; flex-wrap: wrap; }
    .footer-links a { color: var(--text-secondary); }
    .footer-links a:hover { color: #fff; }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <div class="header-left">
        <a href="/" class="brand">
          ${RIVO_LOGO_SVG}
          <span>RivoCP</span>
          <span class="brand-ver">v0.0.1</span>
        </a>
        <nav class="primary-nav">
          <a href="/" class="${nav === 'home' ? 'active' : ''}">Übersicht</a>
          <a href="/store" class="${nav === 'store' ? 'active' : ''}">ModuleStore</a>
          <a href="https://github.com/RivoCP/rivocp" target="_blank" rel="noopener">GitHub</a>
          <a href="${escapeHtml(opts.discordInvite)}" target="_blank" rel="noopener">Discord</a>
          <a href="https://donate.goover.dev" target="_blank" rel="noopener">Spenden</a>
        </nav>
      </div>
      ${authBlock}
    </div>
  </header>
  <main class="container">
    ${opts.body}
  </main>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div>RivoCP Project · Open-Source Linux Hosting Control Panel</div>
      <div class="footer-links">
        <a href="/store">ModuleStore</a>
        <a href="/api/v1/modules">JSON API</a>
        <a href="https://github.com/RivoCP" target="_blank" rel="noopener">GitHub</a>
        <a href="${escapeHtml(opts.discordInvite)}" target="_blank" rel="noopener">Discord</a>
      </div>
    </div>
  </footer>
</body>
</html>`;
}
