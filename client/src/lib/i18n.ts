export type Lang = 'de' | 'en';

export function detectInitialLang(): Lang {
  try {
    const saved = localStorage.getItem('rivocp-lang');
    if (saved === 'de' || saved === 'en') return saved;
  } catch {
    // ignore storage errors
  }
  if (typeof navigator !== 'undefined') {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
    for (const l of langs) {
      if (String(l).toLowerCase().startsWith('de')) return 'de';
      if (String(l).toLowerCase().startsWith('en')) return 'en';
    }
  }
  return 'en';
}

export const COPY: Record<Lang, Record<string, string>> = {
  de: {
    nav_overview: 'Übersicht',
    nav_store: 'ModuleStore',
    nav_docs: 'Dokumentation',
    nav_theme_light: 'Helles Design',
    nav_theme_dark: 'Dunkles Design',
    nav_logout: 'Abmelden',
    nav_discord_login: 'Discord Login',
    footer_tagline: 'RivoCP Project · Moderner Open-Source ISPConfig 3 Fork (AGPL-3.0)',
    hero_title_1: 'Modernes Linux Hosting.',
    hero_title_2: 'Modular, schnell, DSGVO-konform.',
    hero_desc:
      'Als moderner Open-Source-Fork von ISPConfig 3 verbindet RivoCP das bewährte Multi-Server-Fundament mit einem neuen Laravel 13 + Filament 5 Panel und einem nativen Go-Daemon (rivocpd) — für NGINX Mainline, Caddy Auto-HTTPS, Apache2, Enterprise-Mail, Docker, 1-Klick-Apps und Web-SSH.',
    copy: 'Kopieren',
    copied: 'Kopiert',
    cta_store: 'ModuleStore entdecken',
    cta_docs: 'Dokumentation lesen',
    cta_github: 'GitHub Repository',
    cta_discord: 'Discord Community',
    tab_nodes: 'Live-Dienste',
    tab_caddy: 'Caddy / HTTP/3',
    tab_templates: 'Template-Editor',
    cap_heading: 'Alles, was ein modernes Hosting-Cluster braucht.',
    cap_sub:
      'Entstanden aus der Unzufriedenheit über die stockende Weiterentwicklung von ISPConfig und die vielen uneinheitlichen Einzelprojekte — RivoCP bringt Panel, Go-Agent, AutoInstaller, Docker, Docs und ModuleStore endlich aus einem Guss zusammen, offen und ohne versteckte Lizenzgebühren.',
    cap1_title: 'NGINX, Caddy & Apache2',
    cap1_desc: 'Offizielle nginx.org Mainline/Stable-Pakete, natives Caddy Auto-HTTPS ohne acme.sh-Konflikte, FastCGI Page-Cache, IP/Bot-Blocker & HTTP/3 QUIC.',
    cap2_title: 'Zero-Dependency Go Agent',
    cap2_desc: 'rivocpd verarbeitet Änderungen in Echtzeit statt über langsame Cronjobs — inkl. AutoHeal, Live-Job-Drawer und Telemetrie.',
    cap3_title: 'Enterprise E-Mail & Webmail-Switch',
    cap3_desc: 'Postfix, Dovecot, Rspamd-Quarantäne, App-Passwörter, Temp-Aliasse, IMAP-Sync, GoBD-Archiv & 1-Klick-Switch (SnappyMail / Roundcube / SOGo + Addons).',
    cap4_title: 'Docker Workspace & 1-Klick Apps',
    cap4_desc: '4-Tab Docker-Workspace (Engine-Telemetrie, Stacks, Container, Images) plus 14 kuratierte 1-Klick PHP-Apps direkt aus RivoCP/registry.',
    cap5_title: 'Web-SSH Terminal, Staging & Worker',
    cap5_desc: 'Interaktives xterm.js PTY-Terminal (Admin & Website-Sandbox), 1-Klick Staging mit Live-Sync, systemd-Worker & Hosting-Tarife.',
    cap6_title: 'Server Ops, Hardening & DSGVO',
    cap6_desc: '1-Klick PHP-Extensions & php.ini, visuelles UFW & SSH-Hardening, Prozess-/Port-Monitor, CrowdSec IPS, TLS 1.2/1.3 & AGPL-3.0.',
    store_title: 'ModuleStore',
    store_sub: 'Offizielle & Community-Module — per Web durchsuchbar und direkt über die Store-API im Panel installierbar.',
    store_all: 'Alle Module',
    community_title: 'Discord-Community & Entwicklerprofile',
    community_desc: 'Melde dich per Discord an, richte dein Entwicklerprofil ein, bewerte Module oder reiche eigene RivoCP-Erweiterungen ein.',
    docs_badge: 'Dokumentation · v0.0.3',
    docs_title: 'Docs & Quickstart',
    docs_sub: 'Alles für den schnellen Einstieg mit RivoCP auf Debian 12/13 oder Ubuntu 24.04/26.04 LTS — von der 1-Zeilen-Installation bis zur Multi-Server-Architektur.',
    docs_req: '1. Voraussetzungen',
    docs_install: '2. Installation (AutoInstaller)',
    docs_arch: '3. Architektur & Ports',
    docs_full_cta: 'Vollständige Docs auf docs.rivocp.com öffnen',
  },
  en: {
    nav_overview: 'Overview',
    nav_store: 'ModuleStore',
    nav_docs: 'Documentation',
    nav_theme_light: 'Light theme',
    nav_theme_dark: 'Dark theme',
    nav_logout: 'Sign out',
    nav_discord_login: 'Discord Login',
    footer_tagline: 'RivoCP Project · Modern Open-Source ISPConfig 3 Fork (AGPL-3.0)',
    hero_title_1: 'Modern Linux Hosting.',
    hero_title_2: 'Modular, fast, GDPR-compliant.',
    hero_desc:
      'As a modern open-source fork of ISPConfig 3, RivoCP combines the battle-tested multi-server foundation with a brand-new Laravel 13 + Filament 5 panel and a native Go daemon (rivocpd) — for NGINX Mainline, Caddy Auto-HTTPS, Apache2, Enterprise Mail, Docker, 1-Click Apps, and Web-SSH.',
    copy: 'Copy',
    copied: 'Copied',
    cta_store: 'Explore ModuleStore',
    cta_docs: 'Read Documentation',
    cta_github: 'GitHub Repository',
    cta_discord: 'Discord Community',
    tab_nodes: 'Live Services',
    tab_caddy: 'Caddy / HTTP/3',
    tab_templates: 'Template Editor',
    cap_heading: 'Everything a modern hosting cluster needs.',
    cap_sub:
      'Born out of frustration with stagnant legacy control panel development and fragmented side-projects — RivoCP unites Panel, Go Agent, AutoInstaller, Docker, Docs, and ModuleStore into one cohesive, open-source platform without hidden license fees.',
    cap1_title: 'NGINX, Caddy & Apache2',
    cap1_desc: 'Official nginx.org Mainline/Stable packages, native Caddy Auto-HTTPS without acme.sh conflicts, FastCGI Page Cache, IP/Bot Blocker & HTTP/3 QUIC.',
    cap2_title: 'Zero-Dependency Go Agent',
    cap2_desc: 'rivocpd processes changes in real time instead of slow cron polling — including AutoHeal, live job status drawer, and telemetry.',
    cap3_title: 'Enterprise Mail & Webmail Switch',
    cap3_desc: 'Postfix, Dovecot, Rspamd Quarantine, App Passwords, Temp Aliases, IMAP Sync, compliance archiving & 1-click switch (SnappyMail / Roundcube / SOGo + addons).',
    cap4_title: 'Docker Workspace & 1-Click Apps',
    cap4_desc: '4-tab Docker workspace (engine telemetry, stacks, containers, images) plus 14 curated 1-click PHP apps powered by RivoCP/registry.',
    cap5_title: 'Web-SSH Terminal, Staging & Workers',
    cap5_desc: 'Interactive xterm.js PTY terminal (Admin & website sandbox), 1-click staging with live sync, systemd workers & hosting plans.',
    cap6_title: 'Server Ops, Hardening & GDPR',
    cap6_desc: '1-click PHP extensions & php.ini, visual UFW & SSH hardening, process/port monitor, CrowdSec IPS, TLS 1.2/1.3 & AGPL-3.0.',
    store_title: 'ModuleStore',
    store_sub: 'Official & community modules — browse online and install directly via the Store API inside your RivoCP panel.',
    store_all: 'All Modules',
    community_title: 'Discord Community & Developer Profiles',
    community_desc: 'Sign in with Discord, set up your developer profile, review modules, or submit your own RivoCP extensions.',
    docs_badge: 'Documentation · v0.0.3',
    docs_title: 'Docs & Quickstart',
    docs_sub: 'Everything you need to get started with RivoCP on Debian 12/13 or Ubuntu 24.04/26.04 LTS — from 1-line installation to multi-server architecture.',
    docs_req: '1. Requirements',
    docs_install: '2. Installation (AutoInstaller)',
    docs_arch: '3. Architecture & Ports',
    docs_full_cta: 'Open full documentation at docs.rivocp.com',
  },
};
