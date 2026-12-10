export interface Env {
  DB: D1Database;
  SITE_URL: string;
  DISCORD_INVITE_URL: string;
  DISCORD_GUILD_ID?: string;
  REGISTRY_URL?: string;
  // Secrets (configured via `wrangler secret put`)
  SESSION_SECRET?: string;
  DISCORD_CLIENT_ID?: string;
  DISCORD_CLIENT_SECRET?: string;
  DISCORD_WEBHOOK_URL?: string;
}

export interface UserRow {
  id: number;
  discord_id: string;
  username: string;
  display_name: string;
  avatar_url: string;
  bio: string;
  github_url: string;
  website_url: string;
  role: 'member' | 'moderator' | 'admin';
  badges_json: string;
  created_at: string;
  updated_at: string;
}

export interface ModuleRow {
  id: number;
  slug: string;
  name: string;
  type: 'module' | 'addon' | 'theme';
  category: string;
  version: string;
  min_rivocp_version: string;
  official: number;
  author_user_id: number | null;
  author_name: string;
  license: string;
  repository_url: string;
  summary: string;
  description_md: string;
  install_command: string;
  capabilities_json: string;
  downloads: number;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
}

export interface ReviewRow {
  id: number;
  module_id: number;
  user_id: number;
  rating: number;
  comment: string;
  created_at: string;
  username?: string;
  display_name?: string;
  avatar_url?: string;
}

export interface AppVariables {
  user: UserRow | null;
}
