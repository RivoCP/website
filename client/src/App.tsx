import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  Code2,
  Copy,
  Cpu,
  Download,
  ExternalLink,
  FileCode2,
  GitBranch,
  Globe,
  LogOut,
  Mail,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Server,
  ShieldCheck,
  Star,
  Sun,
  Terminal,
  User as UserIcon,
} from 'lucide-react';
import { RivoLogo } from './components/Logo';
import { COPY, detectInitialLang, type Lang } from './lib/i18n';

interface MeUser {
  id: number;
  username: string;
  display_name: string;
  avatar_url: string;
  bio: string;
  github_url: string;
  website_url: string;
  role: string;
  badges: string[];
  created_at: string;
}

interface StoreModule {
  slug: string;
  name: string;
  type: string;
  category: string;
  version: string;
  min_rivocp_version: string;
  official: boolean;
  author_name: string;
  license: string;
  repository_url: string;
  summary: string;
  install_command: string;
  downloads: number;
  reviews?: Array<{
    id: number;
    rating: number;
    comment: string;
    created_at: string;
    username: string;
    display_name: string;
    avatar_url: string;
  }>;
}

const INSTALL_PRESETS = [
  {
    id: 'hybrid',
    label: 'Hybrid (NGINX + Apache2)',
    cmd: 'curl -fsSL https://raw.githubusercontent.com/RivoCP/autoinstaller/main/rivocp-ai.sh | sudo bash -s -- --use-hybrid',
  },
  {
    id: 'caddy',
    label: 'Caddy Auto-HTTPS',
    cmd: 'curl -fsSL https://raw.githubusercontent.com/RivoCP/autoinstaller/main/rivocp-ai.sh | sudo bash -s -- --use-caddy',
  },
  {
    id: 'nginx',
    label: 'NGINX Mainline',
    cmd: 'curl -fsSL https://raw.githubusercontent.com/RivoCP/autoinstaller/main/rivocp-ai.sh | sudo bash -s -- --use-nginx --nginx-repo=mainline',
  },
  {
    id: 'interactive',
    label: 'Interaktiver Wizard',
    cmd: 'curl -fsSL https://raw.githubusercontent.com/RivoCP/autoinstaller/main/rivocp-ai.sh | sudo bash',
  },
];

export function App() {
  const [path, setPath] = useState(() => window.location.pathname);
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [me, setMe] = useState<MeUser | null>(null);
  const [discordInvite, setDiscordInvite] = useState('https://discord.gg/rivocp');
  const [modules, setModules] = useState<StoreModule[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const t = (key: string) => COPY[lang][key] ?? COPY.de[key] ?? key;

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLang = () => {
    const next: Lang = lang === 'de' ? 'en' : 'de';
    setLang(next);
    try {
      localStorage.setItem('rivocp-lang', next);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const onPop = () => setPath(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    fetch('/api/v1/me')
      .then((r) => r.json() as Promise<{ user: MeUser | null; discord_invite_url?: string }>)
      .then((d) => {
        setMe(d.user ?? null);
        if (d.discord_invite_url) setDiscordInvite(d.discord_invite_url);
      })
      .catch(() => {});

    fetch('/api/v1/modules')
      .then((r) => r.json() as Promise<{ modules?: StoreModule[]; categories?: string[] }>)
      .then((d) => {
        setModules(d.modules ?? []);
        setCategories(d.categories ?? []);
      })
      .catch(() => {});
  }, []);

  const navigate = (to: string) => {
    if (to === path) return;
    window.history.pushState({}, '', to);
    setPath(to);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('rivocp-theme', next ? 'dark' : 'light');
  };

  const isStore = path === '/store' || path.startsWith('/store/');
  const isDocs = path === '/docs' || path.startsWith('/docs/');
  const isProfileEdit = path === '/profile/edit';
  const profileMatch = path.match(/^\/u\/([^/]+)$/);
  const storeSlugMatch = path.match(/^\/store\/([^/]+)$/);

  return (
    <div className="min-h-screen flex flex-col bg-white text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <RivoLogo size={28} />
              <span className="text-[15px] font-semibold tracking-tight">RivoCP</span>
              <span className="rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                v0.0.3
              </span>
            </button>

            <nav className="hidden md:flex items-center gap-6 text-sm">
              <button
                type="button"
                onClick={() => navigate('/')}
                className={`cursor-pointer transition ${
                  path === '/'
                    ? 'font-medium text-zinc-950 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {t('nav_overview')}
              </button>
              <button
                type="button"
                onClick={() => navigate('/store')}
                className={`cursor-pointer transition ${
                  isStore
                    ? 'font-medium text-zinc-950 dark:text-white'
                    : 'text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                {t('nav_store')}
              </button>
              <a
                href={`https://docs.rivocp.com/${lang}/`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition"
              >
                {t('nav_docs')} <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>
              <a
                href="https://github.com/RivoCP/rivocp"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>
              <a
                href={discordInvite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-white transition"
              >
                Discord <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLang}
              title={lang === 'de' ? 'Switch to English' : 'Auf Deutsch wechseln'}
              className="flex h-9 items-center justify-center rounded-lg border border-zinc-200 px-2.5 font-mono text-xs font-semibold text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900 dark:hover:text-white transition cursor-pointer"
            >
              {lang === 'de' ? 'DE' : 'EN'}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              title={dark ? t('nav_theme_light') : t('nav_theme_dark')}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white transition cursor-pointer"
            >
              {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {me ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => navigate(`/u/${me.username}`)}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 transition cursor-pointer"
                >
                  {me.avatar_url ? (
                    <img src={me.avatar_url} alt="" className="h-5 w-5 rounded-full object-cover" />
                  ) : (
                    <UserIcon className="h-4 w-4" />
                  )}
                  <span className="hidden sm:inline">{me.display_name}</span>
                </button>
                <form method="post" action="/auth/logout">
                  <button
                    type="submit"
                    title="Abmelden"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 dark:border-zinc-800 dark:hover:bg-zinc-900 dark:hover:text-white transition cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </form>
              </div>
            ) : (
              <a
                href="/auth/discord"
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-zinc-950 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>Discord Login</span>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {path === '/' && (
          <HomePage
            modules={modules}
            discordInvite={discordInvite}
            lang={lang}
            t={t}
            onNavigate={navigate}
          />
        )}
        {path === '/store' && (
          <StorePage
            modules={modules}
            categories={categories}
            me={me}
            onNavigate={navigate}
          />
        )}
        {path === '/store/submit' && (
          <SubmitModulePage
            categories={categories}
            me={me}
            onNavigate={navigate}
            onSubmitted={() => {
              fetch('/api/v1/modules')
                .then((r) => r.json() as Promise<{ modules?: StoreModule[] }>)
                .then((d) => setModules(d.modules ?? []))
                .catch(() => {});
            }}
          />
        )}
        {storeSlugMatch && path !== '/store/submit' && (
          <ModuleDetailPage
            slug={decodeURIComponent(storeSlugMatch[1])}
            me={me}
            onNavigate={navigate}
          />
        )}
        {isDocs && <DocsPage lang={lang} t={t} onNavigate={navigate} />}
        {isProfileEdit && <ProfileEditPage me={me} onNavigate={navigate} />}
        {profileMatch && (
          <ProfileViewPage
            username={decodeURIComponent(profileMatch[1])}
            me={me}
            onNavigate={navigate}
          />
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-zinc-200/80 py-10 dark:border-zinc-800/80">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-sm text-zinc-500 sm:flex-row sm:items-center dark:text-zinc-400">
          <div className="flex items-center gap-2.5">
            <RivoLogo size={20} />
            <span>{t('footer_tagline')}</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href={`https://docs.rivocp.com/${lang}/`} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 dark:hover:text-white">
              {t('nav_docs')}
            </a>
            <button type="button" onClick={() => navigate('/store')} className="hover:text-zinc-950 dark:hover:text-white cursor-pointer">
              ModuleStore
            </button>
            <a href="/api/v1/modules" className="hover:text-zinc-950 dark:hover:text-white">
              Store API
            </a>
            <a href="https://github.com/RivoCP" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 dark:hover:text-white">
              GitHub
            </a>
            <a href={discordInvite} target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 dark:hover:text-white">
              Discord
            </a>
            <a href="https://donate.goover.dev" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-950 dark:hover:text-white">
              Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HomePage({
  modules,
  discordInvite,
  lang,
  t,
  onNavigate,
}: {
  modules: StoreModule[];
  discordInvite: string;
  lang: Lang;
  t: (k: string) => string;
  onNavigate: (to: string) => void;
}) {
  const [presetId, setPresetId] = useState('hybrid');
  const [copied, setCopied] = useState(false);
  const [previewTab, setPreviewTab] = useState<'nodes' | 'caddy' | 'templates'>('nodes');

  const preset = INSTALL_PRESETS.find((p) => p.id === presetId) ?? INSTALL_PRESETS[0];

  const copyInstall = async () => {
    try {
      await navigator.clipboard.writeText(preset.cmd);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-16 sm:pt-24">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-[-0.035em] text-zinc-950 sm:text-6xl sm:leading-[1.06] dark:text-white">
            {t('hero_title_1')}
            <br />
            <span className="text-zinc-400 dark:text-zinc-500">{t('hero_title_2')}</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-400">
            {t('hero_desc')}
          </p>

          {/* Interactive Install Switcher */}
          <div className="mt-8 max-w-2xl rounded-xl border border-zinc-200 bg-zinc-50/70 p-2 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="flex flex-wrap gap-1 pb-2">
              {INSTALL_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    presetId === p.id
                      ? 'bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-white dark:ring-zinc-700'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 font-mono text-xs text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
              <div className="flex items-center gap-2 overflow-x-auto">
                <Terminal className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <code className="whitespace-nowrap">{preset.cmd}</code>
              </div>
              <button
                type="button"
                onClick={copyInstall}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[11px] font-sans font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? t('copied') : t('copy')}</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('/store')}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition cursor-pointer"
            >
              <span>{t('cta_store')}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={`https://docs.rivocp.com/${lang}/`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900 transition"
            >
              <span>{t('cta_docs')}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" />
            </a>
            <a
              href="https://github.com/RivoCP/rivocp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900 transition"
            >
              <span>{t('cta_github')}</span>
              <ExternalLink className="h-3.5 w-3.5 opacity-60" />
            </a>
            <a
              href={discordInvite}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:bg-zinc-900 transition"
            >
              <MessageSquare className="h-4 w-4 opacity-70" />
              <span>{t('cta_discord')}</span>
            </a>
          </div>
        </div>

        {/* Clean Interactive Panel Preview */}
        <div className="mt-14 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50/70 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 bg-white px-5 py-3 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="flex items-center gap-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              <span className="font-mono text-zinc-900 dark:text-zinc-100">web.node-01.rivocp.com:8080</span>
              <span className="hidden sm:inline">· rivocpd 0.0.3</span>
            </div>
            <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-900">
              {(
                [
                  ['nodes', t('tab_nodes')],
                  ['caddy', t('tab_caddy')],
                  ['templates', t('tab_templates')],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPreviewTab(key)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition cursor-pointer ${
                    previewTab === key
                      ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-6">
            {previewTab === 'nodes' && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { name: 'Webserver', detail: 'NGINX Mainline / Caddy HTTP/3', meta: '443/udp QUIC' },
                  { name: 'PHP-FPM', detail: 'Multi-PHP 8.1 – 8.5 Pools', meta: 'open_basedir' },
                  { name: 'Mail & GoBD', detail: 'Postfix · Dovecot · Rspamd', meta: 'TLS 1.3 · DKIM' },
                  { name: 'Docker Compose', detail: '14 Templates · S3 Backups', meta: 'Live Logs/Exec' },
                  { name: 'CrowdSec IPS', detail: 'nftables Bouncer · LAPI', meta: '127.0.0.1:8085' },
                  { name: 'AutoHeal', detail: 'rivocpd Native Watchdog', meta: '2-Lane Pool' },
                ].map((s) => (
                  <div
                    key={s.name}
                    className="rounded-xl border border-zinc-200/90 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{s.name}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        active
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">{s.detail}</p>
                    <div className="mt-3 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">{s.meta}</div>
                  </div>
                ))}
              </div>
            )}

            {previewTab === 'caddy' && (
              <pre className="overflow-x-auto rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs leading-relaxed text-zinc-800 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">
{`# Managed by RivoCP Go Agent (rivocpd) — Auto-HTTPS & HTTP/3 QUIC
app.example.org, www.app.example.org {
    root * /var/www/clients/client1/web1/web
    encode zstd gzip
    php_fastcgi unix//var/lib/php8.5-fpm/web1.sock
    file_server
}`}
              </pre>
            )}

            {previewTab === 'templates' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    Update-sichere conf-custom Overrides
                  </div>
                  <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    Bearbeite NGINX-, Caddy-, Apache2-, PHP-FPM-, Rspamd- und BIND9-Templates direkt im Panel
                    mit Live-Vorschau, Diff gegen das Original und automatischem Rollback bei Syntaxfehlern.
                  </p>
                </div>
                <div className="rounded-xl border border-zinc-200 bg-white p-4 font-mono text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-300">
                  <div>✓ nginx -t / caddy validate</div>
                  <div>✓ &lt;tmpl_if&gt; &amp; &lt;tmpl_var&gt; Validator</div>
                  <div>✓ Anti-3DES &amp; TLS 1.2/1.3 Guardrails</div>
                  <div>✓ 1-Klick Reset auf Standard</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="border-t border-zinc-200/80 py-20 dark:border-zinc-800/80">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t('cap_heading')}
            </h2>
            <p className="mt-3 text-zinc-600 dark:text-zinc-400">
              {t('cap_sub')}
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { icon: Globe, title: t('cap1_title'), desc: t('cap1_desc') },
              { icon: Cpu, title: t('cap2_title'), desc: t('cap2_desc') },
              { icon: Mail, title: t('cap3_title'), desc: t('cap3_desc') },
              { icon: Box, title: t('cap4_title'), desc: t('cap4_desc') },
              { icon: Terminal, title: t('cap5_title'), desc: t('cap5_desc') },
              { icon: ShieldCheck, title: t('cap6_title'), desc: t('cap6_desc') },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-zinc-200/90 bg-white p-6 transition hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-700"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured ModuleStore */}
      <section className="border-t border-zinc-200/80 bg-zinc-50/60 py-20 dark:border-zinc-800/80 dark:bg-zinc-900/20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{t('store_title')}</h2>
              <p className="mt-2 text-zinc-600 dark:text-zinc-400">
                {t('store_sub')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/store')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:bg-zinc-900 cursor-pointer"
            >
              <span>{t('store_all')} ({modules.length})</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {modules.slice(0, 6).map((m) => (
              <ModuleCard key={m.slug} mod={m} onClick={() => onNavigate(`/store/${m.slug}`)} />
            ))}
          </div>
        </div>
      </section>

      {/* Community / Discord CTA */}
      <section className="border-t border-zinc-200/80 py-20 dark:border-zinc-800/80">
        <div className="mx-auto max-w-6xl px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-zinc-200 bg-white p-8 sm:flex-row sm:items-center dark:border-zinc-800 dark:bg-zinc-900/40">
            <div className="max-w-xl">
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                Discord-Community &amp; Entwicklerprofile
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                Melde dich mit deinem Discord-Account an, erstelle dein Entwicklerprofil, bewerte Module und reiche eigene RivoCP-Erweiterungen direkt im ModuleStore ein.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href="/auth/discord"
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition"
              >
                <MessageSquare className="h-4 w-4" />
                <span>Mit Discord anmelden</span>
              </a>
              <a
                href={discordInvite}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 px-4 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900 transition"
              >
                <span>Discord-Server</span>
                <ArrowUpRight className="h-4 w-4 opacity-60" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function ModuleCard({ mod, onClick }: { mod: StoreModule; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col rounded-xl border border-zinc-200/90 bg-white p-5 text-left transition hover:border-zinc-300 hover:shadow-xs dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-700 cursor-pointer"
    >
      <div className="flex w-full items-center justify-between gap-2">
        <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {mod.category}
        </span>
        <span className="font-mono text-xs text-zinc-400">v{mod.version}</span>
      </div>
      <div className="mt-3 flex items-center gap-2">
        <h3 className="text-base font-semibold text-zinc-950 dark:text-white">{mod.name}</h3>
        {mod.official && (
          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            Offiziell
          </span>
        )}
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">{mod.summary}</p>
      <div className="mt-4 flex w-full items-center justify-between border-t border-zinc-100 pt-3 text-xs text-zinc-500 dark:border-zinc-800/80 dark:text-zinc-400">
        <span>{mod.author_name}</span>
        <span className="inline-flex items-center gap-1 font-mono">
          <Download className="h-3 w-3" />
          {mod.downloads.toLocaleString('de-DE')}
        </span>
      </div>
    </button>
  );
}

function StorePage({
  modules,
  categories,
  me,
  onNavigate,
}: {
  modules: StoreModule[];
  categories: string[];
  me: MeUser | null;
  onNavigate: (to: string) => void;
}) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('');

  const filtered = modules.filter((m) => {
    if (selectedCat && m.category !== selectedCat) return false;
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      m.name.toLowerCase().includes(q) ||
      m.summary.toLowerCase().includes(q) ||
      m.slug.toLowerCase().includes(q)
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-6 dark:border-zinc-800">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ModuleStore</h1>
          <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
            Offizielle und Community-Module, Addons &amp; Themes für RivoCP.
          </p>
        </div>
        {me ? (
          <button
            type="button"
            onClick={() => onNavigate('/store/submit')}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Modul einreichen</span>
          </button>
        ) : (
          <a
            href="/auth/discord"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-zinc-950 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition"
          >
            <Plus className="h-4 w-4" />
            <span>Anmelden &amp; einreichen</span>
          </a>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Module suchen (z. B. Docker, Caddy, Backup, CrowdSec)..."
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white pr-4 pl-10 text-sm outline-none focus:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-950 dark:focus:border-zinc-600"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedCat('')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
            selectedCat === ''
              ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
              : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
          }`}
        >
          Alle ({modules.length})
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCat(cat)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
              selectedCat === cat
                ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((m) => (
          <ModuleCard key={m.slug} mod={m} onClick={() => onNavigate(`/store/${m.slug}`)} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full rounded-xl border border-zinc-200 p-8 text-center text-sm text-zinc-500 dark:border-zinc-800">
            Keine Module für diese Suche gefunden.
          </div>
        )}
      </div>
    </div>
  );
}

function ModuleDetailPage({
  slug,
  me,
  onNavigate,
}: {
  slug: string;
  me: MeUser | null;
  onNavigate: (to: string) => void;
}) {
  const [mod, setMod] = useState<StoreModule | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMsg, setReviewMsg] = useState('');

  const load = () => {
    setLoading(true);
    fetch(`/api/v1/modules/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? (r.json() as Promise<StoreModule>) : Promise.resolve(null)))
      .then((d) => {
        setMod(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(load, [slug]);

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/v1/modules/${encodeURIComponent(slug)}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating, comment }),
    });
    if (res.ok) {
      setComment('');
      setReviewMsg('Bewertung gespeichert.');
      load();
    }
  };

  if (loading) {
    return <div className="mx-auto max-w-4xl px-6 py-16 text-sm text-zinc-500">Lade Modul…</div>;
  }
  if (!mod) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-16">
        <p className="text-sm text-zinc-500">Modul nicht gefunden.</p>
        <button type="button" onClick={() => onNavigate('/store')} className="mt-4 text-sm font-medium underline cursor-pointer">
          Zurück zum ModuleStore
        </button>
      </div>
    );
  }

  const installCmd = mod.install_command || `rivocp-module install ${mod.slug}`;
  const reviews = mod.reviews ?? [];

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <button
        type="button"
        onClick={() => onNavigate('/store')}
        className="mb-6 text-sm text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
      >
        ← Zurück zum ModuleStore
      </button>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900">
              {mod.category}
            </span>
            {mod.official && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                Offizielles RivoCP Modul
              </span>
            )}
            <span className="font-mono text-xs text-zinc-500">{mod.license}</span>
          </div>
          <span className="font-mono text-xs text-zinc-500">
            v{mod.version} · {mod.downloads.toLocaleString('de-DE')} Installs
          </span>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight">{mod.name}</h1>
        <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">{mod.summary}</p>

        <div className="mt-6">
          <div className="mb-2 text-xs font-medium text-zinc-500">Installation</div>
          <div className="flex items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 font-mono text-xs dark:border-zinc-800 dark:bg-zinc-900">
            <code className="overflow-x-auto whitespace-nowrap">{installCmd}</code>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(installCmd);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1 font-sans text-xs font-medium dark:border-zinc-700 dark:bg-zinc-950 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Kopiert' : 'Kopieren'}</span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
          <a
            href={mod.repository_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-950 px-4 py-2 font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Code2 className="h-4 w-4" />
            <span>Quellcode auf GitHub</span>
          </a>
          <span className="text-zinc-500">
            Autor: <strong className="text-zinc-900 dark:text-zinc-100">{mod.author_name}</strong> · Min. RivoCP{' '}
            {mod.min_rivocp_version}
          </span>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-10">
        <h2 className="text-lg font-semibold">Bewertungen ({reviews.length})</h2>
        <div className="mt-4 space-y-3">
          {reviews.map((r) => (
            <div key={r.id} className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950">
              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  onClick={() => onNavigate(`/u/${r.username}`)}
                  className="font-medium hover:underline cursor-pointer"
                >
                  {r.display_name || r.username}
                </button>
                <span className="inline-flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: r.rating }).map((_, idx) => (
                    <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </span>
              </div>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{r.comment}</p>
            </div>
          ))}
          {reviews.length === 0 && (
            <p className="text-sm text-zinc-500">Noch keine Bewertungen vorhanden.</p>
          )}
        </div>

        {me ? (
          <form onSubmit={submitReview} className="mt-6 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <h3 className="text-sm font-semibold">Eigene Bewertung schreiben</h3>
            {reviewMsg && <p className="mt-2 text-xs text-emerald-600">{reviewMsg}</p>}
            <div className="mt-3 flex flex-col gap-3">
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              >
                <option value={5}>5 Sterne — Ausgezeichnet</option>
                <option value={4}>4 Sterne — Sehr gut</option>
                <option value={3}>3 Sterne — Solide</option>
                <option value={2}>2 Sterne — Ausbaufähig</option>
                <option value={1}>1 Stern — Problematisch</option>
              </select>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Wie läuft das Modul auf deinem Server?"
                className="rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
              />
              <div>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 cursor-pointer"
                >
                  Bewertung speichern
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-5 text-sm dark:border-zinc-800 dark:bg-zinc-900/40">
            <a href="/auth/discord" className="font-medium underline">
              Mit Discord anmelden
            </a>
            , um dieses Modul zu bewerten.
          </div>
        )}
      </div>
    </div>
  );
}

function SubmitModulePage({
  categories,
  me,
  onNavigate,
  onSubmitted,
}: {
  categories: string[];
  me: MeUser | null;
  onNavigate: (to: string) => void;
  onSubmitted: () => void;
}) {
  const [name, setName] = useState('');
  const [type, setType] = useState('module');
  const [category, setCategory] = useState(categories[0] || 'System');
  const [version, setVersion] = useState('0.1.0');
  const [license, setLicense] = useState('MIT');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [installCommand, setInstallCommand] = useState('');
  const [error, setError] = useState('');
  const [okMsg, setOkMsg] = useState('');

  if (!me) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <h1 className="text-2xl font-bold">Anmeldung erforderlich</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
          Melde dich mit Discord an, um ein Modul im RivoCP ModuleStore einzureichen.
        </p>
        <a
          href="/auth/discord"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
        >
          Mit Discord anmelden
        </a>
      </div>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setOkMsg('');
    const res = await fetch('/api/v1/modules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        type,
        category,
        version,
        license,
        repository_url: repositoryUrl,
        summary,
        install_command: installCommand,
      }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string; status?: string };
    if (!res.ok) {
      setError(data.error || 'Einreichung fehlgeschlagen.');
      return;
    }
    onSubmitted();
    setOkMsg(
      data.status === 'approved'
        ? 'Modul veröffentlicht!'
        : 'Modul erfolgreich zur Prüfung eingereicht (Discord-Benachrichtigung gesendet).'
    );
    setName('');
    setRepositoryUrl('');
    setSummary('');
    setInstallCommand('');
  };

  return (
    <div className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-2xl font-bold tracking-tight">Neues Modul einreichen</h1>
      <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
        Teile dein RivoCP-Modul, Addon oder Theme mit der Community.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {error}
        </div>
      )}
      {okMsg && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          {okMsg}
        </div>
      )}

      <form onSubmit={submit} className="mt-6 space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Modul-Name</label>
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="z. B. Cloudflare Tunnel Manager"
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Typ</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              <option value="module">Panel-Modul</option>
              <option value="addon">Server-Addon</option>
              <option value="theme">Theme</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Kategorie</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
              {(categories.length ? categories : ['System', 'Database', 'Containers', 'Security']).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Version</label>
            <input
              required
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Lizenz</label>
            <input
              required
              value={license}
              onChange={(e) => setLicense(e.target.value)}
              className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">GitHub Repository (https://...)</label>
          <input
            required
            type="url"
            value={repositoryUrl}
            onChange={(e) => setRepositoryUrl(e.target.value)}
            placeholder="https://github.com/owner/rivocp-module"
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Kurzbeschreibung</label>
          <textarea
            required
            rows={3}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">Installationsbefehl (optional)</label>
          <input
            value={installCommand}
            onChange={(e) => setInstallCommand(e.target.value)}
            placeholder="rivocp-module install mein-modul"
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 font-mono text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 cursor-pointer"
          >
            Zur Prüfung einreichen
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/store')}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium dark:border-zinc-800 cursor-pointer"
          >
            Abbrechen
          </button>
        </div>
      </form>
    </div>
  );
}

function ProfileViewPage({
  username,
  me,
  onNavigate,
}: {
  username: string;
  me: MeUser | null;
  onNavigate: (to: string) => void;
}) {
  const [data, setData] = useState<{ profile: MeUser; modules: StoreModule[] } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/v1/users/${encodeURIComponent(username)}`)
      .then((r) => (r.ok ? (r.json() as Promise<{ profile: MeUser; modules: StoreModule[] }>) : Promise.resolve(null)))
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [username]);

  if (loading) return <div className="mx-auto max-w-5xl px-6 py-16 text-sm text-zinc-500">Lade Profil…</div>;
  if (!data) return <div className="mx-auto max-w-5xl px-6 py-16 text-sm text-zinc-500">Profil nicht gefunden.</div>;

  const { profile, modules } = data;
  const isOwner = me?.username === profile.username;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-center gap-6 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        {profile.avatar_url && (
          <img src={profile.avatar_url} alt={profile.display_name} className="h-20 w-20 rounded-2xl object-cover" />
        )}
        <div className="flex-1 min-w-[220px]">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">{profile.display_name}</h1>
            <span className="font-mono text-sm text-zinc-500">@{profile.username}</span>
            {profile.badges.map((b) => (
              <span key={b} className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                {b}
              </span>
            ))}
          </div>
          {profile.bio && <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{profile.bio}</p>}
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-zinc-500">
            {profile.github_url && (
              <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="underline">
                GitHub
              </a>
            )}
            {profile.website_url && (
              <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="underline">
                Website
              </a>
            )}
            <span>Dabei seit {profile.created_at.slice(0, 10)}</span>
          </div>
        </div>
        {isOwner && (
          <button
            type="button"
            onClick={() => onNavigate('/profile/edit')}
            className="rounded-lg border border-zinc-200 px-3.5 py-2 text-sm font-medium hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900 cursor-pointer"
          >
            Profil bearbeiten
          </button>
        )}
      </div>

      <h2 className="mt-10 text-lg font-semibold">Veröffentlichte Module ({modules.length})</h2>
      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((m) => (
          <ModuleCard key={m.slug} mod={m} onClick={() => onNavigate(`/store/${m.slug}`)} />
        ))}
        {modules.length === 0 && (
          <div className="col-span-full rounded-xl border border-zinc-200 p-6 text-sm text-zinc-500 dark:border-zinc-800">
            Noch keine veröffentlichten Module.
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileEditPage({ me, onNavigate }: { me: MeUser | null; onNavigate: (to: string) => void }) {
  const [displayName, setDisplayName] = useState(me?.display_name ?? '');
  const [bio, setBio] = useState(me?.bio ?? '');
  const [githubUrl, setGithubUrl] = useState(me?.github_url ?? '');
  const [websiteUrl, setWebsiteUrl] = useState(me?.website_url ?? '');
  const [saved, setSaved] = useState(false);

  if (!me) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16 text-center">
        <a href="/auth/discord" className="underline">
          Mit Discord anmelden
        </a>
      </div>
    );
  }

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/v1/profile', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        display_name: displayName,
        bio,
        github_url: githubUrl,
        website_url: websiteUrl,
      }),
    });
    if (res.ok) setSaved(true);
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-12">
      <h1 className="text-2xl font-bold tracking-tight">Profil bearbeiten</h1>
      {saved && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          Profil gespeichert.
        </div>
      )}
      <form onSubmit={save} className="mt-6 space-y-4 rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-950">
        <div>
          <label className="block text-xs font-medium">Anzeigename</label>
          <input
            required
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium">Bio</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="mt-1 w-full rounded-lg border border-zinc-200 bg-white p-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium">GitHub URL (https://...)</label>
          <input
            type="url"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div>
          <label className="block text-xs font-medium">Website URL (https://...)</label>
          <input
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            className="mt-1 h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm dark:border-zinc-800 dark:bg-zinc-900"
          />
        </div>
        <div className="flex gap-3 pt-2">
          <button
            type="submit"
            className="rounded-lg bg-zinc-950 px-4 py-2 text-sm font-medium text-white dark:bg-white dark:text-zinc-950 cursor-pointer"
          >
            Speichern
          </button>
          <button
            type="button"
            onClick={() => onNavigate(`/u/${me.username}`)}
            className="rounded-lg border border-zinc-200 px-4 py-2 text-sm font-medium dark:border-zinc-800 cursor-pointer"
          >
            Zurück
          </button>
        </div>
      </form>
    </div>
  );
}

function DocsPage({ lang, t, onNavigate }: { lang: Lang; t: (k: string) => string; onNavigate: (to: string) => void }) {
  return (
    <div className="mx-auto max-w-4xl px-6 py-14 space-y-12">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-xs text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
          {t('docs_badge')}
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{t('docs_title')}</h1>
        <p className="mt-3 text-zinc-600 dark:text-zinc-400">
          {t('docs_sub')}
        </p>
        <div className="mt-4">
          <a
            href={`https://docs.rivocp.com/${lang}/`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-zinc-950"
          >
            <span>{t('docs_full_cta')}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">1. Voraussetzungen</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm">
          {[
            { label: 'Betriebssystem', value: 'Debian 12 / 13 oder Ubuntu 24.04 / 26.04 LTS (64-bit)' },
            { label: 'Ressourcen', value: 'Min. 2 vCPU · 2 GB RAM (4 GB empfohlen mit Docker & Mail)' },
            { label: 'Lizenz', value: '100% Open Source unter GNU AGPL-3.0-or-later' },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{item.label}</div>
              <div className="mt-1.5 text-zinc-800 dark:text-zinc-200">{item.value}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">2. Installation (AutoInstaller)</h2>
        <div className="space-y-3">
          {INSTALL_PRESETS.map((p) => (
            <div key={p.id} className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
              <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">{p.label}</div>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-xs text-emerald-300">
                {p.cmd}
              </pre>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold">3. Architektur &amp; Ports</h2>
        <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/60">
              <tr>
                <th className="px-4 py-2.5">Komponente</th>
                <th className="px-4 py-2.5">Port / Bind</th>
                <th className="px-4 py-2.5">Aufgabe</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-xs">
              <tr>
                <td className="px-4 py-2.5 font-semibold">RivoCP Panel (Laravel 13 + Filament 5)</td>
                <td className="px-4 py-2.5 font-mono">:8080 (HTTPS)</td>
                <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">Modulare Web-Oberfläche, OpenAPI 3.1, Rollen &amp; Quotas</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold">Go-Agent (rivocpd)</td>
                <td className="px-4 py-2.5 font-mono">systemd / sys_datalog</td>
                <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">Echtzeit-Provisionierung, AutoHeal, 1-Klick-Apps, Staging &amp; Backups</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold">Web-SSH PTY Server</td>
                <td className="px-4 py-2.5 font-mono">127.0.0.1:8095</td>
                <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">Interaktives xterm.js Terminal mit 45s Single-Use HMAC-Tokens</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-semibold">Webserver (NGINX / Caddy / Apache2)</td>
                <td className="px-4 py-2.5 font-mono">80, 443/tcp, 443/udp</td>
                <td className="px-4 py-2.5 text-zinc-600 dark:text-zinc-400">HTTP/3 QUIC, Auto-HTTPS (Caddy) oder acme.sh, Multi-PHP 8.1–8.5</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          onClick={() => onNavigate('/store')}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-zinc-950 px-4 text-sm font-medium text-white dark:bg-white dark:text-zinc-950 cursor-pointer"
        >
          <span>ModuleStore ansehen</span>
          <ArrowRight className="h-4 w-4" />
        </button>
        <a
          href="https://github.com/RivoCP/rivocp"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 px-4 text-sm font-medium dark:border-zinc-800"
        >
          <span>GitHub Dokumentation</span>
          <ExternalLink className="h-3.5 w-3.5 opacity-60" />
        </a>
      </div>
    </div>
  );
}
