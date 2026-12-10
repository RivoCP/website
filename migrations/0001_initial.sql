-- RivoCP Website (rivocp.com) — Initial D1 Schema (Users, Profiles, ModuleStore, Reviews)

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    discord_id TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    avatar_url TEXT DEFAULT '',
    bio TEXT DEFAULT '',
    github_url TEXT DEFAULT '',
    website_url TEXT DEFAULT '',
    role TEXT NOT NULL DEFAULT 'member', -- member | moderator | admin
    badges_json TEXT NOT NULL DEFAULT '["Community"]',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS modules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'module', -- module | addon | theme
    category TEXT NOT NULL DEFAULT 'General',
    version TEXT NOT NULL DEFAULT '0.1.0',
    min_rivocp_version TEXT NOT NULL DEFAULT '0.0.1',
    official INTEGER NOT NULL DEFAULT 0,
    author_user_id INTEGER NULL REFERENCES users(id) ON DELETE SET NULL,
    author_name TEXT NOT NULL DEFAULT 'RivoCP',
    license TEXT NOT NULL DEFAULT 'MIT',
    repository_url TEXT NOT NULL,
    summary TEXT NOT NULL,
    description_md TEXT NOT NULL DEFAULT '',
    install_command TEXT NOT NULL DEFAULT '',
    capabilities_json TEXT NOT NULL DEFAULT '[]',
    downloads INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'approved', -- pending | approved | rejected
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_modules_category ON modules(category);
CREATE INDEX IF NOT EXISTS idx_modules_status ON modules(status);
CREATE INDEX IF NOT EXISTS idx_modules_author ON modules(author_user_id);

CREATE TABLE IF NOT EXISTS module_reviews (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    module_id INTEGER NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    UNIQUE(module_id, user_id)
);

-- Seed official RivoCP modules from RivoCP/registry
INSERT OR IGNORE INTO modules (slug, name, type, category, version, min_rivocp_version, official, author_name, license, repository_url, summary, install_command, capabilities_json, downloads, status)
VALUES
  ('phpmyadmin', 'phpMyAdmin', 'module', 'Database', '1.0.0', '0.0.1', 1, 'RivoCP', 'BSD-3-Clause', 'https://github.com/RivoCP/rivocp', 'Multi-server phpMyAdmin with hardened config, direct access for all authorized users & zero-config /phpmyadmin routing.', 'apt-get update && apt-get install -y phpmyadmin', '["db_server","web_server"]', 1420, 'approved'),
  ('filemanager', 'File Manager (FileGator v8)', 'module', 'Files & Storage', '8.0.0', '0.0.1', 1, 'RivoCP', 'MIT', 'https://github.com/filegator/filegator', 'Multi-user web file manager with per-website chroot isolation, HMAC-SHA256 single-use SSO & upload hardening.', 'rivocp-module install filemanager', '["web_server","file_server"]', 1180, 'approved'),
  ('crowdsec', 'CrowdSec Security', 'module', 'Security', '1.0.0', '0.0.1', 1, 'RivoCP', 'BSD-3-Clause', 'https://github.com/RivoCP/rivocp', 'Collaborative IPS/WAF & multi-server LAPI security with nftables, NGINX, Apache2 & Caddy collections.', 'rivocp-module install crowdsec', '["firewall_server","web_server","mail_server"]', 980, 'approved'),
  ('docker', 'Docker & Compose V2', 'module', 'Containers', '0.0.2', '0.0.1', 1, 'RivoCP', 'GPL-3.0', 'https://github.com/RivoCP/rivocp', '7-tab Docker workspace with 14 curated templates, auto-secrets, live logs/exec, container crons, S3 backups & Caddy/NGINX/Traefik routing.', 'rivocp-module install docker', '["web_server"]', 1640, 'approved'),
  ('github-deploy', 'GitHub Auto-Deploy', 'module', 'DevOps', '0.0.2', '0.0.1', 1, 'RivoCP', 'GPL-3.0', 'https://github.com/RivoCP/rivocp', 'Encrypted GitHub PAT/App connections, branch browser, 1-click webhook & SSH deploy keys embedded directly in Websites, Docker & Node.js.', 'rivocp-module install github', '["web_server"]', 890, 'approved'),
  ('service-templates', 'Service Template Editor', 'module', 'System', '0.0.2', '0.0.1', 1, 'RivoCP', 'GPL-3.0', 'https://github.com/RivoCP/rivocp', 'Update-safe conf-custom editor for NGINX, Caddy, Apache2, PHP-FPM, Rspamd & BIND9 with live preview, diff & auto-rollback.', 'rivocp-module install templates', '["web_server","mail_server","dns_server"]', 740, 'approved'),
  ('addon-borgbackup', 'BorgBackup Offsite Engine', 'addon', 'Backup & Ops', '1.4.0', '0.0.1', 1, 'RivoCP', 'BSD-3-Clause', 'https://github.com/RivoCP/rivocp', 'Deduplicated, encrypted offsite backups with GFS retention and InnoDB --single-transaction snapshots.', 'apt-get update && apt-get install -y borgbackup', '["web_server","db_server","mail_server"]', 620, 'approved'),
  ('addon-valkey', 'Valkey / Redis Cache', 'addon', 'Database', '8.0.0', '0.0.1', 1, 'RivoCP', 'BSD-3-Clause', 'https://github.com/RivoCP/rivocp', 'High-performance in-memory object cache & session store with ACL namespace isolation.', 'apt-get update && apt-get install -y redis-server php-redis', '["db_server","web_server"]', 540, 'approved');
