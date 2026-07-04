import { NextResponse } from "next/server";
import { acceptOpenDuel, cancelOpenDuel, createOpenDuel, listOpenDuels } from "../../../../lib/oraculo-duels-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function json(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function GET() {
  return json({ success: true, openDuels: listOpenDuels() });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const action = String(body.action || "");

  try {
    if (action === "create") {
      const data = createOpenDuel(body.duel);
      return json({ success: true, ...data });
    }

    if (action === "cancel") {
      const data = cancelOpenDuel(String(body.id || ""), String(body.ownerId || ""));
      return json({ success: true, ...data });
    }

    if (action === "accept") {
      const data = acceptOpenDuel(
        String(body.id || ""),
        String(body.acceptorId || ""),
        String(body.acceptorName || ""),
        String(body.acceptorDinoId || ""),
      );
      return json({ success: true, ...data });
    }

    return json({ success: false, error: "Accion de duelo no soportada." }, 400);
  } catch (error) {
    return json(
      {
        success: false,
        error: error instanceof Error ? error.message : "No se pudo procesar el duelo.",
        openDuels: listOpenDuels(),
      },
      400,
    );
  }
}
