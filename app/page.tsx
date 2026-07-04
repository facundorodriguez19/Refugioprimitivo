"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import Link from "next/link";
import PatreonDiscordGate from "./PatreonDiscordGate";

type Quest = {
  id: string;
  cadence: "Diaria" | "Semanal";
  title: string;
  desc: string;
  progress: number;
  target: number;
  reward: number;
  claimed: boolean;
};

type MissionFilter = "Todas" | "Diaria" | "Semanal";

type Prize = {
  id: string;
  name: string;
  short: string;
  detail: string;
  type: "coins" | "skin" | "dino" | "item" | "boost" | "ticket" | "nothing";
  value: number;
  tone: "gold" | "cyan" | "ember" | "violet" | "green";
  weight: number;
  icon: string;
  color: string;
};

type RouletteRewardBucket = "dinos" | "skins" | "cosmetics" | "roulette";

type RouletteDinoReward = {
  species: string;
  image: string;
};

type RouletteSkinReward = {
  species: string;
  skinName: string;
  rarity: "Comun" | "Rara" | "Legendaria";
  image: string;
};

type StoredRouletteReward = {
  id: string;
  prizeId: string;
  name: string;
  detail: string;
  type: Prize["type"];
  bucket: RouletteRewardBucket;
  icon: string;
  species?: string;
  skinName?: string;
  rarity?: string;
  image?: string;
  claimedAt: string;
  appliedAt?: string;
  usedAt?: string;
};

type RouletteClaimReveal = {
  name: string;
  detail: string;
  icon: string;
  color: string;
};

type PendingRouletteReward = {
  prizeId: string;
  dinoReward?: RouletteDinoReward;
  skinReward?: RouletteSkinReward;
  createdAt: string;
};

type HomeIcon = "coin" | "kills" | "hours" | "missions" | "roulette";

type IconProps = {
  className?: string;
};

const IconMission = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7 3h10l2 2v16H5V5l2-2Zm1 3v12h8V6H8Zm2 2h4v2h-4V8Zm0 4h5v2h-5v-2Z" />
  </svg>
);

const IconRoulette = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8a9.2 9.2 0 1 0 0 18.4 9.2 9.2 0 0 0 0-18.4Zm1.2 2.6a6.7 6.7 0 0 1 4.8 4.8h-4.8V5.4Zm-2.4 0v4.8H6a6.7 6.7 0 0 1 4.8-4.8Zm0 13.2A6.7 6.7 0 0 1 6 13.8h4.8v4.8Zm2.4 0v-4.8H18a6.7 6.7 0 0 1-4.8 4.8Z" />
  </svg>
);

const IconKills = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6.2 3.2 5.8 5.8 5.8-5.8 3 3-5.8 5.8 5.8 5.8-3 3-5.8-5.8-5.8 5.8-3-3 5.8-5.8-5.8-5.8 3-3Z" />
  </svg>
);

const IconHours = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm1.2 4v4.3l3.4 2-.9 1.7-4.7-2.8V7h2.2Z" />
  </svg>
);

function HomeIconGlyph({ kind, className }: { kind: HomeIcon; className?: string }) {
  if (kind === "missions") return <IconMission className={className} />;
  if (kind === "roulette") return <IconRoulette className={className} />;
  if (kind === "kills") return <IconKills className={className} />;
  if (kind === "hours") return <IconHours className={className} />;
  return <img className={className} src="/oraculo/refucoin.webp" alt="" aria-hidden="true" />;
}

const homeImages = {
  // Cambia estas rutas para reemplazar manualmente las imagenes principales del home.
  hero: "/oraculo/refugio-primitivo-hero.webp",
  duel: "/oraculo/duelo-apex-rain.png",
  missions: "/oraculo/misiones-pantano-nocturno.png",
  roulette: "/oraculo/ruleta-premios-jungla.png",
};

const DISCORD_INVITE_URL = "https://discord.com/invite/refugioprimitivo";

const initialQuests: Quest[] = [
  { id: "daily-deer", cadence: "Diaria", title: "Rastro de Ciervos", desc: "Mata 4 ciervos sin morir durante la jornada.", progress: 2, target: 4, reward: 180, claimed: false },
  { id: "daily-boar", cadence: "Diaria", title: "Colmillos en la Selva", desc: "Mata 3 jabalies y vuelve con vida.", progress: 1, target: 3, reward: 180, claimed: false },
  { id: "daily-water", cadence: "Diaria", title: "Sed Controlada", desc: "Bebe 5 veces sin morir entre cada toma.", progress: 3, target: 5, reward: 160, claimed: false },
  { id: "daily-places", cadence: "Diaria", title: "Ruta del Explorador", desc: "Visita 3 zonas marcadas del mapa activo.", progress: 1, target: 3, reward: 220, claimed: false },
  { id: "weekly-prime", cadence: "Semanal", title: "Ascenso a Prime", desc: "Sube 2 dinosaurios a Prime durante la semana.", progress: 0, target: 2, reward: 900, claimed: false },
  { id: "weekly-eggs", cadence: "Semanal", title: "Nido Protegido", desc: "Pon huevos, entomba y protege una nidada completa.", progress: 0, target: 1, reward: 750, claimed: false },
  { id: "weekly-streak", cadence: "Semanal", title: "Prime Consecutivo", desc: "Consigue Prime 3 veces seguidas sin cortar la racha.", progress: 1, target: 3, reward: 1100, claimed: false },
];

const missionFilters: { id: MissionFilter; label: string }[] = [
  { id: "Todas", label: "Todas" },
  { id: "Diaria", label: "Diarias" },
  { id: "Semanal", label: "Semanales" },
];

const roulettePrizes: Prize[] = [
  {
    id: "diet-perfect-a",
    name: "Dieta Prefecta",
    short: "Dieta",
    detail: "Dieta perfecta para preparar tu siguiente progreso.",
    type: "boost",
    value: 0,
    tone: "green",
    weight: 10,
    icon: "/oraculo/ruleta-icon-dieta-perfecta.png",
    color: "#4fdf77",
  },
  {
    id: "prime-condition-a",
    name: "Condicion Prime",
    short: "Prime",
    detail: "Condicion prime aplicada a una recompensa valida.",
    type: "boost",
    value: 0,
    tone: "gold",
    weight: 10,
    icon: "/oraculo/ruleta-icon-condicion-prime.png",
    color: "#f4bb4a",
  },
  {
    id: "dino-random-a",
    name: "Dino Random",
    short: "Dino",
    detail: "Ticket para reclamar un dinosaurio random.",
    type: "dino",
    value: 0,
    tone: "cyan",
    weight: 8,
    icon: "/oraculo/ruleta-icon-dino-random.png",
    color: "#35c7ff",
  },
  {
    id: "extra-spin-a",
    name: "Otro TIRO",
    short: "Otro tiro",
    detail: "Un giro extra para volver a probar suerte.",
    type: "ticket",
    value: 0,
    tone: "cyan",
    weight: 6,
    icon: "/oraculo/ruleta-icon-respin.png",
    color: "#347dff",
  },
  {
    id: "legendary-skin-a",
    name: "Skin legendaria",
    short: "Skin leg.",
    detail: "Skin aleatoria legendaria de 2 usos.",
    type: "skin",
    value: 0,
    tone: "violet",
    weight: 6,
    icon: "/oraculo/ruleta-icon-skin-random.png",
    color: "#a765ff",
  },
  {
    id: "rare-skin-a",
    name: "Skin rara",
    short: "Skin rara",
    detail: "Skin aleatoria rara de 3 usos.",
    type: "skin",
    value: 0,
    tone: "violet",
    weight: 8,
    icon: "/oraculo/ruleta-icon-skin-random.png",
    color: "#8f7dff",
  },
  {
    id: "normal-skin-a",
    name: "skin normal",
    short: "Skin",
    detail: "Skin normal de 5 usos.",
    type: "skin",
    value: 0,
    tone: "violet",
    weight: 10,
    icon: "/oraculo/ruleta-icon-skin-random.png",
    color: "#ff6fa8",
  },
  {
    id: "garage-slot-a",
    name: "1 slot garaje",
    short: "+1 garage",
    detail: "Un slot extra de garaje. Probabilidad bajisima.",
    type: "item",
    value: 0,
    tone: "gold",
    weight: 1,
    icon: "/oraculo/ruleta-icon-slot-garaje.png",
    color: "#ff7b3d",
  },
  {
    id: "thanks-a",
    name: "Gracias por participar",
    short: "Gracias",
    detail: "Esta casilla no entrega premio.",
    type: "nothing",
    value: 0,
    tone: "ember",
    weight: 12,
    icon: "/oraculo/ruleta-nada.svg",
    color: "#68717e",
  },
  {
    id: "diet-perfect-b",
    name: "Dieta Prefecta",
    short: "Dieta",
    detail: "Dieta perfecta para preparar tu siguiente progreso.",
    type: "boost",
    value: 0,
    tone: "green",
    weight: 10,
    icon: "/oraculo/ruleta-icon-dieta-perfecta.png",
    color: "#4fdf77",
  },
  {
    id: "prime-condition-b",
    name: "Condicion Prime",
    short: "Prime",
    detail: "Condicion prime aplicada a una recompensa valida.",
    type: "boost",
    value: 0,
    tone: "gold",
    weight: 10,
    icon: "/oraculo/ruleta-icon-condicion-prime.png",
    color: "#f4bb4a",
  },
  {
    id: "dino-random-b",
    name: "Dino Random",
    short: "Dino",
    detail: "Ticket para reclamar un dinosaurio random.",
    type: "dino",
    value: 0,
    tone: "cyan",
    weight: 8,
    icon: "/oraculo/ruleta-icon-dino-random.png",
    color: "#35c7ff",
  },
  {
    id: "extra-spin-b",
    name: "Otro TIRO",
    short: "Otro tiro",
    detail: "Un giro extra para volver a probar suerte.",
    type: "ticket",
    value: 0,
    tone: "cyan",
    weight: 6,
    icon: "/oraculo/ruleta-icon-respin.png",
    color: "#347dff",
  },
  {
    id: "normal-skin-b",
    name: "skin normal",
    short: "Skin",
    detail: "Skin normal de 5 usos.",
    type: "skin",
    value: 0,
    tone: "violet",
    weight: 10,
    icon: "/oraculo/ruleta-icon-skin-random.png",
    color: "#ff6fa8",
  },
  {
    id: "thanks-b",
    name: "Gracias por participar",
    short: "Gracias",
    detail: "Esta casilla no entrega premio.",
    type: "nothing",
    value: 0,
    tone: "ember",
    weight: 12,
    icon: "/oraculo/ruleta-nada.svg",
    color: "#68717e",
  },
];

const ROULETTE_REWARDS_STORAGE_KEY = "oraculo:roulette-rewards:v1";
const ROULETTE_PENDING_REWARD_STORAGE_KEY = "oraculo:roulette-pending-reward:v1";
const SHARED_ROULETTE_TICKET_IMAGE = "/oraculo/tienda-tirada-ruleta.png";
const GARAGE_SLOTS_STORAGE_KEY = "oraculo:garage-slots:v1";
const GARAGE_SLOTS_UPDATE_EVENT = "oraculo_garage_slots_update";

const rouletteDinoRewards: RouletteDinoReward[] = [
  { species: "Allosaurus", image: "/oraculo/arkadia-skins/allosaurus__default.png" },
  { species: "Beipiaosaurus", image: "/oraculo/arkadia-skins/beipiaosaurus__default.png" },
  { species: "Carnotaurus", image: "/oraculo/arkadia-skins/carnotaurus__default.png" },
  { species: "Ceratosaurus", image: "/oraculo/arkadia-skins/ceratosaurus__default.png" },
  { species: "Deinosuchus", image: "/oraculo/arkadia-skins/deinosuchus__default.png" },
  { species: "Diabloceratops", image: "/oraculo/arkadia-skins/diabloceratops__default.png" },
  { species: "Dilophosaurus", image: "/oraculo/arkadia-skins/dilophosaurus__default.png" },
  { species: "Dryosaurus", image: "/oraculo/arkadia-skins/dryosaurus__default.png" },
  { species: "Gallimimus", image: "/oraculo/arkadia-skins/gallimimus__default.png" },
  { species: "Herrerasaurus", image: "/oraculo/arkadia-skins/herrerasaurus__default.png" },
  { species: "Hypsilophodon", image: "/oraculo/arkadia-skins/hypsilophodon__default.png" },
  { species: "Kentrosaurus", image: "/oraculo/arkadia-skins/kentrosaurus__default.png" },
  { species: "Maiasaura", image: "/oraculo/arkadia-skins/maiasaura__default.png" },
  { species: "Omniraptor", image: "/oraculo/arkadia-skins/omniraptor__default.png" },
  { species: "Pachycephalosaurus", image: "/oraculo/arkadia-skins/pachycephalosaurus__default.png" },
  { species: "Pteranodon", image: "/oraculo/arkadia-skins/pteranodon__default.png" },
  { species: "Stegosaurus", image: "/oraculo/arkadia-skins/stegosaurus__default.png" },
  { species: "Tenontosaurus", image: "/oraculo/arkadia-skins/tenontosaurus__default.png" },
  { species: "Triceratops", image: "/oraculo/arkadia-skins/triceratops__default.png" },
  { species: "Troodon", image: "/oraculo/arkadia-skins/troodon__default.png" },
  { species: "Tyrannosaurus", image: "/oraculo/arkadia-skins/tyrannosaurus__default.png" },
];

const rouletteSkinRewards: RouletteSkinReward[] = [
  { species: "Allosaurus", skinName: "Azul Hielo", rarity: "Comun", image: "/oraculo/arkadia-skins/allosaurus__blue_white.png" },
  { species: "Carnotaurus", skinName: "Blanco Naranja", rarity: "Comun", image: "/oraculo/arkadia-skins/carnotaurus__white_orange.png" },
  { species: "Ceratosaurus", skinName: "Rojo Negro", rarity: "Rara", image: "/oraculo/arkadia-skins/ceratosaurus__red_black.png" },
  { species: "Deinosuchus", skinName: "Verde Oro", rarity: "Rara", image: "/oraculo/arkadia-skins/deinosuchus__green_gold.png" },
  { species: "Kentrosaurus", skinName: "Verde Oro", rarity: "Rara", image: "/oraculo/arkadia-skins/kentrosaurus__green_gold.png" },
  { species: "Omniraptor", skinName: "Purpura Cyan", rarity: "Legendaria", image: "/oraculo/arkadia-skins/omniraptor__purple_cyan.png" },
  { species: "Tyrannosaurus", skinName: "Rojo Negro", rarity: "Legendaria", image: "/oraculo/arkadia-skins/tyrannosaurus__red_black.png" },
];

function getRouletteTotalWeight(prizes: Prize[]) {
  return prizes.reduce((total, prize) => total + prize.weight, 0);
}

function getPrizeChance(prize: Prize, prizes: Prize[]) {
  const chance = (prize.weight / getRouletteTotalWeight(prizes)) * 100;
  return `${chance.toFixed(chance < 10 ? 1 : 0)}%`;
}

function normalizeAngle(angle: number) {
  return ((angle % 360) + 360) % 360;
}

function getWeightedPrizeIndex(prizes: Prize[]) {
  const totalWeight = getRouletteTotalWeight(prizes);
  let roll = Math.random() * totalWeight;

  for (let index = 0; index < prizes.length; index += 1) {
    roll -= prizes[index].weight;
    if (roll <= 0) return index;
  }

  return prizes.length - 1;
}

function getRouletteStartOffset(prizes: Prize[]) {
  const totalWeight = getRouletteTotalWeight(prizes);
  const firstSweep = totalWeight ? (prizes[0].weight / totalWeight) * 360 : 0;
  return -firstSweep / 2;
}

function getRouletteSegments(prizes: Prize[]) {
  const totalWeight = getRouletteTotalWeight(prizes);
  let cursor = 0;

  return prizes.map((prize, index) => {
    const sweep = totalWeight ? (prize.weight / totalWeight) * 360 : 360 / prizes.length;
    const start = cursor;
    const end = cursor + sweep;
    cursor = end;

    return {
      prize,
      index,
      start,
      end,
      center: start + sweep / 2,
      sweep,
    };
  });
}

function getPrizeIndexFromWheelRotation(rotation: number, prizes: Prize[]) {
  const pointerAngle = normalizeAngle(-rotation);
  const relativeAngle = normalizeAngle(pointerAngle - getRouletteStartOffset(prizes));
  const segment = getRouletteSegments(prizes).find((item) => relativeAngle >= item.start && relativeAngle < item.end);
  return segment?.index ?? prizes.length - 1;
}

function getRouletteTargetRotation(prizeIndex: number, prizes: Prize[]) {
  const segment = getRouletteSegments(prizes)[prizeIndex];
  return normalizeAngle(-(getRouletteStartOffset(prizes) + segment.center));
}

function getRouletteRewardBucket(prize: Prize): RouletteRewardBucket | null {
  if (prize.type === "dino") return "dinos";
  if (prize.type === "skin") return "skins";
  if (prize.id.startsWith("garage-slot")) return null;
  if (prize.type === "boost" || prize.type === "item") return "cosmetics";
  return null;
}

function getRandomRouletteDino() {
  return rouletteDinoRewards[Math.floor(Math.random() * rouletteDinoRewards.length)];
}

function isNormalSkinPrize(prize?: Prize) {
  const text = `${prize?.id || ""} ${prize?.name || ""} ${prize?.detail || ""}`.toLowerCase();
  return (
    text.includes("normal-skin") ||
    text.includes("skin normal") ||
    text.includes("skin basica") ||
    text.includes("skin básica") ||
    text.includes("comun") ||
    text.includes("común")
  );
}

function isLegendarySkinPrize(prize?: Prize) {
  const text = `${prize?.id || ""} ${prize?.name || ""} ${prize?.detail || ""}`.toLowerCase();
  return text.includes("legendary-skin") || text.includes("legendaria");
}

function isRareSkinPrize(prize?: Prize) {
  const text = `${prize?.id || ""} ${prize?.name || ""} ${prize?.detail || ""}`.toLowerCase();
  return text.includes("rare-skin") || text.includes("skin rara") || text.includes("rara");
}

function getRandomRouletteSkin(prize?: Prize) {
  const pool =
    isNormalSkinPrize(prize)
      ? rouletteSkinRewards.filter((skin) => skin.rarity === "Comun")
      : isRareSkinPrize(prize)
        ? rouletteSkinRewards.filter((skin) => skin.rarity === "Rara")
      : isLegendarySkinPrize(prize)
        ? rouletteSkinRewards.filter((skin) => skin.rarity === "Legendaria")
        : rouletteSkinRewards;
  const rewards = pool.length ? pool : rouletteSkinRewards;
  return rewards[Math.floor(Math.random() * rewards.length)];
}

function skinUsesByRarity(rarity?: RouletteSkinReward["rarity"] | string) {
  if (rarity === "Legendaria") return 2;
  if (rarity === "Rara") return 3;
  return 5;
}

function getRouletteWheelBackground(prizes: Prize[]) {
  const sectors = getRouletteSegments(prizes)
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
    `conic-gradient(from ${getRouletteStartOffset(prizes).toFixed(3)}deg, ${sectors})`,
  ].join(", ");
}

function getRouletteLegendItems(prizes: Prize[]) {
  const totalWeight = getRouletteTotalWeight(prizes);
  const grouped = new Map<string, { name: string; color: string; weight: number }>();

  prizes.forEach((prize) => {
    const current = grouped.get(prize.name);
    if (current) {
      current.weight += prize.weight;
      return;
    }

    grouped.set(prize.name, { name: prize.name, color: prize.color, weight: prize.weight });
  });

  return Array.from(grouped.values()).map((item) => {
    const chance = totalWeight ? (item.weight / totalWeight) * 100 : 0;
    return {
      ...item,
      chance: `${chance.toFixed(chance < 10 ? 1 : 0)}%`,
    };
  });
}

function easeOutQuint(progress: number) {
  return 1 - (1 - progress) ** 5;
}

function RouletteConfetti() {
  const colors = ["#4fdf77", "#f4bb4a", "#35c7ff", "#a765ff", "#ff6fa8", "#ff7b3d"];

  return (
    <div className="home-v5-roulette-confetti" aria-hidden="true">
      {Array.from({ length: 28 }).map((_, index) => (
        <i
          key={index}
          style={
            {
              "--confetti-color": colors[index % colors.length],
              "--confetti-left": `${4 + ((index * 13) % 92)}%`,
              "--confetti-delay": `${(index % 9) * 0.08}s`,
              "--confetti-drift": `${((index % 7) - 3) * 18}px`,
              "--confetti-rotate": `${120 + index * 23}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

function RouletteRelic({
  prizes,
  rotation,
  focusPrize,
  spinning,
  compact = false,
}: {
  prizes: Prize[];
  rotation: number;
  focusPrize: Prize;
  spinning: boolean;
  compact?: boolean;
}) {
  return (
    <div className={`home-v5-relic-roulette ${compact ? "is-compact" : ""} ${spinning ? "is-spinning" : ""}`}>
      <div
        className="home-v5-relic-stage"
        style={
          {
            "--wheel-rotation": `${rotation}deg`,
          } as CSSProperties
        }
      >
        <div
          className="home-v5-relic-wheel"
          style={{ background: getRouletteWheelBackground(prizes) }}
          aria-hidden="true"
        />
        <div className="home-v5-relic-prize-ring" aria-hidden="true" />
        <div className="home-v5-relic-core" aria-live={spinning ? "polite" : "off"}>
          <div
            className={`home-v5-relic-core-icon is-${focusPrize.tone}`}
            style={{ "--focus-color": focusPrize.color } as CSSProperties}
          >
            <img src={focusPrize.icon} alt="" />
          </div>
          <strong>{focusPrize.name}</strong>
        </div>
        <div className="home-v5-relic-pointer-orbit" aria-hidden="true">
          <div className="home-v5-relic-top" />
        </div>
      </div>
      <div className="home-v5-relic-pedestal" aria-hidden="true" />
    </div>
  );
}

const quickAccess = [
  {
    href: "/mapa",
    title: "Mapa vivo",
    label: "Isla activa",
    text: "Ubicacion, amigos y zonas clave.",
    image: "/oraculo/mapa-vivo-nuevo.png",
  },
  {
    href: "/garaje",
    title: "Garaje",
    label: "Steam privado",
    text: "Dinos guardados, tokens y skins.",
    image: "/oraculo/rp-garage-night.webp",
  },
  {
    href: "/tienda",
    title: "Tienda",
    label: "Mercado",
    text: "Dinos, skins y recompensas para gastar tus RefuCoins.",
    image: "/oraculo/rp-jungle-outpost.webp",
  },
];

const serverAccess = [
  {
    tag: "Games",
    title: "En desarrollo",
    text: "Modulo de juegos en mantenimiento hasta abrir modos estables.",
    image: "/oraculo/dino-carreras.png",
    href: "/games",
  },
  {
    tag: "Ranking",
    title: "Leyendas",
    text: "Muertes, kills y horas jugadas de los jugadores activos.",
    image: "/oraculo/rp-raptor-pack.webp",
    href: "/ranking",
  },
  {
    tag: "Soporte",
    title: "Ayuda del refugio",
    text: "Guias y respuestas para jugadores nuevos o activos.",
    image: "/oraculo/soporte-refugio.png",
    href: "/soporte",
  },
];

const patronPlans = [
  {
    title: "Superviviente",
    price: "5$/mes",
    badge: "Patreon Refugio",
    image: "/oraculo/patreon-superviviente.png",
    benefits: [
      "25.000 RefuCoins/mes",
      "Rol exclusivo Discord",
      "5 slots de garaje",
      "2 tiradas en la ruleta",
      "Skins exclusivas rango Superviviente",
    ],
  },
  {
    title: "Prime",
    price: "10$/mes",
    badge: "Rango Prime",
    image: "/oraculo/patreon-prime.png",
    benefits: [
      "50.000 RefuCoins/mes",
      "Rol exclusivo Discord",
      "10 slots de garaje",
      "5 tiradas ruleta",
      "Acceso VIP sin colas al servidor",
      "Skins exclusivas rango Prime y Superviviente",
    ],
  },
  {
    title: "Ancestral",
    price: "15$/mes",
    badge: "Rango Ancestral",
    image: "/oraculo/patreon-ancestral.png",
    benefits: [
      "75.000 RefuCoins/mes",
      "Rango exclusivo Discord",
      "20 slots de garaje",
      "10 tiradas ruleta",
      "Acceso VIP sin colas al servidor",
      "Skin exclusiva personalizada solo para ti",
      "Skins exclusivas rango Ancestral y rangos inferiores",
    ],
  },
];

export default function HomePage() {
  const [activePopup, setActivePopup] = useState<"missions" | "roulette" | null>(null);
  const [quests, setQuests] = useState<Quest[]>(initialQuests);
  const [missionFilter, setMissionFilter] = useState<MissionFilter>("Todas");
  const [missionMessage, setMissionMessage] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rouletteRotation, setRouletteRotation] = useState(0);
  const [rouletteResult, setRouletteResult] = useState<Prize | null>(null);
  const [roulettePreview, setRoulettePreview] = useState<Prize>(roulettePrizes[0]);
  const [rouletteClaimed, setRouletteClaimed] = useState(false);
  const [rouletteClaimMessage, setRouletteClaimMessage] = useState<string | null>(null);
  const [rouletteClaimReveal, setRouletteClaimReveal] = useState<RouletteClaimReveal | null>(null);
  const [rouletteExtraSpins, setRouletteExtraSpins] = useState(0);
  const [roulettePendingReward, setRoulettePendingReward] = useState<PendingRouletteReward | null>(null);
  const rouletteAnimationRef = useRef<number | null>(null);
  const rouletteAudioContextRef = useRef<AudioContext | null>(null);
  const rouletteLastTickIndexRef = useRef<number | null>(null);

  useEffect(() => {
    const savedQuests = window.localStorage.getItem("oraculo:quests:v1");
    if (savedQuests) {
      try {
        const parsedQuests = JSON.parse(savedQuests) as Partial<Quest>[];
        const hydratedQuests = initialQuests.map((baseQuest) => {
          const savedQuest = parsedQuests.find((quest) => quest.id === baseQuest.id);
          return savedQuest
            ? {
                ...baseQuest,
                cadence: baseQuest.cadence,
                progress: Number(savedQuest.progress ?? baseQuest.progress),
                claimed: Boolean(savedQuest.claimed ?? baseQuest.claimed),
              }
            : baseQuest;
        });
        setQuests(hydratedQuests);
        window.localStorage.setItem("oraculo:quests:v1", JSON.stringify(hydratedQuests));
      } catch {
        setQuests(initialQuests);
        window.localStorage.setItem("oraculo:quests:v1", JSON.stringify(initialQuests));
      }
    } else {
      window.localStorage.setItem("oraculo:quests:v1", JSON.stringify(initialQuests));
    }
  }, []);

  useEffect(() => {
    return () => {
      if (rouletteAnimationRef.current !== null) {
        window.cancelAnimationFrame(rouletteAnimationRef.current);
      }
      if (rouletteAudioContextRef.current) {
        void rouletteAudioContextRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    const loadExtraSpins = () => {
      setRouletteExtraSpins(getAvailableRouletteTicketCount());
    };

    loadExtraSpins();
    window.addEventListener("oraculo_roulette_rewards_update", loadExtraSpins);
    window.addEventListener("oraculo_roulette_tickets_update", loadExtraSpins);
    window.addEventListener("storage", loadExtraSpins);
    return () => {
      window.removeEventListener("oraculo_roulette_rewards_update", loadExtraSpins);
      window.removeEventListener("oraculo_roulette_tickets_update", loadExtraSpins);
      window.removeEventListener("storage", loadExtraSpins);
    };
  }, []);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(ROULETTE_PENDING_REWARD_STORAGE_KEY);
      const pending = stored ? (JSON.parse(stored) as PendingRouletteReward) : null;
      const prize = pending ? roulettePrizes.find((item) => item.id === pending.prizeId) || null : null;

      if (!pending || !prize || prize.type === "nothing") {
        window.localStorage.removeItem(ROULETTE_PENDING_REWARD_STORAGE_KEY);
        return;
      }

      setRoulettePendingReward(pending);
      setRouletteResult(prize);
      setRoulettePreview(prize);
      setRouletteClaimed(false);
      setRouletteClaimMessage("Tenes una recompensa pendiente para reclamar.");
      if (pending.dinoReward) {
        setRouletteClaimReveal({
          name: pending.dinoReward.species,
          detail: `Ganaste ${pending.dinoReward.species} random al 75% prime.`,
          icon: pending.dinoReward.image,
          color: prize.color,
        });
      } else if (pending.skinReward) {
        setRouletteClaimReveal({
          name: `${pending.skinReward.rarity} ${pending.skinReward.skinName}`,
          detail: `Ganaste skin ${pending.skinReward.rarity.toLowerCase()} ${pending.skinReward.skinName}. Mostrada como ${pending.skinReward.species}. ${skinUsesByRarity(pending.skinReward.rarity)} usos.`,
          icon: pending.skinReward.image,
          color: prize.color,
        });
      }
    } catch {
      window.localStorage.removeItem(ROULETTE_PENDING_REWARD_STORAGE_KEY);
    }
  }, []);

  function stopRoulettePreview() {
    if (rouletteAnimationRef.current !== null) {
      window.cancelAnimationFrame(rouletteAnimationRef.current);
      rouletteAnimationRef.current = null;
    }
  }

  function addCoins(amount: number) {
    const currentCoins = Number(window.localStorage.getItem("refucoins") || "1000");
    window.localStorage.setItem("refucoins", String(currentCoins + amount));
    window.dispatchEvent(new Event("refucoins_update"));
  }

  function savePendingRouletteReward(pending: PendingRouletteReward | null) {
    setRoulettePendingReward(pending);
    if (pending) {
      window.localStorage.setItem(ROULETTE_PENDING_REWARD_STORAGE_KEY, JSON.stringify(pending));
      return;
    }

    window.localStorage.removeItem(ROULETTE_PENDING_REWARD_STORAGE_KEY);
  }

  function addPermanentGarageSlot() {
    const now = Date.now();
    const stored = window.localStorage.getItem(GARAGE_SLOTS_STORAGE_KEY);
    const slots = stored ? JSON.parse(stored) : [];
    const slot = {
      id: `${now}-roulette-garage-slot`,
      source: "roulette",
      amount: 1,
      createdAt: new Date(now).toISOString(),
    };

    window.localStorage.setItem(GARAGE_SLOTS_STORAGE_KEY, JSON.stringify([slot, ...slots]));
    window.dispatchEvent(new Event(GARAGE_SLOTS_UPDATE_EVENT));
  }

  function getRouletteAudioContext() {
    const AudioContextCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;

    if (!rouletteAudioContextRef.current || rouletteAudioContextRef.current.state === "closed") {
      rouletteAudioContextRef.current = new AudioContextCtor();
    }

    if (rouletteAudioContextRef.current.state === "suspended") {
      void rouletteAudioContextRef.current.resume();
    }

    return rouletteAudioContextRef.current;
  }

  function playRouletteTick(progress: number) {
    const audioContext = getRouletteAudioContext();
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

  function playRouletteStopSound() {
    const audioContext = getRouletteAudioContext();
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

  function claimQuest(questId: string) {
    let message: string | null = null;
    const updated = quests.map((quest) => {
      const completed = quest.progress >= quest.target;
      if (quest.id === questId && completed && !quest.claimed) {
        addCoins(quest.reward);
        message = `Reclamaste ${quest.reward} RefuCoins por ${quest.title}.`;
        return { ...quest, claimed: true };
      }
      return quest;
    });

    setQuests(updated);
    setMissionMessage(message || "Esa mision todavia no esta lista para reclamar.");
    window.localStorage.setItem("oraculo:quests:v1", JSON.stringify(updated));
  }

  function getStoredRouletteRewards() {
    try {
      const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
      return stored ? (JSON.parse(stored) as StoredRouletteReward[]) : [];
    } catch {
      return [];
    }
  }

  function isAvailableRouletteTicket(reward: StoredRouletteReward) {
    return (reward.type === "ticket" || reward.bucket === "roulette") && !reward.appliedAt && !reward.usedAt;
  }

  function getAvailableRouletteTicketCount() {
    return getStoredRouletteRewards().filter(isAvailableRouletteTicket).length;
  }

  function saveSharedRouletteTicket(sourcePrize: Prize) {
    const rewards = getStoredRouletteRewards();
    const reward: StoredRouletteReward = {
      id: `${Date.now()}-${sourcePrize.id}`,
      prizeId: sourcePrize.id,
      name: "Tirada en la Ruleta",
      detail: "Tirada compartida entre inicio y garaje.",
      type: "ticket",
      bucket: "roulette",
      icon: SHARED_ROULETTE_TICKET_IMAGE,
      image: SHARED_ROULETTE_TICKET_IMAGE,
      claimedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify([reward, ...rewards]));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));
    setRouletteExtraSpins(getAvailableRouletteTicketCount());
  }

  function consumeSharedRouletteTicket() {
    const rewards = getStoredRouletteRewards();
    const ticket = rewards.find(isAvailableRouletteTicket);
    if (!ticket) return false;

    const updated = rewards.filter((reward) => reward.id !== ticket.id);
    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));
    setRouletteExtraSpins(updated.filter(isAvailableRouletteTicket).length);
    return true;
  }

  function spinRoulette() {
    if (spinning) return;
    if (rouletteResult && !rouletteClaimed && rouletteResult.type !== "nothing") {
      setRouletteClaimMessage("Primero reclama la recompensa pendiente antes de usar otra tirada.");
      return;
    }
    if (rouletteExtraSpins <= 0) {
      setRouletteClaimMessage("Compra una tirada en la tienda para poder usar la ruleta.");
      return;
    }

    if (!consumeSharedRouletteTicket()) {
      setRouletteClaimMessage("Compra una tirada en la tienda para poder usar la ruleta.");
      return;
    }

    setSpinning(true);
    setRouletteResult(null);
    setRouletteClaimed(false);
    setRouletteClaimMessage(null);
    setRouletteClaimReveal(null);
    savePendingRouletteReward(null);
    const prizeIndex = getWeightedPrizeIndex(roulettePrizes);
    const selectedPrize = roulettePrizes[prizeIndex];
    const duration = 8600;
    const startRotation = rouletteRotation;
    const currentAngle = ((startRotation % 360) + 360) % 360;
    const targetAngle = getRouletteTargetRotation(prizeIndex, roulettePrizes);
    const delta = (targetAngle - currentAngle + 360) % 360;
    const finalRotation = startRotation + 9000 + delta;
    const startTime = window.performance.now();

    stopRoulettePreview();
    void getRouletteAudioContext();
    rouletteLastTickIndexRef.current = getPrizeIndexFromWheelRotation(startRotation, roulettePrizes);
    setRoulettePreview(roulettePrizes[getPrizeIndexFromWheelRotation(startRotation, roulettePrizes)]);

    const animateSpin = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const nextRotation = startRotation + (finalRotation - startRotation) * easeOutQuint(progress);
      const activePrizeIndex = getPrizeIndexFromWheelRotation(nextRotation, roulettePrizes);
      const activePrize = roulettePrizes[activePrizeIndex];

      if (activePrizeIndex !== rouletteLastTickIndexRef.current) {
        rouletteLastTickIndexRef.current = activePrizeIndex;
        playRouletteTick(progress);
      }

      setRouletteRotation(nextRotation);
      setRoulettePreview(activePrize);

      if (progress < 1) {
        rouletteAnimationRef.current = window.requestAnimationFrame(animateSpin);
        return;
      }

      rouletteAnimationRef.current = null;
      setRouletteRotation(finalRotation);
      setSpinning(false);
      setRoulettePreview(selectedPrize);
      setRouletteResult(selectedPrize);
      playRouletteStopSound();
      if (selectedPrize.type !== "nothing") {
        const pending: PendingRouletteReward = {
          prizeId: selectedPrize.id,
          dinoReward: selectedPrize.type === "dino" ? getRandomRouletteDino() : undefined,
          skinReward: selectedPrize.type === "skin" ? getRandomRouletteSkin(selectedPrize) : undefined,
          createdAt: new Date().toISOString(),
        };
        savePendingRouletteReward(pending);
        if (pending.dinoReward) {
          setRouletteClaimReveal({
            name: pending.dinoReward.species,
            detail: `Ganaste ${pending.dinoReward.species} random al 75% prime.`,
            icon: pending.dinoReward.image,
            color: selectedPrize.color,
          });
        } else if (pending.skinReward) {
          setRouletteClaimReveal({
            name: `${pending.skinReward.rarity} ${pending.skinReward.skinName}`,
            detail: `Ganaste skin ${pending.skinReward.rarity.toLowerCase()} ${pending.skinReward.skinName}. Mostrada como ${pending.skinReward.species}. ${skinUsesByRarity(pending.skinReward.rarity)} usos.`,
            icon: pending.skinReward.image,
            color: selectedPrize.color,
          });
        }
      }
      if (selectedPrize.type === "coins") addCoins(selectedPrize.value);
    };

    rouletteAnimationRef.current = window.requestAnimationFrame(animateSpin);
  }

  function continueRouletteAfterEmptyResult() {
    if (spinning) return;
    setRouletteResult(null);
    setRouletteClaimed(false);
    setRouletteClaimMessage(null);
    setRouletteClaimReveal(null);
    savePendingRouletteReward(null);
  }

  function claimRoulettePrize() {
    if (!rouletteResult || rouletteClaimed) return;
    const pendingReward = roulettePendingReward;

    if (rouletteResult.type === "ticket") {
      saveSharedRouletteTicket(rouletteResult);
      setRouletteClaimed(true);
      setRouletteClaimMessage("Guardaste 1 tiro extra compartido entre inicio y garaje.");
      savePendingRouletteReward(null);
      return;
    }

    if (rouletteResult.id.startsWith("garage-slot")) {
      addPermanentGarageSlot();
      setRouletteClaimed(true);
      setRouletteClaimMessage("Reclamaste +1 slot permanente para tu garaje.");
      savePendingRouletteReward(null);
      return;
    }

    const bucket = getRouletteRewardBucket(rouletteResult);
    if (!bucket) {
      setRouletteClaimMessage("Esta casilla no tiene premio para reclamar.");
      setRouletteClaimed(true);
      savePendingRouletteReward(null);
      return;
    }

    try {
      const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
      const rewards = stored ? (JSON.parse(stored) as StoredRouletteReward[]) : [];
      const dinoReward = rouletteResult.type === "dino" ? pendingReward?.dinoReward || getRandomRouletteDino() : null;
      const skinReward = rouletteResult.type === "skin" ? pendingReward?.skinReward || getRandomRouletteSkin(rouletteResult) : null;
      const rewardDetail = dinoReward
        ? `Ganaste ${dinoReward.species} random al 75% prime.`
        : skinReward
          ? `Ganaste skin ${skinReward.rarity.toLowerCase()} ${skinReward.skinName}. Mostrada como ${skinReward.species}. ${skinUsesByRarity(skinReward.rarity)} usos.`
          : rouletteResult.detail;
      const reward: StoredRouletteReward = {
        id: `${Date.now()}-${rouletteResult.id}`,
        prizeId: rouletteResult.id,
        name: skinReward ? `${skinReward.rarity} ${skinReward.skinName}` : rouletteResult.name,
        detail: rewardDetail,
        type: rouletteResult.type,
        bucket,
        icon: dinoReward?.image || skinReward?.image || rouletteResult.icon,
        species: dinoReward?.species || skinReward?.species,
        skinName: skinReward?.skinName,
        rarity: skinReward?.rarity,
        image: dinoReward?.image || skinReward?.image,
        claimedAt: new Date().toISOString(),
      };
      const rewardCopies = skinReward
        ? Array.from({ length: skinUsesByRarity(skinReward.rarity) }, (_, index) => ({
            ...reward,
            id: `${Date.now()}-${rouletteResult.id}-use-${index + 1}`,
          }))
        : [reward];

      window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify([...rewardCopies, ...rewards]));
      window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
      setRouletteClaimed(true);
      savePendingRouletteReward(null);
      if (dinoReward) {
        setRouletteClaimReveal({
          name: dinoReward.species,
          detail: rewardDetail,
          icon: dinoReward.image,
          color: rouletteResult.color,
        });
      } else if (skinReward) {
        setRouletteClaimReveal({
          name: `${skinReward.rarity} ${skinReward.skinName}`,
          detail: rewardDetail,
          icon: skinReward.image,
          color: rouletteResult.color,
        });
      }
      setRouletteClaimMessage(
        dinoReward
          ? `Reclamaste ${dinoReward.species}. Ya esta en tu garaje.`
          : skinReward
            ? `Reclamaste ${skinReward.skinName}. Ya esta en tu garaje.`
            : `Reclamaste ${rouletteResult.name}. Ya esta en tu garaje.`,
      );
    } catch {
      setRouletteClaimMessage("No se pudo guardar el premio en el garaje.");
    }
  }

  const visiblePopupQuests = quests.filter((quest) => missionFilter === "Todas" || quest.cadence === missionFilter);
  const rouletteFocusPrize = rouletteResult || roulettePreview;
  const rouletteLegendItems = getRouletteLegendItems(roulettePrizes);

  return (
    <main className="home-v5">
      <section className="home-v5-hero">
        <div
          className="home-v5-bg"
          style={{ "--home-hero-bg": `url("${homeImages.hero}")` } as CSSProperties}
          aria-hidden="true"
        />

        <div className="home-v5-copy">
          <span className="home-v5-kicker">Servidor survival / The Isle Evrima</span>
          <h1>Refugio Primitivo</h1>
          <p>
            Una comunidad survival donde cada jugador entra al mapa vivo, guarda sus criaturas, compite en arenas y deja
            historia en el ranking.
          </p>
        </div>
      </section>

      <section className="home-v5-access" aria-label="Accesos principales">
        {quickAccess.map((item) => (
          <Link className={`home-v5-access-card ${item.href === "/tienda" ? "home-v5-access-featured" : ""}`} href={item.href} key={item.href}>
            <img src={item.image} alt="" aria-hidden="true" />
            <div>
              <span>{item.label}</span>
              <strong>{item.title}</strong>
              <p>{item.text}</p>
            </div>
          </Link>
        ))}
      </section>

      <section className="home-v5-popups" aria-label="Actividades rapidas">
        <button
          type="button"
          className="home-v5-popup-card"
          style={{ "--home-popup-bg": `url("${homeImages.missions}")` } as CSSProperties}
          onClick={() => setActivePopup("missions")}
        >
          <HomeIconGlyph kind="missions" className="home-v5-popup-icon" />
          <span>Contratos diarios</span>
          <strong>Misiones</strong>
          <p>Objetivos rapidos para ganar RefuCoins, progreso y presencia en el servidor.</p>
        </button>
        <button
          type="button"
          className="home-v5-popup-card"
          style={{ "--home-popup-bg": `url("${homeImages.roulette}")` } as CSSProperties}
          onClick={() => setActivePopup("roulette")}
        >
          <HomeIconGlyph kind="roulette" className="home-v5-popup-icon" />
          <span>Suerte del refugio</span>
          <strong>Ruleta</strong>
        </button>
      </section>

      <section className="home-v5-duel">
        <div className="home-v5-duel-art" aria-hidden="true">
          <img src={homeImages.duel} alt="" />
        </div>
        <div className="home-v5-duel-copy">
          <span className="home-v5-kicker">Juegos del refugio</span>
          <h2>Games</h2>
          <p>
            Seccion en mantenimiento. Los juegos se van a mostrar cuando esten listos para usarse dentro del refugio.
          </p>
          <div className="home-v5-rule-grid">
            <div>
              <strong>Estado</strong>
              <span>En desarrollo interno.</span>
            </div>
            <div>
              <strong>Acceso</strong>
              <span>No disponible por ahora.</span>
            </div>
            <div>
              <strong>Aviso</strong>
              <span>Se habilitara cuando este listo.</span>
            </div>
          </div>
        </div>
      </section>

      <section className="home-v5-section">
        <div className="home-v5-section-head">
          <span className="home-v5-kicker">Accesos del servidor</span>
          <h2>Explora</h2>
        </div>
        <div className="home-v5-news">
          {serverAccess.map((item) => (
            <Link className="home-v5-news-card" href={item.href} key={item.title}>
              <img src={item.image} alt="" aria-hidden="true" />
              <div>
                <span>{item.tag}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-v5-discord" aria-label="Discord del refugio">
        <div>
          <span className="home-v5-kicker">Comunidad oficial</span>
          <h2>Entra al Discord</h2>
          <p>
            Unite al servidor para avisos, soporte, rangos, eventos y coordinacion con administracion.
            Tambien podes vincular tu cuenta para roles y beneficios.
          </p>
          <div className="home-v5-discord-actions">
            <a href={DISCORD_INVITE_URL} target="_blank" rel="noreferrer">
              Entrar al Discord
            </a>
            <Link href="/discord">Vincular cuenta</Link>
          </div>
        </div>
        <div className="home-v5-discord-mark" aria-hidden="true">
          <strong>Discord</strong>
          <span>Refugio Primitivo</span>
        </div>
      </section>

      <section className="home-v5-section home-v5-patron" aria-label="Patron del refugio">
        <div className="home-v5-section-head">
          <div>
            <span className="home-v5-kicker">Patreon Refugio</span>
            <h2>Rangos Patreon</h2>
          </div>
          <p className="home-v5-patron-intro">
            Apoya el servidor y recibe beneficios mensuales para jugar con mas comodidad dentro del refugio.
          </p>
        </div>
        <div className="home-v5-patron-grid">
          {patronPlans.map((plan) => (
            <article
              className={`home-v5-patron-card ${plan.title === "Prime" ? "home-v5-patron-featured" : ""}`}
              key={plan.title}
              style={{ "--patron-bg": `url("${plan.image}")` } as CSSProperties}
            >
              <span>{plan.badge}</span>
              <h3>{plan.title}</h3>
              <strong>{plan.price}</strong>
              <ul>
                {plan.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
              <PatreonDiscordGate className="home-v5-patron-action" tier={plan.title}>
                Elegir rango
              </PatreonDiscordGate>
            </article>
          ))}
        </div>
      </section>

      <footer className="home-v5-footer">
        <div>
          <strong>Refugio Primitivo</strong>
          <span>Comunidad survival, economia, arenas y progreso de jugadores.</span>
        </div>
        <nav aria-label="Enlaces del pie">
          <Link href="/mapa">Mapa vivo</Link>
          <Link href="/garaje">Garaje</Link>
          <Link href="/tienda">Tienda</Link>
          <Link href="/ranking">Ranking</Link>
          <Link href="/soporte">Soporte</Link>
        </nav>
      </footer>

      {activePopup ? (
        <div className="home-v5-modal" role="dialog" aria-modal="true" aria-label={activePopup === "missions" ? "Misiones" : "Ruleta"}>
          <button className="home-v5-modal-backdrop" type="button" aria-label="Cerrar" onClick={() => setActivePopup(null)} />
          <section className={`home-v5-modal-panel ${activePopup === "roulette" ? "home-v5-roulette-modal-panel" : ""}`}>
            <button className="home-v5-modal-close" type="button" onClick={() => setActivePopup(null)}>
              Cerrar
            </button>
            {activePopup === "missions" ? (
              <>
                <span className="home-v5-kicker">Contratos del refugio</span>
                <h2>Misiones activas</h2>
                {missionMessage ? <p className="home-v5-modal-message">{missionMessage}</p> : null}
                <div className="home-v5-mission-filters" aria-label="Filtrar misiones">
                  {missionFilters.map((filter) => (
                    <button
                      key={filter.id}
                      type="button"
                      className={missionFilter === filter.id ? "is-active" : ""}
                      onClick={() => setMissionFilter(filter.id)}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                <div className="home-v5-mission-list">
                  {visiblePopupQuests.map((quest) => {
                    const completed = quest.progress >= quest.target;
                    const percent = Math.min(100, Math.round((quest.progress / quest.target) * 100));
                    return (
                      <article className="home-v5-mission-row" key={quest.id}>
                        <div>
                          <strong>
                            <span>{quest.cadence}</span>
                            {quest.title}
                          </strong>
                          <span>{quest.desc}</span>
                        </div>
                        <div className="home-v5-mission-progress" aria-label={`Progreso ${percent}%`}>
                          <span style={{ width: `${percent}%` }} />
                        </div>
                        <div className="home-v5-mission-meta">
                          <em>
                            {quest.progress}/{quest.target} / +{quest.reward} RC
                          </em>
                          <button type="button" disabled={!completed || quest.claimed} onClick={() => claimQuest(quest.id)}>
                            {quest.claimed ? "Reclamada" : completed ? "Reclamar" : "En progreso"}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </>
            ) : (
              <>
                <span className="home-v5-kicker">Suerte del refugio</span>
                <h2>Ruleta</h2>
                {rouletteResult && !rouletteClaimed && rouletteResult.type !== "nothing" ? <RouletteConfetti /> : null}
                {rouletteResult && !rouletteClaimed ? (
                  <div className={`home-v5-roulette-win home-v5-roulette-prize-popup ${rouletteResult.type === "nothing" ? "is-empty" : ""}`}>
                    <span>{rouletteResult.type === "nothing" ? "Resultado" : "Has ganado esto"}</span>
                    <div
                      className={`home-v5-roulette-win-icon is-${rouletteResult.tone}`}
                      style={{ "--focus-color": rouletteClaimReveal?.color || rouletteResult.color } as CSSProperties}
                    >
                      <img src={rouletteClaimReveal?.icon || rouletteResult.icon} alt="" />
                    </div>
                    <strong>{rouletteClaimReveal?.name || rouletteResult.name}</strong>
                    <p>{rouletteClaimReveal?.detail || rouletteResult.detail}</p>
                    {rouletteResult.type !== "nothing" ? (
                      <button
                        className="home-v5-modal-action home-v5-modal-action-claim"
                        type="button"
                        disabled={rouletteClaimed}
                        onClick={claimRoulettePrize}
                      >
                        {rouletteClaimed ? "Reclamado" : "Reclamar"}
                      </button>
                    ) : (
                      <button
                        className="home-v5-modal-action home-v5-modal-action-claim"
                        type="button"
                        onClick={continueRouletteAfterEmptyResult}
                      >
                        Seguir participando
                      </button>
                    )}
                    {rouletteClaimMessage ? <p>{rouletteClaimMessage}</p> : null}
                  </div>
                ) : null}
                <div className="home-v5-roulette-layout">
                  <RouletteRelic
                    prizes={roulettePrizes}
                    rotation={rouletteRotation}
                    focusPrize={rouletteFocusPrize}
                    spinning={spinning}
                  />
                  <div className="home-v5-roulette-panel">
                    <div className="home-v5-roulette-legend" aria-label="Colores de la ruleta">
                      {rouletteLegendItems.map((item) => (
                        <span key={item.name}>
                          <i style={{ "--legend-color": item.color } as CSSProperties} aria-hidden="true" />
                          <strong>{item.name}</strong>
                          <em>{item.chance}</em>
                        </span>
                      ))}
                    </div>
                    <div className="home-v5-roulette-ticket-bank">
                      <span>Tiros extra</span>
                      <strong>{rouletteExtraSpins}</strong>
                    </div>
                    <button className="home-v5-modal-action" type="button" disabled={spinning || rouletteExtraSpins <= 0} onClick={spinRoulette}>
                      {spinning ? "Girando..." : rouletteExtraSpins > 0 ? "Usar tirada" : "Compra una tirada"}
                    </button>
                    {rouletteExtraSpins <= 0 && !rouletteResult ? (
                      <p className="home-v5-roulette-lock">No tienes tiros disponibles. Compra una tirada en la tienda.</p>
                    ) : null}
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      ) : null}

    </main>
  );
}
