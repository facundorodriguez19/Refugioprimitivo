"use client";

import { useEffect, useState } from "react";

type StoredRouletteReward = {
  prizeId?: string;
  type?: string;
  bucket?: "dinos" | "skins" | "cosmetics" | "roulette";
};

type StoredGarageSlot = {
  amount?: number;
  source?: string;
  tierName?: string;
  expiresAt?: string;
};

type GarageSlotSummary = {
  extraTotal: number;
  patreon: number;
  patreonTier: string;
  permanent: number;
  temporary: number;
  nextExpiration: string;
};

type Props = {
  baseDinos: number;
};

const ROULETTE_REWARDS_STORAGE_KEY = "oraculo:roulette-rewards:v1";
const GARAGE_SLOTS_STORAGE_KEY = "oraculo:garage-slots:v1";
const GARAGE_SLOTS_UPDATE_EVENT = "oraculo_garage_slots_update";
const BASE_MANUAL_DINO_SLOT_LIMIT = 2;

function readRewardCounts() {
  const counts = {
    dinos: 0,
    skins: 0,
    cosmetics: 0,
  };

  try {
    const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
    const rewards = stored ? (JSON.parse(stored) as StoredRouletteReward[]) : [];

    rewards.forEach((reward) => {
      if (reward.type === "ticket" || reward.bucket === "roulette") return;
      if (reward.prizeId?.startsWith("garage-slot")) return;
      if (reward.bucket === "dinos") counts.dinos += 1;
      if (reward.bucket === "skins") counts.skins += 1;
      if (reward.bucket === "cosmetics") counts.cosmetics += 1;
    });
  } catch {
    return counts;
  }

  return counts;
}

function formatSlotDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function readGarageSlotSummary(): GarageSlotSummary {
  try {
    const now = Date.now();
    const stored = window.localStorage.getItem(GARAGE_SLOTS_STORAGE_KEY);
    const slots = stored ? (JSON.parse(stored) as StoredGarageSlot[]) : [];
    const activeSlots = slots.filter((slot) => !slot.expiresAt || new Date(slot.expiresAt).getTime() > now);
    const summary = activeSlots.reduce(
      (total, slot) => {
        const amount = Math.max(1, Number(slot.amount || 1));
        const expiresAt = slot.expiresAt ? new Date(slot.expiresAt).getTime() : 0;

        total.extraTotal += amount;
        if (slot.source === "patreon") {
          total.patreon += amount;
          total.patreonTier = slot.tierName || total.patreonTier;
        } else if (expiresAt > now) {
          total.temporary += amount;
          if (!total.nextExpirationTime || expiresAt < total.nextExpirationTime) {
            total.nextExpirationTime = expiresAt;
            total.nextExpiration = slot.expiresAt || "";
          }
        } else {
          total.permanent += amount;
        }

        return total;
      },
      { extraTotal: 0, patreon: 0, patreonTier: "", permanent: 0, temporary: 0, nextExpiration: "", nextExpirationTime: 0 },
    );

    if (activeSlots.length !== slots.length) {
      window.localStorage.setItem(GARAGE_SLOTS_STORAGE_KEY, JSON.stringify(activeSlots));
    }

    return {
      extraTotal: summary.extraTotal,
      patreon: summary.patreon,
      patreonTier: summary.patreonTier,
      permanent: summary.permanent,
      temporary: summary.temporary,
      nextExpiration: summary.nextExpiration,
    };
  } catch {
    return { extraTotal: 0, patreon: 0, patreonTier: "", permanent: 0, temporary: 0, nextExpiration: "" };
  }
}

export default function GarageOverviewClient({ baseDinos }: Props) {
  const [rewardCounts, setRewardCounts] = useState({ dinos: 0, skins: 0, cosmetics: 0 });
  const [slotSummary, setSlotSummary] = useState<GarageSlotSummary>({ extraTotal: 0, patreon: 0, patreonTier: "", permanent: 0, temporary: 0, nextExpiration: "" });
  const totalDinos = baseDinos + rewardCounts.dinos;
  const totalSlots = BASE_MANUAL_DINO_SLOT_LIMIT + slotSummary.extraTotal;

  useEffect(() => {
    const loadCounts = () => {
      setRewardCounts(readRewardCounts());
      setSlotSummary(readGarageSlotSummary());
    };

    loadCounts();
    window.addEventListener("oraculo_roulette_rewards_update", loadCounts);
    window.addEventListener(GARAGE_SLOTS_UPDATE_EVENT, loadCounts);
    window.addEventListener("storage", loadCounts);
    return () => {
      window.removeEventListener("oraculo_roulette_rewards_update", loadCounts);
      window.removeEventListener(GARAGE_SLOTS_UPDATE_EVENT, loadCounts);
      window.removeEventListener("storage", loadCounts);
    };
  }, []);

  return (
    <section className="garage-overview-grid" aria-label="Resumen de mi garaje">
      <div>
        <span>Mis dinos</span>
        <strong>{totalDinos}/{totalSlots}</strong>
      </div>
      <div className="garage-slot-summary-card">
        <span>Slots garaje</span>
        <strong>{totalSlots}</strong>
        <p>
          {BASE_MANUAL_DINO_SLOT_LIMIT} base
          {slotSummary.patreon ? ` + ${slotSummary.patreon} Patreon${slotSummary.patreonTier ? ` ${slotSummary.patreonTier}` : ""}` : ""}
          {slotSummary.permanent ? ` + ${slotSummary.permanent} permanente${slotSummary.permanent === 1 ? "" : "s"}` : ""}
          {slotSummary.temporary ? ` + ${slotSummary.temporary} temporal${slotSummary.temporary === 1 ? "" : "es"}` : ""}
        </p>
        {slotSummary.nextExpiration ? <em>Temporal vence: {formatSlotDate(slotSummary.nextExpiration)}</em> : null}
      </div>
      <div>
        <span>Cosmeticos</span>
        <strong>{rewardCounts.cosmetics}</strong>
      </div>
      <div>
        <span>Mis skins</span>
        <strong>{rewardCounts.skins}</strong>
      </div>
    </section>
  );
}
