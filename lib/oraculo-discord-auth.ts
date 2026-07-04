import crypto from "node:crypto";

export const DISCORD_SESSION_COOKIE = "oraculo_discord_session";
export const DISCORD_STATE_COOKIE = "oraculo_discord_state";
export const DISCORD_NEXT_COOKIE = "oraculo_discord_next";

const DISCORD_SESSION_SECONDS = 30 * 24 * 60 * 60;
export const PATREON_URL = "https://www.patreon.com/cw/REFUGIOPRIMITIVO";

export type DiscordSession = {
  id: string;
  username: string;
  globalName?: string;
  avatar?: string;
};

function discordSecret() {
  return (
    process.env.ORACULO_DISCORD_SESSION_SECRET ||
    process.env.ORACULO_PLAYER_SESSION_SECRET ||
    process.env.ORACULO_ADMIN_SESSION_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.ORACULO_ADMIN_TOKEN ||
    process.env.ADMIN_TOKEN ||
    ""
  );
}

function sign(value: string) {
  const secret = discordSecret();
  if (!secret) return "";
  return crypto.createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function encodeJson(value: unknown) {
  return Buffer.from(JSON.stringify(value)).toString("base64url");
}

function decodeJson<T>(value: string): T | null {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8")) as T;
  } catch {
    return null;
  }
}

export function discordSessionMaxAge() {
  return DISCORD_SESSION_SECONDS;
}

export function createDiscordSessionToken(session: DiscordSession) {
  const expiresAt = Date.now() + DISCORD_SESSION_SECONDS * 1000;
  const payload = encodeJson({ ...session, expiresAt });
  return `${payload}.${sign(payload)}`;
}

export function verifyDiscordSessionToken(token: string | undefined) {
  if (!token) return { ok: false as const, session: null };

  const parts = token.split(".");
  if (parts.length !== 2) return { ok: false as const, session: null };

  const [payload, signature] = parts;
  const expected = sign(payload);
  if (!expected || !safeEqual(signature, expected)) return { ok: false as const, session: null };

  const decoded = decodeJson<DiscordSession & { expiresAt: number }>(payload);
  if (!decoded?.id || !Number.isFinite(decoded.expiresAt) || decoded.expiresAt < Date.now()) {
    return { ok: false as const, session: null };
  }

  const { expiresAt: _expiresAt, ...session } = decoded;
  return { ok: true as const, session };
}

export function createDiscordStateToken(state: string) {
  return `${state}.${sign(state)}`;
}

export function verifyDiscordStateToken(token: string | undefined, state: string | null) {
  if (!token || !state) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [storedState, signature] = parts;
  if (storedState !== state) return false;
  const expected = sign(storedState);
  return Boolean(expected && safeEqual(signature, expected));
}

export function safeDiscordNext(value: string | null | undefined) {
  const raw = String(value || "").trim();
  if (raw === "patreon") return "patreon";
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
  if (raw.startsWith("/api/auth/discord")) return "/";

  try {
    const parsed = new URL(raw, "https://oraculo.local");
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

export function discordRedirectTarget(value: string | undefined, requestUrl: string) {
  return value === "patreon" ? PATREON_URL : new URL(safeDiscordNext(value), requestUrl).toString();
}
