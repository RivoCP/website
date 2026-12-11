# Changelog

All notable changes to **RivoCP Website (`rivocp.com`)** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Browser-Based DE/EN Internationalization (`client/src/lib/i18n.ts`, `client/src/App.tsx`):** Automatic browser language detection (`navigator.languages` / `navigator.language`, `de` for German browsers and `en` otherwise) with persistent `DE | EN` topbar toggle, `<html lang>` sync, and direct links to `https://docs.rivocp.com/{de,en}/`.

## [0.0.3] - 2026-12-11

### Added
- **Docs & Quickstart Page (`/docs`):** Added dedicated documentation & quickstart guide covering OS requirements, 1-line installer presets, architecture & port overview (`:8080`, `rivocpd`, `127.0.0.1:8095` Web-SSH PTY, HTTP/3 QUIC), and updated landing page highlights for `v0.0.3`.

### Changed
- **Licensing (`LICENSE`, `package.json`, `README.md`, `client/src/App.tsx`):** Switched `RivoCP/website` and site footer license attribution to **GNU Affero General Public License v3.0 or later (`AGPL-3.0-or-later`)**.
- Added clear **ISPConfig 3 Fork (BSD-3-Clause)** attribution in the Hero description, `<meta name="description">`, and site footer on `rivocp.com`, refined the project motivation copy, and removed the redundant Hero status pill badge.
- **React 19 + Tailwind CSS v4 + Lucide Ultra-Clean Light/Dark SPA (`client/`, `vite.config.ts`, `wrangler.jsonc`, `src/index.ts`):** Upgraded `rivocp.com` to a modern Vite + React 19 + Tailwind CSS v4 frontend served via Cloudflare Workers Static Assets (`dist/client`) with self-hosted `@fontsource/inter` & `@fontsource/jetbrains-mono` (100% DSGVO), Light/Dark theme toggle, interactive install-command switcher (Hybrid / Caddy / NGINX Mainline / Wizard) with 1-click copy, interactive panel preview, live-search ModuleStore, Discord OAuth2 profiles, and full JSON API (`/api/v1/*`).

### Added
- Initial `0.0.1` architecture for **rivocp.com** on **Cloudflare Workers (Free Tier) + Cloudflare D1 + Hono**:
  - **Landingpage (`/`)** with RivoCP feature overview, 1-click installer command, featured modules, and Discord community banner (100% DSGVO-compliant, zero external CDNs).
  - **Discord OAuth2 Authentication (`/auth/discord`, `/auth/discord/callback`, `/auth/logout`)** with CSRF `state` verification, HMAC-SHA256 `HttpOnly` sessions, and optional Discord webhook notifications for new module submissions.
  - **User & Developer Profiles (`/u/:username`, `/profile/edit`)** with Discord avatars, badges, bio, HTTPS-validated GitHub/website links, and published modules list.
  - **ModuleStore (`/store`, `/store/:slug`, `/store/submit`, `/api/v1/modules`)** pre-seeded with official RivoCP modules, category & search filters, 1-click install commands, star ratings/reviews, community submission workflow, and public JSON API for RivoCP panels.
  - Automated CI/CD via GitHub Actions (`.github/workflows/ci.yml` & `.github/workflows/deploy.yml`).
  - Provisioned production Cloudflare D1 database `rivocp-website-db` in `WEUR` (Western Europe) and applied initial schema + 8 official modules.
