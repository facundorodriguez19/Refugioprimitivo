import { NextRequest, NextResponse } from "next/server";
import { DISCORD_SESSION_COOKIE, verifyDiscordSessionToken } from "../../../../../lib/oraculo-discord-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const verified = verifyDiscordSessionToken(request.cookies.get(DISCORD_SESSION_COOKIE)?.value);

  return NextResponse.json({
    linked: verified.ok,
    user: verified.session
      ? {
          id: verified.session.id,
          username: verified.session.username,
          globalName: verified.session.globalName || verified.session.username,
          avatar: verified.session.avatar || "",
        }
      : null,
  });
}
