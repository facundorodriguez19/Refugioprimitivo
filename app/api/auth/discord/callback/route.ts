import { NextRequest, NextResponse } from "next/server";
import {
  DISCORD_NEXT_COOKIE,
  DISCORD_SESSION_COOKIE,
  DISCORD_STATE_COOKIE,
  createDiscordSessionToken,
  discordRedirectTarget,
  discordSessionMaxAge,
  verifyDiscordStateToken,
} from "../../../../../lib/oraculo-discord-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type DiscordUserResponse = {
  id: string;
  username: string;
  global_name?: string | null;
  avatar?: string | null;
};

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

function redirectWithError(request: NextRequest, message: string) {
  const target = discordRedirectTarget(request.cookies.get(DISCORD_NEXT_COOKIE)?.value, request.url);
  const url = new URL(target);
  url.searchParams.set("discordError", message);
  return NextResponse.redirect(url, 303);
}

export async function GET(request: NextRequest) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return redirectWithError(request, "Discord no esta configurado en el servidor.");
  }

  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const storedState = request.cookies.get(DISCORD_STATE_COOKIE)?.value;
  if (!code || !verifyDiscordStateToken(storedState, state)) {
    return redirectWithError(request, "Discord no pudo validar la sesion.");
  }

  const origin = new URL(request.url).origin;
  const redirectUri = process.env.DISCORD_REDIRECT_URI || `${origin}/api/auth/discord/callback`;
  const tokenResponse = await fetch("https://discord.com/api/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: "authorization_code",
      code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    return redirectWithError(request, "Discord rechazo la conexion.");
  }

  const token = await tokenResponse.json() as { access_token?: string };
  if (!token.access_token) {
    return redirectWithError(request, "Discord no entrego token de acceso.");
  }

  const userResponse = await fetch("https://discord.com/api/users/@me", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });

  if (!userResponse.ok) {
    return redirectWithError(request, "No se pudo leer tu cuenta de Discord.");
  }

  const user = await userResponse.json() as DiscordUserResponse;
  if (!user.id || !user.username) {
    return redirectWithError(request, "Discord no devolvio una cuenta valida.");
  }

  const target = discordRedirectTarget(request.cookies.get(DISCORD_NEXT_COOKIE)?.value, request.url);
  const response = NextResponse.redirect(target, 303);
  response.cookies.set(
    DISCORD_SESSION_COOKIE,
    createDiscordSessionToken({
      id: user.id,
      username: user.username,
      globalName: user.global_name || undefined,
      avatar: user.avatar || undefined,
    }),
    cookieOptions(discordSessionMaxAge()),
  );
  response.cookies.set(DISCORD_STATE_COOKIE, "", cookieOptions(0));
  response.cookies.set(DISCORD_NEXT_COOKIE, "", cookieOptions(0));

  return response;
}
