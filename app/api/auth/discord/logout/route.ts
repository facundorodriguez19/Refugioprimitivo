import { NextRequest, NextResponse } from "next/server";
import { DISCORD_SESSION_COOKIE, safeDiscordNext } from "../../../../../lib/oraculo-discord-auth";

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
  const nextPath = safeDiscordNext(request.nextUrl.searchParams.get("next"));
  const response = NextResponse.redirect(new URL(nextPath === "patreon" ? "/" : nextPath, request.url), 303);
  response.cookies.set(DISCORD_SESSION_COOKIE, "", cookieOptions(0));
  return response;
}
