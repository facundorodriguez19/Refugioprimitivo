import { callGarage, errorJson, json, resolveSteamId } from "@/lib/oraculo-garage-proxy";

export const dynamic = "force-dynamic";

type GarageVaultSave = {
  used?: boolean;
};

type GarageVaultListResponse = {
  saves?: GarageVaultSave[];
};

const BASE_MANUAL_DINO_SLOT_LIMIT = 2;

function resolveGarageSlotLimit(value: unknown) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return BASE_MANUAL_DINO_SLOT_LIMIT;
  return Math.max(BASE_MANUAL_DINO_SLOT_LIMIT, Math.floor(parsed));
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const steamId = await resolveSteamId(request, body);
    const garageSlotLimit = resolveGarageSlotLimit(body.garageSlotLimit);
    const vault = (await callGarage("list", { steamId })) as GarageVaultListResponse;
    const occupiedManualSlots = Array.isArray(vault.saves) ? vault.saves.filter((save) => !save.used).length : 0;

    if (occupiedManualSlots >= garageSlotLimit) {
      return json(
        {
          success: false,
          error: `Tenes ${garageSlotLimit}/${garageSlotLimit} slots manuales ocupados. Los dinos de ruleta o tienda no cuentan para este limite.`,
        },
        400,
      );
    }

    const data = await callGarage("save-active", { ...body, steamId });
    return json(data);
  } catch (error) {
    return errorJson(error);
  }
}
