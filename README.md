<div align="center">
  <img src=".github/assets/social-banner.png" alt="RivoCP Website Banner" width="100%" />

  # RivoCP Website (`rivocp.com`)

  **Offizielle Website, Discord Community Hub, Entwicklerprofile & ModuleStore für RivoCP**

  [![CI](https://github.com/RivoCP/website/actions/workflows/ci.yml/badge.svg)](https://github.com/RivoCP/website/actions/workflows/ci.yml)
  [![Deploy](https://github.com/RivoCP/website/actions/workflows/deploy.yml/badge.svg)](https://github.com/RivoCP/website/actions/workflows/deploy.yml)
  [![Cloudflare Workers](https://img.shields.io/badge/Hosting-Cloudflare%20Workers%20%2B%20D1%20(Free%20Tier)-f38020?logo=cloudflare&logoColor=white)](https://rivocp.com)
  [![License](https://img.shields.io/badge/License-AGPL--3.0-blue.svg)](LICENSE)
  [![Support](https://img.shields.io/badge/Support-donate.goover.dev-ff69b4?logo=ko-fi&logoColor=white)](https://donate.goover.dev)
</div>

---

## ✨ Features
- **100% Free-Tier Cloudflare Workers + D1 (SQLite):** Globales Edge-Hosting unter `https://rivocp.com` mit Auto-HTTPS, HTTP/3 QUIC und Zero Cold-Start.
- **Discord OAuth2 Integration:** Login via Discord (`/auth/discord`), CSRF-geschützter OAuth2-Flow, signierte HMAC-SHA256-Sessions und automatische Discord-Webhook-Meldungen bei neuen ModuleStore-Einreichungen.
- **Benutzer- & Entwicklerprofile (`/u/:username`, `/profile/edit`):** Discord-Avatar, Badges, Bio, GitHub/Website-Links und Übersicht veröffentlichter Module.
- **ModuleStore (`/store`, `/store/:slug`, `/store/submit`, `/api/v1/modules`):** Durchsuchbarer Store für offizielle & Community-Module/Addons/Themes inkl. Sterne-Bewertungen, 1-Klick-Installationsbefehl und öffentlicher JSON-API für RivoCP-Panels.
- **100% DSGVO-konform:** Keine externen Font-/JS-CDNs, strenge CSP & HTTP-Security-Header.

## 🚀 Lokale Entwicklung & Deployment

```bash
npm install
npm run db:migrate:local
npm run dev
```

### Cloudflare Free-Tier Deployment (einmalig)
1. D1-Datenbank anlegen:
   ```bash
   npx wrangler d1 create rivocp-website-db
   ```
   und die `database_id` in `wrangler.jsonc` eintragen.
2. Secrets setzen:
   ```bash
   npx wrangler secret put SESSION_SECRET
   npx wrangler secret put DISCORD_CLIENT_ID
   npx wrangler secret put DISCORD_CLIENT_SECRET
   npx wrangler secret put DISCORD_WEBHOOK_URL
   ```
3. GitHub Repository Secrets für automatisches Deploy auf `main`:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`

## 📚 RivoCP Ökosystem
- **Core & Panel:** [RivoCP/rivocp](https://github.com/RivoCP/rivocp)
- **Go Node Agent (`rivocpd`):** [RivoCP/agent](https://github.com/RivoCP/agent)
- **AutoInstaller:** [RivoCP/autoinstaller](https://github.com/RivoCP/autoinstaller)
- **Docker:** [RivoCP/docker](https://github.com/RivoCP/docker)
- **Registry:** [RivoCP/registry](https://github.com/RivoCP/registry)
- **Mitwirkende:** [CONTRIBUTORS.md](CONTRIBUTORS.md) · **Changelog:** [CHANGELOG.md](CHANGELOG.md)
