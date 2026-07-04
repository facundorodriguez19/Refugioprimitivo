"use client";

import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";

type GarageDino = {
  id: string;
  species: string;
  nickname: string;
  growth: number;
  primeElder: boolean;
  parkedAt: string;
  mutations?: unknown;
  image?: string;
  detail?: string;
  rewardId?: string;
  source?: "roulette";
  used?: boolean;
  selectedMutations?: string[];
  amount?: number;
  usedCount?: number;
  rewardIds?: string[];
};

type GarageSkin = {
  id: string;
  skinName: string;
  species: string;
  rarity?: string;
  amount?: number;
  infinite?: boolean;
  image?: string;
  detail?: string;
  rewardId?: string;
  source?: "roulette";
  applied?: boolean;
  availableAmount?: number;
  appliedCount?: number;
  rewardIds?: string[];
};

type GarageCosmetic = {
  id: string;
  name: string;
  type: string;
  species: string;
  status: string;
  image?: string;
  rewardId?: string;
  source?: "roulette";
  applied?: boolean;
  amount?: number;
  availableAmount?: number;
  appliedCount?: number;
  rewardIds?: string[];
};

type GarageRouletteUse = {
  id: string;
  name: string;
  detail: string;
  image: string;
  rewardId: string;
  claimedAt: string;
  used?: boolean;
};

type InventoryMode = "all" | "dinos" | "skins" | "cosmetics" | "roulette";
type RouletteRewardBucket = "dinos" | "skins" | "cosmetics" | "roulette";

type StoredRouletteReward = {
  id: string;
  prizeId: string;
  name: string;
  detail: string;
  type: "coins" | "skin" | "dino" | "item" | "boost" | "ticket" | "nothing";
  bucket: RouletteRewardBucket;
  icon: string;
  species?: string;
  skinName?: string;
  rarity?: string;
  image?: string;
  claimedAt: string;
  appliedAt?: string;
  usedAt?: string;
  selectedMutations?: string[];
};

type GarageRoulettePrize = {
  id: string;
  name: string;
  short: string;
  detail: string;
  type: StoredRouletteReward["type"];
  value: number;
  tone: "gold" | "cyan" | "ember" | "violet" | "green";
  weight: number;
  icon: string;
  color: string;
};

type GarageRouletteReveal = {
  name: string;
  detail: string;
  icon: string;
  color: string;
  tone: GarageRoulettePrize["tone"];
  empty?: boolean;
};

type Props = {
  dinos: GarageDino[];
  skins: GarageSkin[];
  cosmetics: GarageCosmetic[];
};

type PendingDelete = {
  rewardId: string;
  label: string;
  kind: "dino" | "skin" | "cosmetico";
};

const EVRIMA_MUTATION_LABELS: Record<string, string> = {
  acceleratedpreydrive: "Accelerated Prey Drive",
  advancedgestation: "Advanced Gestation",
  augmentedtapetum: "Augmented Tapetum",
  barometricsensitivity: "Barometric Sensitivity",
  cannibalistic: "Cannibalistic",
  cellularregeneration: "Cellular Regeneration",
  congenitalhypoalgesia: "Congenital Hypoalgesia",
  efficientdigestion: "Efficient Digestion",
  enlargedmeniscus: "Enlarged Meniscus",
  enhanceddigestion: "Enhanced Digestion",
  epidermalfibrosis: "Epidermal Fibrosis",
  featherweight: "Featherweight",
  gastroresistance: "Gastrointestinal Resistance",
  gastrointestinalresistance: "Gastrointestinal Resistance",
  gastronomicregeneration: "Gastronomic Regeneration",
  hematophagy: "Hematophagy",
  hemomania: "Hemomania",
  heightenedghrelin: "Heightened Ghrelin",
  hydrodynamic: "Hydrodynamic",
  hydroregenerative: "Hydro-regenerative",
  hypermetabolicinanition: "Hypermetabolic Inanition",
  hypervigilance: "Hypervigilance",
  increasedinspiratorycapacity: "Increased Inspiratory Capacity",
  increasedoxygencapacity: "Increased Inspiratory Capacity",
  infrasoundcommunication: "Infrasound Communication",
  multichamberedlungs: "Multichambered Lungs",
  nocturnal: "Nocturnal",
  osteophagic: "Osteophagic",
  osteosclerosis: "Osteosclerosis",
  parthenogenesis: "Parthenogenesis",
  photosyntheticregeneration: "Photosynthetic Regeneration",
  photosynthetictissue: "Photosynthetic Tissue",
  prolificreproduction: "Prolific Reproduction",
  reabsorption: "Reabsorption",
  reinforcedtendons: "Reinforced Tendons",
  reniculatekidneys: "Reniculate Kidneys",
  reducedbleed: "Reduced Bleed",
  reducedfracture: "Reduced Fracture",
  resilient: "Resilient",
  sequentialhermaphroditism: "Sequential Hermaphroditism",
  socialbehavior: "Social Behavior",
  submergedopticalretention: "Submerged Optical Retention",
  sustainedhydration: "Sustained Hydration",
  tactileendurance: "Tactile Endurance",
  truculency: "Truculency",
  wader: "Wader",
  xerocoleadaptation: "Xerocole Adaptation",
};

const ROULETTE_REWARDS_STORAGE_KEY = "oraculo:roulette-rewards:v1";
const SHARED_ROULETTE_TICKET_IMAGE = "/oraculo/tienda-tirada-ruleta.png";

const GARAGE_ROULETTE_PRIZES: GarageRoulettePrize[] = [
  { id: "diet-perfect-a", name: "Dieta Prefecta", short: "Dieta", detail: "Dieta perfecta para preparar tu siguiente progreso.", type: "boost", value: 0, tone: "green", weight: 10, icon: "/oraculo/ruleta-icon-dieta-perfecta.png", color: "#4fdf77" },
  { id: "prime-condition-a", name: "Condicion Prime", short: "Prime", detail: "Condicion prime aplicada a una recompensa valida.", type: "boost", value: 0, tone: "gold", weight: 10, icon: "/oraculo/ruleta-icon-condicion-prime.png", color: "#f4bb4a" },
  { id: "dino-random-a", name: "Dino Random", short: "Dino", detail: "Ticket para reclamar un dinosaurio random.", type: "dino", value: 0, tone: "cyan", weight: 8, icon: "/oraculo/ruleta-icon-dino-random.png", color: "#35c7ff" },
  { id: "extra-spin-a", name: "Otro TIRO", short: "Otro tiro", detail: "Un giro extra para volver a probar suerte.", type: "ticket", value: 0, tone: "cyan", weight: 6, icon: "/oraculo/ruleta-icon-respin.png", color: "#347dff" },
  { id: "legendary-skin-a", name: "Skin legendaria", short: "Skin leg.", detail: "Skin aleatoria legendaria de 2 usos.", type: "skin", value: 0, tone: "violet", weight: 6, icon: "/oraculo/ruleta-icon-skin-random.png", color: "#a765ff" },
  { id: "rare-skin-a", name: "Skin rara", short: "Skin rara", detail: "Skin aleatoria rara de 3 usos.", type: "skin", value: 0, tone: "violet", weight: 8, icon: "/oraculo/ruleta-icon-skin-random.png", color: "#8f7dff" },
  { id: "normal-skin-a", name: "skin normal", short: "Skin", detail: "Skin normal de 5 usos.", type: "skin", value: 0, tone: "violet", weight: 10, icon: "/oraculo/ruleta-icon-skin-random.png", color: "#ff6fa8" },
  { id: "garage-slot-a", name: "1 slot garaje", short: "+1 garage", detail: "Un slot extra de garaje. Probabilidad bajisima.", type: "item", value: 0, tone: "gold", weight: 1, icon: "/oraculo/ruleta-icon-slot-garaje.png", color: "#ff7b3d" },
  { id: "thanks-a", name: "Gracias por participar", short: "Gracias", detail: "Esta casilla no entrega premio.", type: "nothing", value: 0, tone: "ember", weight: 12, icon: "/oraculo/ruleta-nada.svg", color: "#68717e" },
  { id: "diet-perfect-b", name: "Dieta Prefecta", short: "Dieta", detail: "Dieta perfecta para preparar tu siguiente progreso.", type: "boost", value: 0, tone: "green", weight: 10, icon: "/oraculo/ruleta-icon-dieta-perfecta.png", color: "#4fdf77" },
  { id: "prime-condition-b", name: "Condicion Prime", short: "Prime", detail: "Condicion prime aplicada a una recompensa valida.", type: "boost", value: 0, tone: "gold", weight: 10, icon: "/oraculo/ruleta-icon-condicion-prime.png", color: "#f4bb4a" },
  { id: "dino-random-b", name: "Dino Random", short: "Dino", detail: "Ticket para reclamar un dinosaurio random.", type: "dino", value: 0, tone: "cyan", weight: 8, icon: "/oraculo/ruleta-icon-dino-random.png", color: "#35c7ff" },
  { id: "extra-spin-b", name: "Otro TIRO", short: "Otro tiro", detail: "Un giro extra para volver a probar suerte.", type: "ticket", value: 0, tone: "cyan", weight: 6, icon: "/oraculo/ruleta-icon-respin.png", color: "#347dff" },
  { id: "normal-skin-b", name: "skin normal", short: "Skin", detail: "Skin normal de 5 usos.", type: "skin", value: 0, tone: "violet", weight: 10, icon: "/oraculo/ruleta-icon-skin-random.png", color: "#ff6fa8" },
  { id: "thanks-b", name: "Gracias por participar", short: "Gracias", detail: "Esta casilla no entrega premio.", type: "nothing", value: 0, tone: "ember", weight: 12, icon: "/oraculo/ruleta-nada.svg", color: "#68717e" },
];

const CARNIVORE_SPECIES_KEYS = [
  "allosaurus",
  "austroraptor",
  "carno",
  "carnotaurus",
  "cerato",
  "ceratosaurus",
  "deinosuchus",
  "dilo",
  "dilophosaurus",
  "herrerasaurus",
  "omni",
  "omniraptor",
  "pteranodon",
  "rex",
  "troodon",
  "tyrannosaurus",
];

const HERBIVORE_SPECIES_KEYS = [
  "diablo",
  "diabloceratops",
  "diabloceraptops",
  "dryosaurus",
  "hypsilophodon",
  "kentrosaurus",
  "maiasaura",
  "pachy",
  "pachycephalosaurus",
  "stegosaurus",
  "tenonto",
  "tenontosaurus",
  "tricera",
  "trike",
  "triceratops",
];

const OMNIVORE_SPECIES_KEYS = ["beipi", "beipiaosaurus", "galli", "gallimimus"];

const EVRIMA_BASE_MUTATION_OPTIONS = [
  "Advanced Gestation",
  "Cellular Regeneration",
  "Congenital Hypoalgesia",
  "Efficient Digestion",
  "Enlarged Meniscus",
  "Epidermal Fibrosis",
  "Featherweight",
  "Gastronomic Regeneration",
  "Hydrodynamic",
  "Hydro-regenerative",
  "Increased Inspiratory Capacity",
  "Infrasound Communication",
  "Nocturnal",
  "Osteosclerosis",
  "Photosynthetic Tissue",
  "Reabsorption",
  "Sequential Hermaphroditism",
  "Submerged Optical Retention",
  "Sustained Hydration",
  "Wader",
];

const EVRIMA_CARNIVORE_MUTATION_OPTIONS = [
  "Accelerated Prey Drive",
  "Augmented Tapetum",
  "Cannibalistic",
  "Hematophagy",
  "Hemomania",
  "Hypermetabolic Inanition",
  "Osteophagic",
];

const EVRIMA_HERBIVORE_MUTATION_OPTIONS = [
  "Barometric Sensitivity",
  "Hypervigilance",
  "Photosynthetic Regeneration",
  "Social Behavior",
  "Tactile Endurance",
  "Truculency",
  "Xerocole Adaptation",
];

const EVRIMA_UNLOCKABLE_MUTATION_OPTIONS = [
  "Enhanced Digestion",
  "Heightened Ghrelin",
  "Multichambered Lungs",
  "Parthenogenesis",
  "Prolific Reproduction",
  "Reinforced Tendons",
  "Reniculate Kidneys",
];

function garageDinoImage(species: string) {
  const key = species.toLowerCase();
  if (key.includes("tyrann") || key.includes("rex")) return "/oraculo/arkadia-skins/tyrannosaurus__default.png";
  if (key.includes("carno")) return "/oraculo/arkadia-skins/carnotaurus__default.png";
  if (key.includes("stego")) return "/oraculo/arkadia-skins/stegosaurus__default.png";
  if (key.includes("omni")) return "/oraculo/arkadia-skins/omniraptor__default.png";
  if (key.includes("deino")) return "/oraculo/arkadia-skins/deinosuchus__default.png";
  if (key.includes("cerato")) return "/oraculo/arkadia-skins/ceratosaurus__default.png";
  if (key.includes("dilo")) return "/oraculo/arkadia-skins/dilophosaurus__default.png";
  if (key.includes("tricera")) return "/oraculo/arkadia-skins/triceratops__default.png";
  if (key.includes("kentro")) return "/oraculo/arkadia-skins/kentrosaurus__default.png";
  if (key.includes("pachy")) return "/oraculo/arkadia-skins/pachycephalosaurus__default.png";
  if (key.includes("galli")) return "/oraculo/arkadia-skins/gallimimus__default.png";
  return "/oraculo/rp-server-emblem-round.webp";
}

const legacyLegendarySkins = [
  {
    species: "Omniraptor",
    skinName: "Purpura Cyan",
    rarity: "Legendaria",
    image: "/oraculo/arkadia-skins/omniraptor__purple_cyan.png",
  },
  {
    species: "Tyrannosaurus",
    skinName: "Rojo Negro",
    rarity: "Legendaria",
    image: "/oraculo/arkadia-skins/tyrannosaurus__red_black.png",
  },
];

const legacyCommonSkins = [
  {
    species: "Allosaurus",
    skinName: "Azul Hielo",
    rarity: "Comun",
    image: "/oraculo/arkadia-skins/allosaurus__blue_white.png",
  },
  {
    species: "Carnotaurus",
    skinName: "Blanco Naranja",
    rarity: "Comun",
    image: "/oraculo/arkadia-skins/carnotaurus__white_orange.png",
  },
];

const legacyRandomDinos = [
  { species: "Allosaurus", image: "/oraculo/arkadia-skins/allosaurus__default.png" },
  { species: "Carnotaurus", image: "/oraculo/arkadia-skins/carnotaurus__default.png" },
  { species: "Ceratosaurus", image: "/oraculo/arkadia-skins/ceratosaurus__default.png" },
  { species: "Deinosuchus", image: "/oraculo/arkadia-skins/deinosuchus__default.png" },
  { species: "Kentrosaurus", image: "/oraculo/arkadia-skins/kentrosaurus__default.png" },
  { species: "Omniraptor", image: "/oraculo/arkadia-skins/omniraptor__default.png" },
  { species: "Stegosaurus", image: "/oraculo/arkadia-skins/stegosaurus__default.png" },
  { species: "Tyrannosaurus", image: "/oraculo/arkadia-skins/tyrannosaurus__default.png" },
];

function stableLegacyIndex(value: string, total: number) {
  const numericSeed = Array.from(value).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return numericSeed % total;
}

function getGarageRouletteTotalWeight(prizes: GarageRoulettePrize[]) {
  return prizes.reduce((total, prize) => total + prize.weight, 0);
}

function normalizeAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function getWeightedGarageRoulettePrizeIndex(prizes: GarageRoulettePrize[]) {
  let roll = Math.random() * getGarageRouletteTotalWeight(prizes);

  for (let index = 0; index < prizes.length; index += 1) {
    roll -= prizes[index].weight;
    if (roll <= 0) return index;
  }

  return prizes.length - 1;
}

function getGarageRouletteStartOffset(prizes: GarageRoulettePrize[]) {
  const totalWeight = getGarageRouletteTotalWeight(prizes);
  const firstSweep = totalWeight ? (prizes[0].weight / totalWeight) * 360 : 0;
  return -firstSweep / 2;
}

function getGarageRouletteSegments(prizes: GarageRoulettePrize[]) {
  const totalWeight = getGarageRouletteTotalWeight(prizes);
  let cursor = 0;

  return prizes.map((prize, index) => {
    const sweep = totalWeight ? (prize.weight / totalWeight) * 360 : 360 / prizes.length;
    const start = cursor;
    const end = cursor + sweep;
    cursor = end;

    return { prize, index, start, end, center: start + sweep / 2, sweep };
  });
}

function getGaragePrizeIndexFromWheelRotation(rotation: number, prizes: GarageRoulettePrize[]) {
  const pointerAngle = normalizeAngle(-rotation);
  const relativeAngle = normalizeAngle(pointerAngle - getGarageRouletteStartOffset(prizes));
  const segment = getGarageRouletteSegments(prizes).find((item) => relativeAngle >= item.start && relativeAngle < item.end);
  return segment?.index ?? prizes.length - 1;
}

function getGarageRouletteTargetRotation(prizeIndex: number, prizes: GarageRoulettePrize[]) {
  const segment = getGarageRouletteSegments(prizes)[prizeIndex];
  return normalizeAngle(-(getGarageRouletteStartOffset(prizes) + segment.center));
}

function getGarageRouletteWheelBackground(prizes: GarageRoulettePrize[]) {
  const sectors = getGarageRouletteSegments(prizes)
    .map((segment) => {
      const dividerSize = Math.min(1.2, Math.max(0.45, segment.sweep * 0.1));
      const dividerStart = Math.max(segment.start, segment.end - dividerSize);
      return [
        `${segment.prize.color} ${segment.start.toFixed(3)}deg ${dividerStart.toFixed(3)}deg`,
        `rgba(3, 13, 18, 0.78) ${dividerStart.toFixed(3)}deg ${segment.end.toFixed(3)}deg`,
      ].join(", ");
    })
    .join(", ");

  return [
    "radial-gradient(circle, rgba(0, 8, 13, 0.92) 0 29.5%, transparent 30%)",
    `conic-gradient(from ${getGarageRouletteStartOffset(prizes).toFixed(3)}deg, ${sectors})`,
  ].join(", ");
}

function easeOutQuint(progress: number) {
  return 1 - (1 - progress) ** 5;
}

function normalizeSpeciesText(value: string) {
  return value
    .toLowerCase()
    .replace(/bp_/g, "")
    .replace(/_c\b/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function speciesMutationGroup(species: string) {
  const key = normalizeSpeciesText(species);
  if (HERBIVORE_SPECIES_KEYS.some((item) => key.includes(item))) return "Herbivoro";
  if (OMNIVORE_SPECIES_KEYS.some((item) => key.includes(item))) return "Omnivoro";
  if (CARNIVORE_SPECIES_KEYS.some((item) => key.includes(item))) return "Carnivoro";
  return "General";
}

function mutationOptionsForSpecies(species: string) {
  const group = speciesMutationGroup(species);
  const speciesOptions =
    group === "Carnivoro"
      ? EVRIMA_CARNIVORE_MUTATION_OPTIONS
      : group === "Herbivoro" || group === "Omnivoro"
        ? EVRIMA_HERBIVORE_MUTATION_OPTIONS
        : [...EVRIMA_CARNIVORE_MUTATION_OPTIONS, ...EVRIMA_HERBIVORE_MUTATION_OPTIONS];

  return Array.from(new Set([...speciesOptions, ...EVRIMA_BASE_MUTATION_OPTIONS, ...EVRIMA_UNLOCKABLE_MUTATION_OPTIONS]));
}

function legacyDinoFallback(reward: StoredRouletteReward) {
  if (reward.species && reward.species !== "Dino random") return null;

  const text = `${reward.name} ${reward.detail} ${reward.prizeId}`.toLowerCase();
  if (!text.includes("dino random") && !text.includes("random")) return null;

  return legacyRandomDinos[stableLegacyIndex(reward.id, legacyRandomDinos.length)];
}

function legacySkinFallback(reward: StoredRouletteReward) {
  if (reward.skinName && reward.species) return null;

  const text = `${reward.name} ${reward.detail} ${reward.prizeId}`.toLowerCase();
  if (
    text.includes("skin normal") ||
    text.includes("normal-skin") ||
    text.includes("skin basica") ||
    text.includes("skin básica") ||
    text.includes("comun") ||
    text.includes("común")
  ) {
    return legacyCommonSkins[stableLegacyIndex(reward.id, legacyCommonSkins.length)];
  }

  if (!text.includes("legendaria")) return null;

  return legacyLegendarySkins[stableLegacyIndex(reward.id, legacyLegendarySkins.length)];
}

function skinUsesByRarity(rarity?: string) {
  if (rarity === "Legendaria") return 2;
  if (rarity === "Rara") return 3;
  return 5;
}

function garageRouletteSkinReward(prize: GarageRoulettePrize) {
  const text = `${prize.name} ${prize.detail} ${prize.id}`.toLowerCase();
  if (text.includes("legendaria")) return legacyLegendarySkins[stableLegacyIndex(prize.id, legacyLegendarySkins.length)];
  if (text.includes("rara")) {
    return {
      species: "Kentrosaurus",
      skinName: "Verde Oro",
      rarity: "Rara",
      image: "/oraculo/arkadia-skins/kentrosaurus__green_gold.png",
    };
  }
  return legacyCommonSkins[stableLegacyIndex(prize.id, legacyCommonSkins.length)];
}

function randomGarageRouletteDino() {
  return legacyRandomDinos[Math.floor(Math.random() * legacyRandomDinos.length)];
}

function formatMutationName(value: string) {
  const cleaned = value
    .replace(/^BP_/i, "")
    .replace(/^Mutation_?/i, "")
    .replace(/_C$/i, "")
    .replace(/[_-]+/g, " ")
    .trim();
  const key = cleaned.replace(/[^a-z0-9]/gi, "").toLowerCase();
  return EVRIMA_MUTATION_LABELS[key] || cleaned;
}

function mutationEntries(value: unknown) {
  const empty = { slots: [] as string[], parent: [] as string[], elder: [] as string[] };
  if (!value || typeof value !== "object") return empty;

  const mutationData = value as Record<string, unknown>;
  const readGroup = (group: string) => {
    const entry = mutationData[group];
    if (!entry || typeof entry !== "object") return [];

    return Object.entries(entry as Record<string, unknown>)
      .map(([slot, raw], index) => {
        if (typeof raw !== "string" || !raw.trim()) return "";
        const slotName = /\d/.test(slot) ? slot.replace(/[_-]+/g, " ") : `Ranura ${index + 1}`;
        return `${slotName}: ${formatMutationName(raw.trim())}`;
      })
      .filter(Boolean);
  };

  return {
    slots: readGroup("slots").slice(0, 4),
    parent: readGroup("parent").slice(0, 3),
    elder: [...readGroup("elderA"), ...readGroup("elderB")].slice(0, 3),
  };
}

function matchesText(values: string[], query: string) {
  if (!query) return true;
  return values.some((value) => value.toLowerCase().includes(query));
}

function formatClaimDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Ruleta";
  return date.toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit" });
}

function mutationDataFromSelection(selectedMutations: string[] | undefined) {
  const clean = (selectedMutations || []).map((item) => item.trim()).filter(Boolean).slice(0, 3);
  if (!clean.length) return undefined;

  return {
    slots: clean.reduce<Record<string, string>>((slots, mutation, index) => {
      slots[String(index + 1)] = mutation;
      return slots;
    }, {}),
  };
}

function skinLore(skin: GarageSkin) {
  const rarity = (skin.rarity || "especial").toLowerCase();
  const species = skin.species || "dinosaurio";
  const skinName = skin.skinName || "skin";

  if (skinName.toLowerCase().includes("rojo") || skinName.toLowerCase().includes("negro")) {
    return `Un patron de caza oscuro con marcas intensas, pensado para que ${species} parezca una amenaza salida de la noche. Skin ${rarity} con presencia agresiva en el refugio.`;
  }

  if (skinName.toLowerCase().includes("azul") || skinName.toLowerCase().includes("hielo")) {
    return `Tonos frios y contraste limpio para un ${species} que destaca entre niebla, costa y lluvia. Skin ${rarity} de estilo rapido, claro y poco comun.`;
  }

  if (skinName.toLowerCase().includes("purpura") || skinName.toLowerCase().includes("cyan")) {
    return `Colores brillantes de selva humeda, como si el ${species} hubiera mutado bajo tormentas electricas. Skin ${rarity} hecha para verse distinta al primer vistazo.`;
  }

  if (skinName.toLowerCase().includes("blanco") || skinName.toLowerCase().includes("naranja")) {
    return `Un contraste de hueso claro y marcas calidas para dar al ${species} una silueta mas salvaje y ceremonial. Skin ${rarity} con aire de trofeo antiguo.`;
  }

  return `Una variante ${rarity} para ${species}, guardada como recompensa del refugio. Conserva el caracter del dino, pero le da una identidad visual propia dentro del garaje.`;
}

function normalizeRouletteRewards(rewards: StoredRouletteReward[]) {
  const rouletteDinoGroups = new Map<string, GarageDino>();
  const rouletteSkinGroups = new Map<string, GarageSkin>();
  const rouletteCosmeticGroups = new Map<string, GarageCosmetic>();
  const rouletteUses: GarageRouletteUse[] = [];

  rewards.forEach((reward) => {
    if (reward.prizeId?.startsWith("garage-slot")) return;

    if (reward.type === "ticket" || reward.bucket === "roulette") {
      if (reward.usedAt || reward.appliedAt) return;
      rouletteUses.push({
        id: reward.id,
        name: reward.name || "Tirada en la Ruleta",
        detail: reward.detail || "Uso de ruleta guardado.",
        image: SHARED_ROULETTE_TICKET_IMAGE,
        rewardId: reward.id,
        claimedAt: formatClaimDate(reward.claimedAt),
        used: false,
      });
      return;
    }

    if (reward.bucket === "dinos") {
      const fallbackDino = legacyDinoFallback(reward);
      const species = reward.species || fallbackDino?.species || "Dino random";
      const selectedMutations = (reward.selectedMutations || []).slice(0, 3);
      const image = reward.image || fallbackDino?.image || reward.icon || garageDinoImage(species);
      const key = `${species}|${image}`;
      const existing = rouletteDinoGroups.get(key);

      if (existing) {
        existing.amount = (existing.amount || 1) + 1;
        existing.rewardIds = [...(existing.rewardIds || []), reward.id];
        existing.usedCount = (existing.usedCount || 0) + (reward.usedAt ? 1 : 0);
        existing.used = (existing.usedCount || 0) >= (existing.amount || 1);
        existing.detail = `${existing.amount} ${species} acumulados desde la ruleta.`;
        if (!reward.usedAt && ((existing.usedCount || 0) > 0 || !existing.rewardId)) existing.rewardId = reward.id;
        if (!existing.selectedMutations?.length && selectedMutations.length) {
          existing.selectedMutations = selectedMutations;
          existing.mutations = mutationDataFromSelection(selectedMutations);
        }
        return;
      }

      rouletteDinoGroups.set(key, {
        id: reward.id,
        species,
        nickname: reward.species ? reward.name : fallbackDino?.species || reward.name,
        growth: 75,
        primeElder: true,
        parkedAt: formatClaimDate(reward.claimedAt),
        image,
        detail: fallbackDino ? `Premio antiguo convertido: ${fallbackDino.species} random al 75% prime.` : reward.detail,
        rewardId: reward.id,
        source: "roulette",
        used: Boolean(reward.usedAt),
        amount: 1,
        usedCount: reward.usedAt ? 1 : 0,
        rewardIds: [reward.id],
        mutations: mutationDataFromSelection(selectedMutations),
        selectedMutations,
      });
      return;
    }

    if (reward.bucket === "skins") {
      const fallbackSkin = legacySkinFallback(reward);
      const skinName = reward.skinName || fallbackSkin?.skinName || reward.name;
      const species = reward.species || fallbackSkin?.species || "Skin random";
      const rarity = reward.rarity || fallbackSkin?.rarity;
      const image = reward.image || fallbackSkin?.image || reward.icon;
      const key = `${species}|${skinName}|${rarity || ""}|${image || ""}`;
      const existing = rouletteSkinGroups.get(key);

      if (existing) {
        existing.amount = (existing.amount || 1) + 1;
        existing.rewardIds = [...(existing.rewardIds || []), reward.id];
        existing.appliedCount = (existing.appliedCount || 0) + (reward.appliedAt ? 1 : 0);
        existing.availableAmount = (existing.amount || 1) - (existing.appliedCount || 0);
        existing.applied = (existing.availableAmount || 0) <= 0;
        if (!reward.appliedAt && ((existing.appliedCount || 0) > 0 || !existing.rewardId)) existing.rewardId = reward.id;
        return;
      }

      rouletteSkinGroups.set(key, {
        id: reward.id,
        skinName,
        species,
        rarity,
        amount: 1,
        availableAmount: reward.appliedAt ? 0 : 1,
        appliedCount: reward.appliedAt ? 1 : 0,
        infinite: false,
        image,
        detail: fallbackSkin
          ? `Premio antiguo convertido: skin ${fallbackSkin.rarity.toLowerCase()} ${fallbackSkin.skinName}. Mostrada como ${fallbackSkin.species}.`
          : reward.detail,
        rewardId: reward.id,
        source: "roulette",
        applied: Boolean(reward.appliedAt),
        rewardIds: [reward.id],
      });
      return;
    }

    const type = reward.prizeId?.includes("diet") || reward.name.toLowerCase().includes("dieta") ? "Dieta" : reward.type === "item" ? "Garaje" : "Boost";
    const species = "Cuenta";
    const image = reward.image || reward.icon;
    const key = `${reward.name}|${type}|${species}|${image || ""}`;
    const existing = rouletteCosmeticGroups.get(key);

    if (existing) {
      existing.amount = (existing.amount || 1) + 1;
      existing.rewardIds = [...(existing.rewardIds || []), reward.id];
      existing.appliedCount = (existing.appliedCount || 0) + (reward.appliedAt ? 1 : 0);
      existing.availableAmount = (existing.amount || 1) - (existing.appliedCount || 0);
      existing.applied = (existing.availableAmount || 0) <= 0;
      existing.status = `${existing.availableAmount || 0} disponible${(existing.availableAmount || 0) === 1 ? "" : "s"}`;
      if (!reward.appliedAt && ((existing.appliedCount || 0) > 0 || !existing.rewardId)) existing.rewardId = reward.id;
      return;
    }

    rouletteCosmeticGroups.set(key, {
      id: reward.id,
      name: reward.name,
      type,
      species,
      status: reward.appliedAt ? "0 disponibles" : "1 disponible",
      image,
      rewardId: reward.id,
      source: "roulette",
      applied: Boolean(reward.appliedAt),
      amount: 1,
      availableAmount: reward.appliedAt ? 0 : 1,
      appliedCount: reward.appliedAt ? 1 : 0,
      rewardIds: [reward.id],
    });
  });

  return {
    rouletteDinos: Array.from(rouletteDinoGroups.values()),
    rouletteSkins: Array.from(rouletteSkinGroups.values()),
    rouletteCosmetics: Array.from(rouletteCosmeticGroups.values()),
    rouletteUses,
  };
}

export default function GarageInventoryClient({ dinos }: Props) {
  const [mode, setMode] = useState<InventoryMode>("all");
  const [query, setQuery] = useState("");
  const [species, setSpecies] = useState("all");
  const [rouletteRewards, setRouletteRewards] = useState<StoredRouletteReward[]>([]);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [openMutationRewardId, setOpenMutationRewardId] = useState<string | null>(null);
  const [mutationDrafts, setMutationDrafts] = useState<Record<string, string[]>>({});
  const [selectedDinoId, setSelectedDinoId] = useState<string | null>(null);
  const [selectedSkinId, setSelectedSkinId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [garageRouletteOpen, setGarageRouletteOpen] = useState(false);
  const [garageRouletteSpinning, setGarageRouletteSpinning] = useState(false);
  const [garageRouletteRotation, setGarageRouletteRotation] = useState(0);
  const [garageRoulettePreview, setGarageRoulettePreview] = useState<GarageRoulettePrize>(GARAGE_ROULETTE_PRIZES[0]);
  const [garageRouletteResult, setGarageRouletteResult] = useState<GarageRoulettePrize | null>(null);
  const [garageRouletteReveal, setGarageRouletteReveal] = useState<GarageRouletteReveal | null>(null);
  const garageRouletteAnimationRef = useRef<number | null>(null);
  const garageRouletteAudioContextRef = useRef<AudioContext | null>(null);
  const garageRouletteLastTickIndexRef = useRef<number | null>(null);
  const normalizedQuery = query.trim().toLowerCase();
  const { rouletteDinos, rouletteSkins, rouletteCosmetics, rouletteUses } = useMemo(
    () => normalizeRouletteRewards(rouletteRewards),
    [rouletteRewards],
  );
  const allDinos = useMemo(() => [...rouletteDinos, ...dinos], [dinos, rouletteDinos]);
  const allSkins = useMemo(() => rouletteSkins, [rouletteSkins]);
  const allCosmetics = useMemo(() => rouletteCosmetics, [rouletteCosmetics]);
  const allRouletteUses = useMemo(() => rouletteUses, [rouletteUses]);

  useEffect(() => {
    const loadRewards = () => {
      try {
        const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
        setRouletteRewards(stored ? (JSON.parse(stored) as StoredRouletteReward[]) : []);
      } catch {
        setRouletteRewards([]);
      }
    };

    loadRewards();
    window.addEventListener("oraculo_roulette_rewards_update", loadRewards);
    window.addEventListener("storage", loadRewards);
    return () => {
      window.removeEventListener("oraculo_roulette_rewards_update", loadRewards);
      window.removeEventListener("storage", loadRewards);
    };
  }, []);

  useEffect(() => {
    if (!openMutationRewardId) return;

    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [openMutationRewardId]);

  useEffect(() => {
    return () => {
      if (garageRouletteAnimationRef.current !== null) {
        window.cancelAnimationFrame(garageRouletteAnimationRef.current);
      }
      if (garageRouletteAudioContextRef.current) {
        void garageRouletteAudioContextRef.current.close();
      }
    };
  }, []);

  function getGarageRouletteAudioContext() {
    const AudioContextCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;

    if (!garageRouletteAudioContextRef.current || garageRouletteAudioContextRef.current.state === "closed") {
      garageRouletteAudioContextRef.current = new AudioContextCtor();
    }

    if (garageRouletteAudioContextRef.current.state === "suspended") {
      void garageRouletteAudioContextRef.current.resume();
    }

    return garageRouletteAudioContextRef.current;
  }

  function playGarageRouletteTick(progress: number) {
    const audioContext = getGarageRouletteAudioContext();
    if (!audioContext) return;

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const frequency = 760 - progress * 260;

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(180, frequency * 0.65), now + 0.035);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.05);
  }

  function playGarageRouletteStopSound() {
    const audioContext = getGarageRouletteAudioContext();
    if (!audioContext) return;

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(220, now);
    oscillator.frequency.exponentialRampToValueAtTime(96, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.24);
  }

  function updateRouletteReward(rewardId: string, patch: Partial<StoredRouletteReward>, message: string) {
    const updated = rouletteRewards.map((reward) => (reward.id === rewardId ? { ...reward, ...patch } : reward));
    setRouletteRewards(updated);
    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));
    setActionMessage(message);
  }

  function confirmDeleteReward() {
    if (!pendingDelete) return;

    const updated = rouletteRewards.filter((reward) => reward.id !== pendingDelete.rewardId);
    setRouletteRewards(updated);
    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));
    setSelectedDinoId((current) => (current === pendingDelete.rewardId ? null : current));
    if (pendingDelete.kind === "skin") setSelectedSkinId(null);
    setOpenMutationRewardId((current) => (current === pendingDelete.rewardId ? null : current));
    setMutationDrafts((current) => {
      const next = { ...current };
      delete next[pendingDelete.rewardId];
      return next;
    });
    setActionMessage(`${pendingDelete.label} eliminado del garaje.`);
    setPendingDelete(null);
  }

  function applyReward(rewardId: string, name: string) {
    updateRouletteReward(rewardId, { appliedAt: new Date().toISOString() }, `${name} aplicado.`);
  }

  function saveGarageRoulettePrize(prize: GarageRoulettePrize) {
    if (prize.type === "nothing") {
      return {
        name: prize.name,
        detail: prize.detail,
        icon: prize.icon,
        color: prize.color,
        tone: prize.tone,
        empty: true,
      } satisfies GarageRouletteReveal;
    }

    const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
    const rewards = stored ? (JSON.parse(stored) as StoredRouletteReward[]) : [];
    const bucket: RouletteRewardBucket =
      prize.type === "dino" ? "dinos" : prize.type === "skin" ? "skins" : prize.type === "ticket" ? "roulette" : "cosmetics";
    const skinReward = prize.type === "skin" ? garageRouletteSkinReward(prize) : null;
    const dinoReward = prize.type === "dino" ? randomGarageRouletteDino() : null;
    const rewardName = dinoReward
      ? dinoReward.species
      : skinReward
        ? `${skinReward.rarity} ${skinReward.skinName}`
        : prize.type === "ticket"
          ? "Tirada en la Ruleta"
          : prize.name;
    const rewardDetail = dinoReward
      ? `Ganaste ${dinoReward.species} random al 75% prime.`
      : prize.type === "ticket"
        ? "Ganaste otra tirada. Usala desde inicio o desde la seccion Ruletas del garaje."
        : skinReward
          ? `Ganaste skin ${skinReward.rarity.toLowerCase()} ${skinReward.skinName}. Mostrada como ${skinReward.species}. ${skinUsesByRarity(skinReward.rarity)} usos.`
          : prize.detail;
    const reward: StoredRouletteReward = {
      id: `${Date.now()}-${prize.id}`,
      prizeId: prize.id,
      name: rewardName,
      detail: rewardDetail,
      type: prize.type,
      bucket,
      icon: prize.type === "ticket" ? SHARED_ROULETTE_TICKET_IMAGE : dinoReward?.image || skinReward?.image || prize.icon,
      species: dinoReward?.species || skinReward?.species,
      skinName: skinReward?.skinName,
      rarity: skinReward?.rarity,
      image: prize.type === "ticket" ? SHARED_ROULETTE_TICKET_IMAGE : dinoReward?.image || skinReward?.image || prize.icon,
      claimedAt: new Date().toISOString(),
    };
    const rewardCopies = skinReward
      ? Array.from({ length: skinUsesByRarity(skinReward.rarity) }, (_, index) => ({
          ...reward,
          id: `${Date.now()}-${prize.id}-use-${index + 1}`,
        }))
      : [reward];

    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify([...rewardCopies, ...rewards]));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));

    return {
      name: rewardName,
      detail: rewardDetail,
      icon: prize.type === "ticket" ? SHARED_ROULETTE_TICKET_IMAGE : dinoReward?.image || skinReward?.image || prize.icon,
      color: prize.color,
      tone: prize.tone,
    } satisfies GarageRouletteReveal;
  }

  function spinGarageRoulette() {
    if (garageRouletteSpinning) return;

    const prizeIndex = getWeightedGarageRoulettePrizeIndex(GARAGE_ROULETTE_PRIZES);
    const selectedPrize = GARAGE_ROULETTE_PRIZES[prizeIndex];
    const duration = 8600;
    const startRotation = garageRouletteRotation;
    const currentAngle = normalizeAngle(startRotation);
    const targetAngle = getGarageRouletteTargetRotation(prizeIndex, GARAGE_ROULETTE_PRIZES);
    const delta = (targetAngle - currentAngle + 360) % 360;
    const finalRotation = startRotation + 9000 + delta;
    const startTime = window.performance.now();

    setGarageRouletteSpinning(true);
    setGarageRouletteResult(null);
    setGarageRouletteReveal(null);
    void getGarageRouletteAudioContext();
    garageRouletteLastTickIndexRef.current = getGaragePrizeIndexFromWheelRotation(startRotation, GARAGE_ROULETTE_PRIZES);
    setGarageRoulettePreview(GARAGE_ROULETTE_PRIZES[getGaragePrizeIndexFromWheelRotation(startRotation, GARAGE_ROULETTE_PRIZES)]);

    const animateSpin = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const nextRotation = startRotation + (finalRotation - startRotation) * easeOutQuint(progress);
      const activePrizeIndex = getGaragePrizeIndexFromWheelRotation(nextRotation, GARAGE_ROULETTE_PRIZES);

      if (activePrizeIndex !== garageRouletteLastTickIndexRef.current) {
        garageRouletteLastTickIndexRef.current = activePrizeIndex;
        playGarageRouletteTick(progress);
      }

      setGarageRouletteRotation(nextRotation);
      setGarageRoulettePreview(GARAGE_ROULETTE_PRIZES[activePrizeIndex]);

      if (progress < 1) {
        garageRouletteAnimationRef.current = window.requestAnimationFrame(animateSpin);
        return;
      }

      garageRouletteAnimationRef.current = null;
      setGarageRouletteRotation(finalRotation);
      setGarageRouletteSpinning(false);
      setGarageRoulettePreview(selectedPrize);
      setGarageRouletteResult(selectedPrize);
      playGarageRouletteStopSound();
      const reveal = saveGarageRoulettePrize(selectedPrize);
      setGarageRouletteReveal(reveal || null);
      setActionMessage(
        selectedPrize.type === "nothing"
          ? "La ruleta no entrego premio esta vez."
          : `${reveal?.name || selectedPrize.name} guardado en tu garaje.`,
      );
    };

    garageRouletteAnimationRef.current = window.requestAnimationFrame(animateSpin);
  }

  function useRouletteReward(rewardId: string) {
    const updated = rouletteRewards.filter((reward) => reward.id !== rewardId);
    setRouletteRewards(updated);
    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));
    setGarageRouletteOpen(true);
    window.setTimeout(spinGarageRoulette, 180);
  }

  function reuseDinoReward(rewardId: string, species: string) {
    updateRouletteReward(rewardId, { usedAt: new Date().toISOString() }, `${species} reutilizado.`);
  }

  function openMutationPicker(dino: GarageDino) {
    if (!dino.rewardId) return;
    const selected = dino.selectedMutations || [];
    setMutationDrafts((current) => ({
      ...current,
      [dino.rewardId || ""]: [selected[0] || "", selected[1] || "", selected[2] || ""],
    }));
    setOpenMutationRewardId((current) => (current === dino.rewardId ? null : dino.rewardId || null));
  }

  function toggleMutationDraft(rewardId: string, mutation: string) {
    setMutationDrafts((current) => {
      const selected = (current[rewardId] || []).map((item) => item.trim()).filter(Boolean);
      const alreadySelected = selected.includes(mutation);
      const next = alreadySelected
        ? selected.filter((item) => item !== mutation)
        : selected.length < 3
          ? [...selected, mutation]
          : selected;

      return { ...current, [rewardId]: [next[0] || "", next[1] || "", next[2] || ""] };
    });
  }

  function saveDinoMutations(rewardId: string, species: string) {
    const selected = (mutationDrafts[rewardId] || []).map((item) => item.trim()).slice(0, 3);
    if (selected.length < 3 || selected.some((item) => !item)) {
      setActionMessage("Elige las 3 mutaciones antes de guardar.");
      return;
    }

    if (new Set(selected).size !== selected.length) {
      setActionMessage("Las mutaciones no pueden repetirse en el mismo dino.");
      return;
    }

    updateRouletteReward(rewardId, { selectedMutations: selected }, `Mutaciones guardadas para ${species}.`);
    setOpenMutationRewardId(null);
  }

  const speciesOptions = useMemo(() => {
    const options = new Set<string>();
    allDinos.forEach((dino) => options.add(dino.species));
    allSkins.forEach((skin) => options.add(skin.species));
    allCosmetics.forEach((item) => options.add(item.species));
    allRouletteUses.forEach(() => options.add("Cuenta"));
    return Array.from(options).sort((a, b) => a.localeCompare(b));
  }, [allCosmetics, allDinos, allRouletteUses, allSkins]);

  const filteredDinos = allDinos.filter(
    (dino) =>
      (species === "all" || dino.species === species) &&
      matchesText([dino.species, dino.nickname], normalizedQuery),
  );
  const filteredSkins = allSkins.filter(
    (skin) =>
      (species === "all" || skin.species === species) &&
      matchesText([skin.species, skin.skinName], normalizedQuery),
  );
  const filteredCosmetics = allCosmetics.filter(
    (item) =>
      (species === "all" || item.species === species) &&
      matchesText([item.species, item.name, item.type, item.status], normalizedQuery),
  );
  const filteredRouletteUses = allRouletteUses.filter(
    (item) =>
      (species === "all" || species === "Cuenta") &&
      matchesText(["Cuenta", item.name, item.detail], normalizedQuery),
  );

  const showDinos = mode === "all" || mode === "dinos";
  const showSkins = mode === "all" || mode === "skins";
  const showCosmetics = mode === "all" || mode === "cosmetics";
  const showRouletteUses = mode === "all" || mode === "roulette";
  const totalShown =
    (showDinos ? filteredDinos.length : 0) +
    (showSkins ? filteredSkins.length : 0) +
    (showCosmetics ? filteredCosmetics.length : 0) +
    (showRouletteUses ? filteredRouletteUses.length : 0);
  const selectedDino = selectedDinoId ? filteredDinos.find((dino) => dino.id === selectedDinoId) || null : null;
  const selectedSkin = selectedSkinId ? allSkins.find((skin) => skin.id === selectedSkinId) || null : null;
  const selectedMutationDino = openMutationRewardId ? allDinos.find((dino) => dino.rewardId === openMutationRewardId) || null : null;
  const selectedMutationDraft = openMutationRewardId ? mutationDrafts[openMutationRewardId] || ["", "", ""] : ["", "", ""];
  const selectedMutationGroup = selectedMutationDino ? speciesMutationGroup(selectedMutationDino.species) : "General";
  const selectedMutationOptions = selectedMutationDino ? mutationOptionsForSpecies(selectedMutationDino.species) : [];
  const selectedDinoMutations = selectedDino ? mutationEntries(selectedDino.mutations) : null;

  return (
    <article className="garage-panel garage-inventory-browser">
      <div className="garage-panel-heading">
        <span>Inventario</span>
        <h2>Mis cosas</h2>
      </div>

      {actionMessage ? <p className="garage-inventory-action-message">{actionMessage}</p> : null}

      <div className="garage-inventory-toolbar">
        <div className="garage-inventory-tabs" aria-label="Tipo de inventario">
          {[
            ["all", "Todo", allDinos.length + allSkins.length + allCosmetics.length + allRouletteUses.length],
            ["dinos", "Dinos", allDinos.length],
            ["skins", "Skins", allSkins.length],
            ["cosmetics", "Cosmeticos", allCosmetics.length],
            ["roulette", "Ruletas", allRouletteUses.length],
          ].map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              className={mode === key ? "is-active" : ""}
              onClick={() => setMode(key as InventoryMode)}
            >
              {label}
              <span>{count}</span>
            </button>
          ))}
        </div>

        <div className="garage-inventory-filters">
          <label>
            <span>Buscar</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nombre, especie, skin..." />
          </label>
          <label>
            <span>Especie</span>
            <select value={species} onChange={(event) => setSpecies(event.target.value)}>
              <option value="all">Todas</option>
              {speciesOptions.map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {totalShown === 0 ? <div className="garage-empty">No hay resultados con esos filtros.</div> : null}

      {showDinos && filteredDinos.length ? (
        <section className="garage-inventory-group" aria-label="Dinosaurios">
          <h3>Dinos</h3>
          <div className="garage-dino-card-grid">
            {filteredDinos.map((dino) => {
              return (
                <article className="garage-dino-card" key={dino.id} onClick={() => setSelectedDinoId(dino.id)}>
                  <div className="garage-dino-stage">
                    <div className="garage-dino-badges" aria-label="Etiquetas del dinosaurio">
                      {dino.primeElder ? <span className="garage-tag-prime">Prime</span> : null}
                      {(dino.amount || 1) > 1 ? <span>x{dino.amount}</span> : null}
                    </div>
                    <img src={dino.image || garageDinoImage(dino.species)} alt="" aria-hidden="true" />
                  </div>
                  <div className="garage-dino-body">
                    <h3>{dino.species}</h3>
                    <div className="garage-dino-size">
                      <span>Crecimiento</span>
                      <strong>{dino.growth}%</strong>
                    </div>
                    {(dino.amount || 1) > 1 ? (
                      <p className="garage-dino-summary">{(dino.amount || 1) - (dino.usedCount || 0)} disponibles</p>
                    ) : null}
                    <p className="garage-dino-date">Almacenado el {dino.parkedAt || "Sin fecha"}</p>
                    {dino.source === "roulette" && dino.rewardId ? (
                      <>
                        <div className="garage-card-action-row" onClick={(event) => event.stopPropagation()}>
                          <button className="garage-card-action" type="button" onClick={() => openMutationPicker(dino)}>
                            {openMutationRewardId === dino.rewardId ? "Cerrar mutaciones" : "Elije mutaciones"}
                          </button>
                          <button
                            className="garage-card-action"
                            type="button"
                            onClick={() => reuseDinoReward(dino.rewardId || "", dino.species)}
                            disabled={Boolean(dino.used)}
                          >
                            {dino.used ? "Reutilizado" : "Reutilizar"}
                          </button>
                          <button
                            className="garage-card-action garage-card-action-danger"
                            type="button"
                            onClick={() => setPendingDelete({ rewardId: dino.rewardId || "", label: dino.species, kind: "dino" })}
                          >
                            Eliminar
                          </button>
                        </div>
                      </>
                    ) : (
                      <button className="garage-card-action garage-card-action-status" type="button" disabled onClick={(event) => event.stopPropagation()}>
                        Reutilizable
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {showSkins && filteredSkins.length ? (
        <section className="garage-inventory-group" aria-label="Skins">
          <h3>Skins</h3>
          <div className="garage-item-card-grid">
            {filteredSkins.map((skin) => (
              <article className="garage-item-card garage-skin-card is-clickable" key={skin.id} onClick={() => setSelectedSkinId(skin.id)}>
                <div className="garage-item-stage">
                  <div className="garage-dino-badges" aria-label="Etiquetas de la skin">
                    <span>{skin.infinite ? "Infinita" : (skin.amount || 1) > 1 ? `x${skin.amount}` : "Disponible"}</span>
                  </div>
                  <img src={skin.image || garageDinoImage(skin.species)} alt="" aria-hidden="true" />
                </div>
                <div className="garage-item-body">
                  <h4>{skin.skinName}</h4>
                  <p>
                    {skin.rarity ? `${skin.rarity} / ` : ""}
                    {skin.infinite
                      ? "Uso infinito"
                      : `${skin.availableAmount ?? skin.amount ?? 1} disponible${(skin.availableAmount ?? skin.amount ?? 1) === 1 ? "" : "s"}`}
                  </p>
                  {skin.source === "roulette" && skin.rewardId ? (
                    <div className="garage-card-action-row" onClick={(event) => event.stopPropagation()}>
                      <button
                        className="garage-card-action"
                        type="button"
                        onClick={() => applyReward(skin.rewardId || "", skin.skinName)}
                        disabled={Boolean(skin.applied)}
                      >
                        {skin.applied ? "Aplicada" : "Aplicar"}
                      </button>
                      <button
                        className="garage-card-action garage-card-action-danger"
                        type="button"
                        onClick={() => setPendingDelete({ rewardId: skin.rewardId || "", label: skin.skinName, kind: "skin" })}
                      >
                        Eliminar
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {showCosmetics && filteredCosmetics.length ? (
        <section className="garage-inventory-group" aria-label="Cosmeticos">
          <h3>Cosmeticos</h3>
          <div className="garage-item-card-grid">
            {filteredCosmetics.map((item) => (
              <article className="garage-item-card garage-cosmetic-card" key={item.id}>
                <div className="garage-item-stage">
                  <div className="garage-dino-badges" aria-label="Etiquetas del cosmetico">
                    <span>{(item.amount || 1) > 1 ? `x${item.amount}` : item.type}</span>
                  </div>
                  <img src={item.image || garageDinoImage(item.species)} alt="" aria-hidden="true" />
                </div>
                <div className="garage-item-body">
                  <span>{item.type} / {item.species}</span>
                  <h4>{item.name}</h4>
                  <p>
                    {(item.amount || 1) > 1
                      ? `${item.availableAmount ?? item.amount ?? 1} disponible${(item.availableAmount ?? item.amount ?? 1) === 1 ? "" : "s"}`
                      : item.status}
                  </p>
                  {item.source === "roulette" && item.rewardId ? (
                    <div className="garage-card-action-row">
                      <button
                        className="garage-card-action"
                        type="button"
                        onClick={() => applyReward(item.rewardId || "", item.name)}
                        disabled={Boolean(item.applied)}
                      >
                        {item.applied ? "Aplicado" : item.type === "Garaje" ? "Activar" : "Aplicar"}
                      </button>
                      <button
                        className="garage-card-action garage-card-action-danger"
                        type="button"
                        onClick={() => setPendingDelete({ rewardId: item.rewardId || "", label: item.name, kind: "cosmetico" })}
                      >
                        Eliminar
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {showRouletteUses && filteredRouletteUses.length ? (
        <section className="garage-inventory-group" aria-label="Ruletas">
          <h3>Ruletas</h3>
          <div className="garage-item-card-grid">
            {filteredRouletteUses.map((item) => (
              <article className="garage-item-card garage-roulette-card" key={item.id}>
                <div className="garage-item-stage">
                  <div className="garage-dino-badges" aria-label="Estado de la ruleta">
                    <span>{item.used ? "Usada" : "Disponible"}</span>
                  </div>
                  <img src={item.image} alt="" aria-hidden="true" />
                </div>
                <div className="garage-item-body">
                  <span>Ruleta / Cuenta</span>
                  <h4>{item.name}</h4>
                  <p>{item.used ? `Activada el ${item.claimedAt}` : item.detail}</p>
                  <div className="garage-card-action-row">
                    <button
                      className="garage-card-action"
                      type="button"
                      onClick={() => useRouletteReward(item.rewardId)}
                      disabled={Boolean(item.used)}
                    >
                      {item.used ? "Usada" : "Usar"}
                    </button>
                    <button
                      className="garage-card-action garage-card-action-danger"
                      type="button"
                      onClick={() => setPendingDelete({ rewardId: item.rewardId, label: item.name, kind: "cosmetico" })}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {garageRouletteOpen ? (
        <div className="garage-detail-modal" role="dialog" aria-modal="true" aria-label="Ruleta del garaje">
          <button
            className="garage-detail-backdrop"
            type="button"
            aria-label="Cerrar ruleta"
            onClick={() => {
              if (!garageRouletteSpinning) setGarageRouletteOpen(false);
            }}
          />
          <section className="home-v5-modal-panel home-v5-roulette-modal-panel garage-roulette-modal-panel">
            <button className="home-v5-modal-close" type="button" disabled={garageRouletteSpinning} onClick={() => setGarageRouletteOpen(false)}>
              Cerrar
            </button>
            {garageRouletteReveal ? (
              <>
                {!garageRouletteReveal.empty ? <div className="home-v5-roulette-confetti" aria-hidden="true">
                  {Array.from({ length: 28 }).map((_, index) => (
                    <i
                      key={index}
                      style={
                        {
                          "--confetti-color": ["#4fdf77", "#f4bb4a", "#35c7ff", "#a765ff", "#ff6fa8", "#ff7b3d"][index % 6],
                          "--confetti-left": `${4 + ((index * 13) % 92)}%`,
                          "--confetti-delay": `${(index % 9) * 0.08}s`,
                          "--confetti-drift": `${((index % 7) - 3) * 18}px`,
                          "--confetti-rotate": `${120 + index * 23}deg`,
                        } as CSSProperties
                      }
                    />
                  ))}
                </div> : null}
                <div className={`home-v5-roulette-win home-v5-roulette-prize-popup ${garageRouletteReveal.empty ? "is-empty" : ""}`}>
                  <div
                    className={`home-v5-roulette-win-icon is-${garageRouletteReveal.tone}`}
                    style={{ "--focus-color": garageRouletteReveal.color } as CSSProperties}
                  >
                    <img src={garageRouletteReveal.icon} alt="" />
                  </div>
                  <span>{garageRouletteReveal.empty ? "Resultado" : "Premio ganado"}</span>
                  <strong>{garageRouletteReveal.name}</strong>
                  <p>{garageRouletteReveal.detail}</p>
                  <button className="home-v5-modal-action home-v5-modal-action-claim" type="button" onClick={() => setGarageRouletteOpen(false)}>
                    Volver al garaje
                  </button>
                </div>
              </>
            ) : null}
            <span className="home-v5-kicker">Suerte del refugio</span>
            <h2>Ruleta</h2>

            <div className="home-v5-roulette-layout garage-roulette-embed">
              <div className={`home-v5-relic-roulette ${garageRouletteSpinning ? "is-spinning" : ""}`}>
                <div
                  className="home-v5-relic-stage"
                  style={{ "--wheel-rotation": `${garageRouletteRotation}deg` } as CSSProperties}
                >
                  <div
                    className="home-v5-relic-wheel"
                    style={{ background: getGarageRouletteWheelBackground(GARAGE_ROULETTE_PRIZES) }}
                    aria-hidden="true"
                  />
                  <div className="home-v5-relic-prize-ring" aria-hidden="true" />
                  <div className="home-v5-relic-core" aria-live={garageRouletteSpinning ? "polite" : "off"}>
                    <div
                      className={`home-v5-relic-core-icon is-${garageRoulettePreview.tone}`}
                      style={{ "--focus-color": garageRoulettePreview.color } as CSSProperties}
                    >
                      <img src={garageRoulettePreview.icon} alt="" />
                    </div>
                    <strong>{garageRoulettePreview.name}</strong>
                  </div>
                  <div className="home-v5-relic-pointer-orbit" aria-hidden="true">
                    <div className="home-v5-relic-top" />
                  </div>
                </div>
                <div className="home-v5-relic-pedestal" aria-hidden="true" />
              </div>

              <div className="home-v5-roulette-panel">
                <span>{garageRouletteSpinning ? "Girando..." : garageRouletteResult ? "Resultado" : "Preparando"}</span>
                <h3>{garageRouletteReveal?.name || garageRouletteResult?.name || garageRoulettePreview.name}</h3>
                <p>{garageRouletteReveal?.detail || garageRouletteResult?.detail || "La rueda se dispara automaticamente al usar la tirada."}</p>
                {garageRouletteResult ? (
                  <button className="home-v5-modal-action" type="button" onClick={() => setGarageRouletteOpen(false)}>
                    Volver al garaje
                  </button>
                ) : null}
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {selectedMutationDino && openMutationRewardId ? (
        <div className="garage-detail-modal" role="dialog" aria-modal="true" aria-label={`Elegir mutaciones de ${selectedMutationDino.species}`}>
          <button className="garage-detail-backdrop" type="button" aria-label="Cerrar mutaciones" onClick={() => setOpenMutationRewardId(null)} />
          <section className="garage-mutation-modal-panel">
            <span>Mutaciones del dino</span>
            <h2>{selectedMutationDino.species}</h2>
            <p>
              Lista {selectedMutationGroup.toLowerCase()} de Evrima. Toca 3 mutaciones diferentes para guardarlas en este dinosaurio.
            </p>
            <div className="garage-mutation-selected-row" aria-label="Mutaciones elegidas">
              {[0, 1, 2].map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className={selectedMutationDraft[slot] ? "garage-mutation-pill is-filled" : "garage-mutation-pill"}
                  onClick={() => {
                    if (selectedMutationDraft[slot]) toggleMutationDraft(openMutationRewardId, selectedMutationDraft[slot]);
                  }}
                  disabled={!selectedMutationDraft[slot]}
                >
                  {selectedMutationDraft[slot] || `Ranura ${slot + 1}`}
                </button>
              ))}
            </div>
            <div className="garage-mutation-option-grid">
              {selectedMutationOptions.map((option) => {
                const selected = selectedMutationDraft.includes(option);
                const full = selectedMutationDraft.filter(Boolean).length >= 3;
                return (
                  <button
                    type="button"
                    key={option}
                    className={selected ? "garage-mutation-option is-selected" : "garage-mutation-option"}
                    onClick={() => toggleMutationDraft(openMutationRewardId, option)}
                    disabled={!selected && full}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
            <div className="garage-confirm-actions">
              <button type="button" className="garage-card-action" onClick={() => setOpenMutationRewardId(null)}>
                Cancelar
              </button>
              <button type="button" className="garage-card-action" onClick={() => saveDinoMutations(openMutationRewardId, selectedMutationDino.species)}>
                Guardar mutaciones
              </button>
            </div>
          </section>
        </div>
      ) : null}

      {selectedDino ? (
        <div className="garage-detail-modal" role="dialog" aria-modal="true" aria-label={`Detalle de ${selectedDino.species}`}>
          <button className="garage-detail-backdrop" type="button" aria-label="Cerrar detalle" onClick={() => setSelectedDinoId(null)} />
          <section className="garage-detail-panel">
            <button type="button" className="garage-detail-close" onClick={() => setSelectedDinoId(null)}>
              Cerrar
            </button>
            <div className="garage-detail-art">
              <img src={selectedDino.image || garageDinoImage(selectedDino.species)} alt="" aria-hidden="true" />
            </div>
            <div className="garage-detail-copy">
              <span>Dino guardado</span>
              <h2>{selectedDino.species}</h2>
              <p>{selectedDino.detail || `Almacenado el ${selectedDino.parkedAt || "Sin fecha"}.`}</p>
              <dl>
                <div>
                  <dt>Crecimiento</dt>
                  <dd>{selectedDino.growth}%</dd>
                </div>
                <div>
                  <dt>Skin</dt>
                  <dd>Sin skin</dd>
                </div>
                <div>
                  <dt>Estado</dt>
                  <dd>{selectedDino.primeElder ? "Prime" : "Normal"}</dd>
                </div>
              </dl>
              <div className="garage-detail-mutations">
                <strong>Mutaciones</strong>
                <div>
                  {selectedDinoMutations?.slots.length
                    ? selectedDinoMutations.slots.map((mutation) => <span key={mutation}>{mutation}</span>)
                    : <em>Sin datos</em>}
                </div>
                <strong>Herencia</strong>
                <div>
                  {selectedDinoMutations?.parent.length
                    ? selectedDinoMutations.parent.map((mutation) => <span key={mutation}>{mutation}</span>)
                    : <em>Sin datos</em>}
                </div>
                <strong>Elder</strong>
                <div>
                  {selectedDinoMutations?.elder.length
                    ? selectedDinoMutations.elder.map((mutation) => <span key={mutation}>{mutation}</span>)
                    : <em>Sin datos</em>}
                </div>
              </div>
            </div>
          </section>
        </div>
      ) : null}

      {selectedSkin ? (
        <div className="garage-detail-modal" role="dialog" aria-modal="true" aria-label={`Detalle de skin ${selectedSkin.skinName}`}>
          <button className="garage-detail-backdrop" type="button" aria-label="Cerrar skin" onClick={() => setSelectedSkinId(null)} />
          <section className="garage-detail-panel garage-skin-detail-panel">
            <button type="button" className="garage-detail-close" onClick={() => setSelectedSkinId(null)}>
              Cerrar
            </button>
            <div className="garage-detail-art garage-skin-detail-art">
              <img src={selectedSkin.image || garageDinoImage(selectedSkin.species)} alt="" aria-hidden="true" />
            </div>
            <div className="garage-detail-copy">
              <span>Skin guardada</span>
              <h2>{selectedSkin.skinName}</h2>
              <p>{skinLore(selectedSkin)}</p>
              <dl>
                <div>
                  <dt>Especie</dt>
                  <dd>{selectedSkin.species}</dd>
                </div>
                <div>
                  <dt>Rareza</dt>
                  <dd>{selectedSkin.rarity || "Especial"}</dd>
                </div>
                <div>
                  <dt>Usos</dt>
                  <dd>
                    {selectedSkin.infinite
                      ? "Infinita"
                      : `${selectedSkin.availableAmount ?? selectedSkin.amount ?? 1}/${selectedSkin.amount ?? 1}`}
                  </dd>
                </div>
              </dl>
              {selectedSkin.detail ? <p>{selectedSkin.detail}</p> : null}
              {selectedSkin.source === "roulette" && selectedSkin.rewardId ? (
                <div className="garage-detail-actions">
                  <button
                    className="garage-card-action"
                    type="button"
                    onClick={() => applyReward(selectedSkin.rewardId || "", selectedSkin.skinName)}
                    disabled={Boolean(selectedSkin.applied)}
                  >
                    {selectedSkin.applied ? "Aplicada" : "Aplicar"}
                  </button>
                  <button
                    className="garage-card-action garage-card-action-danger"
                    type="button"
                    onClick={() => setPendingDelete({ rewardId: selectedSkin.rewardId || "", label: selectedSkin.skinName, kind: "skin" })}
                  >
                    Eliminar
                  </button>
                </div>
              ) : null}
            </div>
          </section>
        </div>
      ) : null}

      {pendingDelete ? (
        <div className="garage-detail-modal" role="dialog" aria-modal="true" aria-label={`Eliminar ${pendingDelete.label}`}>
          <button className="garage-detail-backdrop" type="button" aria-label="Cancelar eliminado" onClick={() => setPendingDelete(null)} />
          <section className="garage-confirm-panel">
            <span>Confirmar eliminado</span>
            <h2>Eliminar {pendingDelete.kind}</h2>
            <p>
              Vas a borrar <strong>{pendingDelete.label}</strong> de tu garaje. Esta accion no se puede deshacer.
            </p>
            <div className="garage-confirm-actions">
              <button type="button" className="garage-card-action" onClick={() => setPendingDelete(null)}>
                Cancelar
              </button>
              <button type="button" className="garage-card-action garage-card-action-danger" onClick={confirmDeleteReward}>
                Si, eliminar
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </article>
  );
}
