import { NextRequest, NextResponse } from "next/server";
import { DISCORD_NEXT_COOKIE, DISCORD_STATE_COOKIE, createDiscordStateToken, safeDiscordNext } from "../../../../../lib/oraculo-discord-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function cookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge,
  };
}

export async function GET(request: NextRequest) {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    return NextResponse.json({ ok: false, error: "Falta configurar DISCORD_CLIENT_ID." }, { status: 500 });
  }

  const origin = new URL(request.url).origin;
  const redirectUri = process.env.DISCORD_REDIRECT_URI || `${origin}/api/auth/discord/callback`;
  const state = crypto.randomUUID();
  const nextPath = request.nextUrl.searchParams.get("patreon") === "1"
    ? "patreon"
    : safeDiscordNext(request.nextUrl.searchParams.get("next"));

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "identify",
    state,
    prompt: "consent",
  });

  const response = NextResponse.redirect(`https://discord.com/oauth2/authorize?${params.toString()}`);
  response.cookies.set(DISCORD_STATE_COOKIE, createDiscordStateToken(state), cookieOptions(10 * 60));
  response.cookies.set(DISCORD_NEXT_COOKIE, nextPath, cookieOptions(10 * 60));

  return response;
}
