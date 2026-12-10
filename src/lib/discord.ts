import type { Env } from '../types';

export interface DiscordUser {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
}

export function buildDiscordAuthorizeUrl(env: Env, state: string): string {
  const redirectUri = `${env.SITE_URL.replace(/\/$/, '')}/auth/discord/callback`;
  const params = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID ?? '',
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'identify',
    state,
  });
  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

export async function exchangeDiscordCode(env: Env, code: string): Promise<string> {
  const redirectUri = `${env.SITE_URL.replace(/\/$/, '')}/auth/discord/callback`;
  const body = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID ?? '',
    client_secret: env.DISCORD_CLIENT_SECRET ?? '',
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri,
  });

  const res = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });
  if (!res.ok) {
    throw new Error(`Discord token exchange failed (${res.status})`);
  }
  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error('Discord token response missing access_token');
  }
  return data.access_token;
}

export async function fetchDiscordUser(accessToken: string): Promise<DiscordUser> {
  const res = await fetch('https://discord.com/api/users/@me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(`Discord user lookup failed (${res.status})`);
  }
  return (await res.json()) as DiscordUser;
}

export function discordAvatarUrl(user: DiscordUser): string {
  if (user.avatar) {
    return `https://cdn.discordapp.com/avatars/${encodeURIComponent(user.id)}/${encodeURIComponent(user.avatar)}.png?size=256`;
  }
  const idx = Number(BigInt(user.id) >> 22n) % 6;
  return `https://cdn.discordapp.com/embed/avatars/${idx}.png`;
}

export async function notifyDiscordWebhook(
  env: Env,
  title: string,
  description: string,
  url?: string
): Promise<void> {
  if (!env.DISCORD_WEBHOOK_URL || !env.DISCORD_WEBHOOK_URL.startsWith('https://discord.com/api/webhooks/')) {
    return;
  }
  try {
    await fetch(env.DISCORD_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        embeds: [
          {
            title,
            description,
            url,
            color: 0x10b981,
            footer: { text: 'RivoCP ModuleStore · rivocp.com' },
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });
  } catch {
    // Non-blocking notification
  }
}
