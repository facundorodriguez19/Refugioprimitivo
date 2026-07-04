import fs from "node:fs";
import path from "node:path";

export type StoredDuelSkin = {
  body: string;
  belly: string;
  accent: string;
  pattern: string;
  accessory: string;
};

export type StoredOpenDuel = {
  id: string;
  ownerId: string;
  ownerName: string;
  dinoId: string;
  dinoName: string;
  skin: StoredDuelSkin;
  stake: number;
  createdAt: number;
};

export type StoredDuelHistory = StoredOpenDuel & {
  acceptorId: string;
  acceptorName: string;
  acceptorDinoId: string;
  acceptedAt: number;
};

type DuelDatabase = {
  schemaVersion: number;
  generatedAt: string;
  openDuels: StoredOpenDuel[];
  history: StoredDuelHistory[];
};

const DEFAULT_SKIN: StoredDuelSkin = {
  body: "#5f6f35",
  belly: "#b9a56b",
  accent: "#2f3921",
  pattern: "stripes",
  accessory: "none",
};

const SEED_DUELS: StoredOpenDuel[] = [
  {
    id: "community-steam-8721",
    ownerId: "steam-8721",
    ownerName: "Steam 8721",
    dinoId: "carno",
    dinoName: "Carno",
    skin: { body: "#7f3930", belly: "#c99a67", accent: "#f0d06b", pattern: "stripes", accessory: "none" },
    stake: 80,
    createdAt: Date.now() - 7 * 60000,
  },
  {
    id: "community-steam-4410",
    ownerId: "steam-4410",
    ownerName: "Steam 4410",
    dinoId: "pachy",
    dinoName: "Pachy",
    skin: { body: "#6a6c7d", belly: "#c7c1a5", accent: "#f0d06b", pattern: "spots", accessory: "none" },
    stake: 120,
    createdAt: Date.now() - 12 * 60000,
  },
  {
    id: "community-steam-1934",
    ownerId: "steam-1934",
    ownerName: "Steam 1934",
    dinoId: "triceratops",
    dinoName: "Triceratops",
    skin: { body: "#7a5d38", belly: "#d2b77a", accent: "#3f2d1e", pattern: "spots", accessory: "none" },
    stake: 180,
    createdAt: Date.now() - 18 * 60000,
  },
];

function duelsPath() {
  return path.join(process.cwd(), "data", "oraculo-duels", "duels.json");
}

function ensureDir() {
  fs.mkdirSync(path.dirname(duelsPath()), { recursive: true });
}

function cleanText(value: unknown, fallback: string) {
  const text = String(value || "").trim();
  return text ? text.slice(0, 64) : fallback;
}

function cleanId(value: unknown, fallback: string) {
  const text = String(value || "").trim().replace(/[^a-zA-Z0-9:_-]/g, "");
  return text ? text.slice(0, 80) : fallback;
}

function cleanStake(value: unknown) {
  const stake = Math.floor(Number(value || 0));
  return Number.isFinite(stake) ? Math.max(10, Math.min(50000, stake)) : 10;
}

function cleanSkin(value: unknown): StoredDuelSkin {
  const src = typeof value === "object" && value ? (value as Partial<StoredDuelSkin>) : {};
  return {
    body: cleanText(src.body, DEFAULT_SKIN.body),
    belly: cleanText(src.belly, DEFAULT_SKIN.belly),
    accent: cleanText(src.accent, DEFAULT_SKIN.accent),
    pattern: cleanText(src.pattern, DEFAULT_SKIN.pattern),
    accessory: cleanText(src.accessory, DEFAULT_SKIN.accessory),
  };
}

function normalizeOpenDuel(value: unknown): StoredOpenDuel | null {
  const src = typeof value === "object" && value ? (value as Partial<StoredOpenDuel>) : {};
  const dinoId = cleanId(src.dinoId, "");
  if (!dinoId) return null;

  return {
    id: cleanId(src.id, `duel-${Date.now()}-${Math.floor(Math.random() * 10000)}`),
    ownerId: cleanId(src.ownerId, "anonymous"),
    ownerName: cleanText(src.ownerName, "Jugador"),
    dinoId,
    dinoName: cleanText(src.dinoName, dinoId),
    skin: cleanSkin(src.skin),
    stake: cleanStake(src.stake),
    createdAt: Number(src.createdAt || Date.now()),
  };
}

function emptyDatabase(): DuelDatabase {
  return {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    openDuels: SEED_DUELS,
    history: [],
  };
}

export function readDuelDatabase(): DuelDatabase {
  try {
    const file = duelsPath();
    if (!fs.existsSync(file)) return emptyDatabase();
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<DuelDatabase>;
    return {
      schemaVersion: 1,
      generatedAt: parsed.generatedAt || new Date().toISOString(),
      openDuels: Array.isArray(parsed.openDuels) ? parsed.openDuels.map(normalizeOpenDuel).filter(Boolean) as StoredOpenDuel[] : [],
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 80) as StoredDuelHistory[] : [],
    };
  } catch {
    return emptyDatabase();
  }
}

export function writeDuelDatabase(database: DuelDatabase) {
  ensureDir();
  const next: DuelDatabase = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    openDuels: database.openDuels.slice(0, 80),
    history: database.history.slice(0, 120),
  };
  fs.writeFileSync(duelsPath(), `${JSON.stringify(next, null, 2)}\n`, "utf8");
  return next;
}

export function listOpenDuels() {
  return readDuelDatabase().openDuels.sort((a, b) => b.createdAt - a.createdAt);
}

export function createOpenDuel(input: unknown) {
  const duel = normalizeOpenDuel(input);
  if (!duel) throw new Error("Dino invalido para publicar batalla.");

  const database = readDuelDatabase();
  const next = writeDuelDatabase({
    ...database,
    openDuels: [duel, ...database.openDuels.filter((item) => item.id !== duel.id)],
  });
  return { duel, openDuels: next.openDuels };
}

export function cancelOpenDuel(id: string, ownerId: string) {
  const database = readDuelDatabase();
  const duel = database.openDuels.find((item) => item.id === id);
  if (!duel) throw new Error("La batalla ya no esta publicada.");
  if (duel.ownerId !== ownerId) throw new Error("Solo quien publico la batalla puede cancelarla.");

  const next = writeDuelDatabase({
    ...database,
    openDuels: database.openDuels.filter((item) => item.id !== id),
  });
  return { duel, openDuels: next.openDuels };
}

export function acceptOpenDuel(id: string, acceptorId: string, acceptorName: string, acceptorDinoId: string) {
  const database = readDuelDatabase();
  const duel = database.openDuels.find((item) => item.id === id);
  if (!duel) throw new Error("La batalla ya no esta disponible.");
  if (duel.ownerId === acceptorId) throw new Error("No puedes aceptar tu propia batalla.");

  const historyItem: StoredDuelHistory = {
    ...duel,
    acceptorId: cleanId(acceptorId, "anonymous"),
    acceptorName: cleanText(acceptorName, "Jugador"),
    acceptorDinoId: cleanId(acceptorDinoId, "trex"),
    acceptedAt: Date.now(),
  };
  const next = writeDuelDatabase({
    ...database,
    openDuels: database.openDuels.filter((item) => item.id !== id),
    history: [historyItem, ...database.history],
  });
  return { duel, openDuels: next.openDuels, history: next.history };
}
