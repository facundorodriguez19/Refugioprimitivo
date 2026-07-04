"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent, WheelEvent } from "react";
import type { OraculoPlayer, OraculoSnapshot } from "@/lib/oraculo-data";
import styles from "./mapa.module.css";

type Props = {
  initialSnapshot: OraculoSnapshot;
};

type MapPan = {
  x: number;
  y: number;
};

type MapDrag = {
  startX: number;
  startY: number;
  originX: number;
  originY: number;
};

type MapPoint = {
  x: number;
  y: number;
};

type FriendLink = {
  steamId: string;
  status: "pending_out" | "pending_in" | "accepted";
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
const MIN_ZONE_SCALE = 0.35;
const MAX_ZONE_SCALE = 2.4;
const GATEWAY_COORDS = {
  minX: -607,
  maxX: 509,
  minY: -505,
  maxY: 607,
};
const FRIEND_STORAGE_KEY = "oraculo:mapa:friends:v31";
const CUSTOM_LAYERS_STORAGE_KEY = "oraculo:mapa:custom-layers:v2";
const PRESET_LAYERS_STORAGE_KEY = "oraculo:mapa:preset-layers:v1";

type MapLayerKey = "migrations" | "patrols" | "sanctuaries";
type ZoneShapeKey = "round" | "square" | "wide" | "free";

type MigrationZone =
  | {
      kind: "ellipse";
      name: string;
      cx: number;
      cy: number;
      rx: number;
      ry: number;
      rotation?: number;
    }
  | {
      kind: "rect";
      name: string;
      x: number;
      y: number;
      width: number;
      height: number;
      rotation?: number;
    }
  | {
      kind: "polygon";
      name: string;
      points: string;
    };

type PatrolZone =
  | {
      kind: "circle";
      name: string;
      cx: number;
      cy: number;
      r: number;
    }
  | {
      kind: "rect";
      name: string;
      x: number;
      y: number;
      width: number;
      height: number;
      rotation?: number;
    }
  | {
      kind: "polygon";
      name: string;
      points: string;
    };

type SanctuaryZone = {
  name: string;
  left: number;
  top: number;
  size?: number;
};

type CustomLayers = {
  migrations: MigrationZone[];
  patrols: PatrolZone[];
  sanctuaries: SanctuaryZone[];
};

type FreeformDraft = {
  layer: "migrations" | "patrols";
  points: MapPoint[];
};

type SelectedCustomZone = {
  layer: MapLayerKey;
  name: string;
};

type ZoneDrag = {
  layer: MapLayerKey;
  index: number;
  startPoint: MapPoint;
  origin: MigrationZone | PatrolZone | SanctuaryZone;
};

type MapObjectBox = {
  left: number;
  top: number;
  width: number;
  height: number;
  rotation?: number;
};

const MAP_LAYERS: Array<{ key: MapLayerKey; label: string }> = [
  { key: "migrations", label: "Migraciones" },
  { key: "patrols", label: "Patrullas" },
  { key: "sanctuaries", label: "Santuarios" },
];

const ZONE_SHAPES: Array<{ key: ZoneShapeKey; label: string }> = [
  { key: "round", label: "Redonda" },
  { key: "square", label: "Cuadrada" },
  { key: "wide", label: "Alargada" },
  { key: "free", label: "Irregular" },
];

const EMPTY_CUSTOM_LAYERS: CustomLayers = {
  migrations: [],
  patrols: [],
  sanctuaries: [],
};

const PRESET_MIGRATION_ZONES: MigrationZone[] = [
  { kind: "ellipse", name: "West Rail", cx: 20.2, cy: 56.7, rx: 7.4, ry: 6.3 },
  { kind: "ellipse", name: "The Pit", cx: 12.6, cy: 72.6, rx: 4.4, ry: 9.4, rotation: -29 },
  { kind: "ellipse", name: "Highland", cx: 36.5, cy: 44.2, rx: 8.4, ry: 3.4, rotation: -31 },
  { kind: "ellipse", name: "Northern Jungle", cx: 61.9, cy: 25.1, rx: 6.4, ry: 7.5 },
  { kind: "ellipse", name: "North Plains", cx: 78.8, cy: 22.9, rx: 8.4, ry: 8.5 },
  { kind: "rect", name: "North East Ridge", x: 80.2, y: 5.2, width: 13.5, height: 16.6 },
  {
    kind: "polygon",
    name: "Delta",
    points: "56.7,51.3 64.1,48.6 72.5,48.9 72.1,58.8 68.1,67.5 61.3,63.6 56.4,57.2",
  },
  { kind: "ellipse", name: "Eastern Jungle", cx: 87.6, cy: 50.5, rx: 6.2, ry: 5.2 },
  { kind: "rect", name: "Swamps", x: 43.7, y: 72.4, width: 21.4, height: 10.8, rotation: -1 },
];

const PRESET_PATROL_ZONES: PatrolZone[] = [
  { kind: "rect", name: "West Coast", x: 6.9, y: 51.4, width: 3.8, height: 7.2 },
  { kind: "circle", name: "West Rail Coast", cx: 19.7, cy: 56.1, r: 2.2 },
  { kind: "circle", name: "West Rail South", cx: 23.7, cy: 58.1, r: 1.6 },
  { kind: "circle", name: "Highland West", cx: 34.7, cy: 52.4, r: 1.3 },
  { kind: "circle", name: "Highland Lake", cx: 41.2, cy: 43.0, r: 1.5 },
  { kind: "rect", name: "Highland Rock", x: 41.0, y: 38.2, width: 2.8, height: 3.3, rotation: -36 },
  { kind: "rect", name: "Central Jungle Ridge", x: 50.8, y: 45.1, width: 2.4, height: 5.4 },
  { kind: "rect", name: "Water Access", x: 56.4, y: 25.9, width: 4.3, height: 4.2 },
  { kind: "rect", name: "North Forest", x: 68.2, y: 17.3, width: 4.6, height: 3.8 },
  { kind: "circle", name: "North Plains West", cx: 73.9, cy: 13.4, r: 1.6 },
  { kind: "circle", name: "North Plains", cx: 80.1, cy: 25.0, r: 1.4 },
  { kind: "circle", name: "North East Forest", cx: 87.2, cy: 24.7, r: 1.4 },
  { kind: "rect", name: "North East Beach", x: 86.8, y: 7.2, width: 3.1, height: 8.8, rotation: 16 },
  { kind: "circle", name: "North East Point", cx: 89.6, cy: 10.1, r: 2.2 },
  { kind: "rect", name: "Central Crossing", x: 69.8, y: 39.0, width: 4.4, height: 3.4 },
  { kind: "rect", name: "River Patrol", x: 64.4, y: 49.2, width: 3.1, height: 5.3, rotation: -14 },
  { kind: "rect", name: "Delta North", x: 60.1, y: 55.0, width: 2.6, height: 5.6, rotation: -9 },
  { kind: "rect", name: "Delta South", x: 57.8, y: 60.3, width: 2.8, height: 5.6, rotation: -7 },
  { kind: "rect", name: "East Coast Shore", x: 83.1, y: 58.5, width: 8.8, height: 2.6, rotation: 13 },
  { kind: "circle", name: "East Jungle", cx: 95.3, cy: 41.8, r: 1.7 },
  { kind: "circle", name: "East Coast", cx: 97.2, cy: 48.1, r: 2.0 },
  { kind: "circle", name: "East Beach", cx: 95.7, cy: 52.1, r: 2.4 },
  { kind: "circle", name: "East Point", cx: 96.0, cy: 57.8, r: 2.0 },
  { kind: "rect", name: "Swamps North", x: 58.8, y: 74.8, width: 4.5, height: 4.4 },
  { kind: "rect", name: "Swamps West", x: 43.2, y: 80.2, width: 4.4, height: 3.8 },
  { kind: "rect", name: "Swamps South", x: 48.3, y: 85.6, width: 6.4, height: 3.2, rotation: 31 },
  { kind: "rect", name: "South Beach", x: 54.3, y: 91.8, width: 11.2, height: 2.8, rotation: -22 },
  { kind: "circle", name: "South Plains", cx: 23.0, cy: 73.3, r: 2.2 },
  { kind: "circle", name: "South Plains West", cx: 15.2, cy: 74.9, r: 1.8 },
  { kind: "circle", name: "South Plains Lower", cx: 17.3, cy: 78.7, r: 1.7 },
  { kind: "circle", name: "Pit Forest", cx: 21.5, cy: 83.5, r: 1.8 },
  { kind: "circle", name: "Pit North", cx: 24.6, cy: 82.8, r: 1.9 },
  { kind: "circle", name: "Pit East", cx: 27.2, cy: 84.1, r: 1.9 },
  { kind: "circle", name: "Pit West", cx: 12.9, cy: 84.8, r: 2.0 },
  { kind: "circle", name: "Pit Beach", cx: 7.0, cy: 88.7, r: 2.0 },
  { kind: "circle", name: "South West Coast", cx: 13.6, cy: 93.3, r: 2.2 },
  { kind: "circle", name: "South West Shore", cx: 6.0, cy: 96.7, r: 2.1 },
];

const PRESET_SANCTUARY_ZONES: SanctuaryZone[] = [
  { name: "Santuario West Rail", left: 29.5, top: 49.7, size: 0.72 },
  { name: "Santuario Highland", left: 31.1, top: 52.5, size: 0.72 },
  { name: "Santuario South West", left: 15.9, top: 74.7, size: 0.76 },
  { name: "Santuario South Plains", left: 29.5, top: 80.4, size: 0.72 },
  { name: "Santuario Swamps", left: 48.4, top: 83.5, size: 0.76 },
  { name: "Santuario Central", left: 66.7, top: 52.5, size: 0.82 },
  { name: "Santuario Northern Jungle", left: 61.9, top: 26.5, size: 0.72 },
  { name: "Santuario Eastern Jungle", left: 86.4, top: 34.2, size: 0.76 },
];

const PRESET_MAP_LAYERS: CustomLayers = {
  migrations: PRESET_MIGRATION_ZONES,
  patrols: PRESET_PATROL_ZONES,
  sanctuaries: PRESET_SANCTUARY_ZONES,
};

const ENABLE_LOCAL_DINO_PREVIEW = false;

const PREVIEW_DINO: OraculoPlayer = {
  id: "preview-live-dino",
  name: "Vista previa",
  species: "Omniraptor",
  growth: 72,
  health: 96,
  stamina: 84,
  hunger: 63,
  thirst: 71,
  x: 234570.211,
  y: 135741.792,
  z: 26215,
  status: "online",
  relation: "self",
  confidence: "preview",
};

const DINO_GIF_KEYS = [
  "allosaurus",
  "beipiaosaurus",
  "carnotaurus",
  "ceratosauru",
  "ceratosaurus",
  "deinosuchus",
  "diablo",
  "diabloceratops",
  "diabloceraptops",
  "dilophosaurus",
  "dryosaurus",
  "gallimimus",
  "herrerasaurus",
  "hypsilophodon",
  "maiasaura",
  "omniraptor",
  "pachy",
  "pachycephalosaurus",
  "pteranodon",
  "stegosaurus",
  "tenontosaurio",
  "tenontosaurus",
  "triceratops-locomotion-v0-hfxdanw7uxfc1",
  "triceratops",
  "troodon",
  "tyrannosaurus-rex",
  "tyrannosaurus",
];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function roundMapPercent(value: number) {
  return Math.round(clamp(value, 0, 100) * 10) / 10;
}

function roundZoneScale(value: number) {
  return Math.round(clamp(value, MIN_ZONE_SCALE, MAX_ZONE_SCALE) * 100) / 100;
}

function polygonPoints(point: { x: number; y: number }, offsets: Array<[number, number]>, scale = 1) {
  return offsets
    .map(([x, y]) => `${roundMapPercent(point.x + x * scale)},${roundMapPercent(point.y + y * scale)}`)
    .join(" ");
}

function pointsString(points: MapPoint[]) {
  return points.map((point) => `${roundMapPercent(point.x)},${roundMapPercent(point.y)}`).join(" ");
}

function parsedPoints(points: string) {
  return points
    .split(/\s+/)
    .map((pair) => {
      const [x, y] = pair.split(",").map(Number);
      return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null;
    })
    .filter((point): point is MapPoint => Boolean(point));
}

function polygonBounds(points: string): MapObjectBox | null {
  const parsed = parsedPoints(points);
  if (parsed.length === 0) return null;

  const xs = parsed.map((point) => point.x);
  const ys = parsed.map((point) => point.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    left: minX,
    top: minY,
    width: Math.max(2, maxX - minX),
    height: Math.max(2, maxY - minY),
  };
}

function migrationBox(zone: MigrationZone): MapObjectBox {
  if (zone.kind === "ellipse") {
    return {
      left: zone.cx - zone.rx,
      top: zone.cy - zone.ry,
      width: zone.rx * 2,
      height: zone.ry * 2,
      rotation: zone.rotation,
    };
  }

  if (zone.kind === "rect") {
    return {
      left: zone.x,
      top: zone.y,
      width: zone.width,
      height: zone.height,
      rotation: zone.rotation,
    };
  }

  return polygonBounds(zone.points) || { left: 48, top: 48, width: 4, height: 4 };
}

function patrolBox(zone: PatrolZone): MapObjectBox {
  if (zone.kind === "circle") {
    return {
      left: zone.cx - zone.r,
      top: zone.cy - zone.r,
      width: zone.r * 2,
      height: zone.r * 2,
    };
  }

  if (zone.kind === "rect") {
    return {
      left: zone.x,
      top: zone.y,
      width: zone.width,
      height: zone.height,
      rotation: zone.rotation,
    };
  }

  return polygonBounds(zone.points) || { left: 48, top: 48, width: 4, height: 4 };
}

function mapObjectStyle(box: MapObjectBox): CSSProperties {
  return {
    left: `${roundMapPercent(box.left)}%`,
    top: `${roundMapPercent(box.top)}%`,
    width: `${roundMapPercent(box.width)}%`,
    height: `${roundMapPercent(box.height)}%`,
    transform: `rotate(${box.rotation || 0}deg)`,
  };
}

function resizedPolygon(points: string, factor: number) {
  const parsed = parsedPoints(points);
  if (parsed.length < 3) return points;

  const center = parsed.reduce(
    (sum, point) => ({ x: sum.x + point.x / parsed.length, y: sum.y + point.y / parsed.length }),
    { x: 0, y: 0 },
  );

  return pointsString(
    parsed.map((point) => ({
      x: center.x + (point.x - center.x) * factor,
      y: center.y + (point.y - center.y) * factor,
    })),
  );
}

function resizedRect(
  x: number,
  y: number,
  width: number,
  height: number,
  factor: number,
  minSize: number,
) {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const nextWidth = roundMapPercent(clamp(width * factor, minSize, 80));
  const nextHeight = roundMapPercent(clamp(height * factor, minSize, 80));

  return {
    x: roundMapPercent(clamp(centerX - nextWidth / 2, 0, 100 - nextWidth)),
    y: roundMapPercent(clamp(centerY - nextHeight / 2, 0, 100 - nextHeight)),
    width: nextWidth,
    height: nextHeight,
  };
}

function resizedMigrationZone(zone: MigrationZone, factor: number): MigrationZone {
  if (zone.kind === "ellipse") {
    return {
      ...zone,
      rx: roundMapPercent(clamp(zone.rx * factor, 0.7, 45)),
      ry: roundMapPercent(clamp(zone.ry * factor, 0.7, 45)),
    };
  }

  if (zone.kind === "rect") {
    return { ...zone, ...resizedRect(zone.x, zone.y, zone.width, zone.height, factor, 0.9) };
  }

  return { ...zone, points: resizedPolygon(zone.points, factor) };
}

function resizedPatrolZone(zone: PatrolZone, factor: number): PatrolZone {
  if (zone.kind === "circle") {
    return { ...zone, r: roundMapPercent(clamp(zone.r * factor, 0.45, 35)) };
  }

  if (zone.kind === "rect") {
    return { ...zone, ...resizedRect(zone.x, zone.y, zone.width, zone.height, factor, 0.6) };
  }

  return { ...zone, points: resizedPolygon(zone.points, factor) };
}

function shiftedPolygon(points: string, dx: number, dy: number) {
  const bounds = polygonBounds(points);
  const boundedDx = bounds ? clamp(dx, -bounds.left, 100 - bounds.left - bounds.width) : dx;
  const boundedDy = bounds ? clamp(dy, -bounds.top, 100 - bounds.top - bounds.height) : dy;

  return pointsString(
    parsedPoints(points).map((point) => ({
      x: point.x + boundedDx,
      y: point.y + boundedDy,
    })),
  );
}

function shiftedMigrationZone(zone: MigrationZone, dx: number, dy: number): MigrationZone {
  if (zone.kind === "ellipse") {
    return {
      ...zone,
      cx: roundMapPercent(clamp(zone.cx + dx, zone.rx, 100 - zone.rx)),
      cy: roundMapPercent(clamp(zone.cy + dy, zone.ry, 100 - zone.ry)),
    };
  }

  if (zone.kind === "rect") {
    return {
      ...zone,
      x: roundMapPercent(clamp(zone.x + dx, 0, 100 - zone.width)),
      y: roundMapPercent(clamp(zone.y + dy, 0, 100 - zone.height)),
    };
  }

  return { ...zone, points: shiftedPolygon(zone.points, dx, dy) };
}

function shiftedPatrolZone(zone: PatrolZone, dx: number, dy: number): PatrolZone {
  if (zone.kind === "circle") {
    return {
      ...zone,
      cx: roundMapPercent(clamp(zone.cx + dx, zone.r, 100 - zone.r)),
      cy: roundMapPercent(clamp(zone.cy + dy, zone.r, 100 - zone.r)),
    };
  }

  if (zone.kind === "rect") {
    return {
      ...zone,
      x: roundMapPercent(clamp(zone.x + dx, 0, 100 - zone.width)),
      y: roundMapPercent(clamp(zone.y + dy, 0, 100 - zone.height)),
    };
  }

  return { ...zone, points: shiftedPolygon(zone.points, dx, dy) };
}

function shiftedSanctuaryZone(zone: SanctuaryZone, dx: number, dy: number): SanctuaryZone {
  return {
    ...zone,
    left: roundMapPercent(clamp(zone.left + dx, 0, 100)),
    top: roundMapPercent(clamp(zone.top + dy, 0, 100)),
  };
}

function lastCustomZone(layers: CustomLayers): SelectedCustomZone | null {
  const sanctuary = layers.sanctuaries.at(-1);
  if (sanctuary) return { layer: "sanctuaries", name: sanctuary.name };

  const patrol = layers.patrols.at(-1);
  if (patrol) return { layer: "patrols", name: patrol.name };

  const migration = layers.migrations.at(-1);
  return migration ? { layer: "migrations", name: migration.name } : null;
}

function customLayersFromStorage(value: string | null): CustomLayers {
  if (!value) return EMPTY_CUSTOM_LAYERS;

  try {
    const parsed = JSON.parse(value) as Partial<CustomLayers>;
    return {
      migrations: Array.isArray(parsed.migrations) ? parsed.migrations : [],
      patrols: Array.isArray(parsed.patrols) ? parsed.patrols : [],
      sanctuaries: Array.isArray(parsed.sanctuaries) ? parsed.sanctuaries : [],
    };
  } catch {
    return EMPTY_CUSTOM_LAYERS;
  }
}

function presetLayersFromStorage(value: string | null): CustomLayers {
  if (!value) return PRESET_MAP_LAYERS;

  try {
    const parsed = JSON.parse(value) as Partial<CustomLayers>;
    return {
      migrations:
        Array.isArray(parsed.migrations) && parsed.migrations.length > 0
          ? parsed.migrations
          : PRESET_MAP_LAYERS.migrations,
      patrols:
        Array.isArray(parsed.patrols) && parsed.patrols.length > 0 ? parsed.patrols : PRESET_MAP_LAYERS.patrols,
      sanctuaries:
        Array.isArray(parsed.sanctuaries) && parsed.sanctuaries.length > 0
          ? parsed.sanctuaries
          : PRESET_MAP_LAYERS.sanctuaries,
    };
  } catch {
    return PRESET_MAP_LAYERS;
  }
}

function normalizeSpeciesText(species: string) {
  return species
    .toLowerCase()
    .replace(/bp_/g, "")
    .replace(/_c\b/g, "")
    .replace(/[^a-z0-9]+/g, "");
}

function normalizeGatewayCoord(value: number) {
  if (!Number.isFinite(value)) return 0;
  return Math.abs(value) > 2000 ? Math.round(value / 1000) : value;
}

function mapPoint(long: number, lat: number) {
  const gameX = normalizeGatewayCoord(long);
  const gameY = normalizeGatewayCoord(lat);
  const left = ((gameY - GATEWAY_COORDS.minY) / (GATEWAY_COORDS.maxY - GATEWAY_COORDS.minY)) * 100;
  const top = ((gameX - GATEWAY_COORDS.minX) / (GATEWAY_COORDS.maxX - GATEWAY_COORDS.minX)) * 100;

  return {
    left: `${clamp(left, 0, 100)}%`,
    top: `${clamp(top, 0, 100)}%`,
  };
}

function speciesKey(species: string) {
  const key = normalizeSpeciesText(species);
  if (key.includes("allo")) return "allosaurus";
  if (key.includes("tyrann") || key.includes("rex")) return "tyrannosaurus";
  if (key.includes("tricera") || key.includes("trike") || key.includes("trice")) return "triceratops";
  if (key.includes("diablo")) return "diabloceratops";
  if (key.includes("diabloceraptop")) return "diabloceratops";
  if (key.includes("beip")) return "beipiaosaurus";
  if (key.includes("maia")) return "maiasaura";
  if (key.includes("deino")) return "deinosuchus";
  if (key.includes("carno")) return "carnotaurus";
  if (key.includes("cerato")) return "ceratosaurus";
  if (key.includes("dilo")) return "dilophosaurus";
  if (key.includes("galli")) return "gallimimus";
  if (key.includes("herrera")) return "herrerasaurus";
  if (key.includes("hypsi")) return "hypsilophodon";
  if (key.includes("dryo")) return "dryosaurus";
  if (key.includes("kentro")) return "kentrosaurus";
  if (key.includes("pachy")) return "pachycephalosaurus";
  if (key.includes("stego")) return "stegosaurus";
  if (key.includes("tenonto")) return "tenontosaurus";
  if (key.includes("ptera")) return "pteranodon";
  if (key.includes("omni") || key.includes("utah")) return "omniraptor";
  if (key.includes("troodon") || key.includes("trodon")) return "troodon";
  return "";
}

function dinoAssetKeys(species: string) {
  const key = speciesKey(species);
  if (!key) return [];

  const aliases: Record<string, string[]> = {
    ceratosaurus: ["ceratosaurus", "ceratosauru"],
    diabloceratops: ["diabloceratops", "diabloceraptops", "diablo"],
    pachycephalosaurus: ["pachycephalosaurus", "pachy"],
    tenontosaurus: ["tenontosaurus", "tenontosaurio"],
    triceratops: ["triceratops", "triceratops-locomotion-v0-hfxdanw7uxfc1"],
    tyrannosaurus: ["tyrannosaurus", "tyrannosaurus-rex"],
  };

  return (aliases[key] || [key]).filter((item) => DINO_GIF_KEYS.includes(item));
}

function dinoAssets(species: string) {
  return dinoAssetKeys(species).map((key) => `/oraculo/${key}.gif`);
}

function profileAsset(species: string) {
  const key = species.toLowerCase();
  if (key.includes("tyrann") || key.includes("rex")) return "/oraculo/arkadia-skins/tyrannosaurus__default.png";
  if (key.includes("beip")) return "/oraculo/arkadia-skins/beipiaosaurus__default.png";
  if (key.includes("maia")) return "/oraculo/arkadia-skins/maiasaura__default.png";
  if (key.includes("galli")) return "/oraculo/arkadia-skins/gallimimus__default.png";
  if (key.includes("herrera")) return "/oraculo/arkadia-skins/herrerasaurus__default.png";
  if (key.includes("hypsi")) return "/oraculo/arkadia-skins/hypsilophodon__default.png";
  if (key.includes("dryo")) return "/oraculo/arkadia-skins/dryosaurus__default.png";
  if (key.includes("kentro")) return "/oraculo/arkadia-skins/kentrosaurus__default.png";
  if (key.includes("troodon")) return "/oraculo/arkadia-skins/troodon__default.png";
  if (key.includes("diablo")) return "/oraculo/arkadia-skins/diabloceratops__default.png";
  if (key.includes("deino")) return "/oraculo/arkadia-skins/deinosuchus__default.png";
  if (key.includes("pachy")) return "/oraculo/arkadia-skins/pachycephalosaurus__default.png";
  if (key.includes("stego")) return "/oraculo/arkadia-skins/stegosaurus__default.png";
  if (key.includes("tricera")) return "/oraculo/arkadia-skins/triceratops__default.png";
  if (key.includes("carno")) return "/oraculo/arkadia-skins/carnotaurus__default.png";
  if (key.includes("cerato")) return "/oraculo/arkadia-skins/ceratosaurus__default.png";
  if (key.includes("dilo")) return "/oraculo/arkadia-skins/dilophosaurus__default.png";
  if (key.includes("tenonto")) return "/oraculo/arkadia-skins/tenontosaurus__default.png";
  if (key.includes("omni")) return "/oraculo/arkadia-skins/omniraptor__default.png";
  if (key.includes("ptera")) return "/oraculo/arkadia-skins/pteranodon__default.png";
  return "";
}

function markerLabel(player: OraculoPlayer) {
  const name = player.name || "Dino";
  const species = player.species || "Especie desconocida";
  return `${name} / ${species}`;
}

function formatPercent(value: number) {
  if (value < 0) return "Sin dato";
  return Number.isFinite(value) ? `${Math.round(value)}%` : "-%";
}

function statPercent(value: number) {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

function formatCoord(value: number) {
  if (!Number.isFinite(value) || value === 0) return "-";
  return value.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function mergeFriendLinks(...groups: FriendLink[][]) {
  const rank = { accepted: 0, pending_in: 1, pending_out: 2 };
  const map = new Map<string, FriendLink>();

  for (const group of groups) {
    for (const link of group) {
      if (!/^765\d{14}$/.test(link.steamId)) continue;
      const current = map.get(link.steamId);
      if (!current || rank[link.status] < rank[current.status]) {
        map.set(link.steamId, link);
      }
    }
  }

  return [...map.values()].sort((a, b) => rank[a.status] - rank[b.status] || a.steamId.localeCompare(b.steamId));
}

function PlayerMarker({
  player,
  markerStyle,
  relationClass,
}: {
  player: OraculoPlayer;
  markerStyle: { left: string; top: string };
  relationClass: string;
}) {
  const asset = dinoAssets(player.species)[0] || "";
  const label = markerLabel(player);

  if (asset) {
    return (
      <span className={`${styles.dinoMarker} ${relationClass}`} data-label={label} style={markerStyle} title={label}>
        <img key={asset} src={asset} alt="" loading="lazy" />
      </span>
    );
  }

  return null;
}

function MigrationZoneShape({
  zone,
  selected,
  onPointerDown,
}: {
  zone: MigrationZone;
  selected: boolean;
  onPointerDown: (event: PointerEvent<SVGGElement>) => void;
}) {
  const content =
    zone.kind === "ellipse" ? (
      <ellipse
        cx={zone.cx}
        cy={zone.cy}
        rx={zone.rx}
        ry={zone.ry}
        transform={zone.rotation ? `rotate(${zone.rotation} ${zone.cx} ${zone.cy})` : undefined}
      />
    ) : zone.kind === "rect" ? (
      <rect
        x={zone.x}
        y={zone.y}
        width={zone.width}
        height={zone.height}
        rx="0.8"
        transform={zone.rotation ? `rotate(${zone.rotation} ${zone.x + zone.width / 2} ${zone.y + zone.height / 2})` : undefined}
      />
    ) : (
      <polygon points={zone.points} />
    );

  return (
    <g className={selected ? styles.selectedZone : ""} onPointerDown={onPointerDown}>
      {content}
    </g>
  );
}

function PatrolZoneShape({
  zone,
  selected,
  onPointerDown,
}: {
  zone: PatrolZone;
  selected: boolean;
  onPointerDown: (event: PointerEvent<SVGGElement>) => void;
}) {
  const content =
    zone.kind === "circle" ? (
      <circle cx={zone.cx} cy={zone.cy} r={zone.r} />
    ) : zone.kind === "rect" ? (
      <rect
        x={zone.x}
        y={zone.y}
        width={zone.width}
        height={zone.height}
        rx="0.45"
        transform={zone.rotation ? `rotate(${zone.rotation} ${zone.x + zone.width / 2} ${zone.y + zone.height / 2})` : undefined}
      />
    ) : (
      <polygon points={zone.points} />
    );

  return (
    <g className={selected ? styles.selectedZone : ""} onPointerDown={onPointerDown}>
      {content}
    </g>
  );
}

function LegacyMigrationZoneShape({ zone }: { zone: MigrationZone }) {
  if (zone.kind === "ellipse") {
    return (
      <ellipse
        cx={zone.cx}
        cy={zone.cy}
        rx={zone.rx}
        ry={zone.ry}
        transform={zone.rotation ? `rotate(${zone.rotation} ${zone.cx} ${zone.cy})` : undefined}
      />
    );
  }

  if (zone.kind === "rect") {
    return (
      <rect
        x={zone.x}
        y={zone.y}
        width={zone.width}
        height={zone.height}
        rx="0.8"
        transform={zone.rotation ? `rotate(${zone.rotation} ${zone.x + zone.width / 2} ${zone.y + zone.height / 2})` : undefined}
      />
    );
  }

  return <polygon points={zone.points} />;
}

function LegacyPatrolZoneShape({ zone }: { zone: PatrolZone }) {
  if (zone.kind === "circle") {
    return <circle cx={zone.cx} cy={zone.cy} r={zone.r} />;
  }

  if (zone.kind === "rect") {
    return (
      <rect
        x={zone.x}
        y={zone.y}
        width={zone.width}
        height={zone.height}
        rx="0.45"
        transform={zone.rotation ? `rotate(${zone.rotation} ${zone.x + zone.width / 2} ${zone.y + zone.height / 2})` : undefined}
      />
    );
  }

  return <polygon points={zone.points} />;
}

function MigrationMapObject({
  zone,
  selected,
  onSelect,
}: {
  zone: MigrationZone;
  selected: boolean;
  onSelect: (event: MouseEvent<HTMLElement>) => void;
}) {
  return (
    <button
      type="button"
      className={`${styles.mapObject} ${styles.migrationObject} ${selected ? styles.selectedObject : ""}`}
      style={mapObjectStyle(migrationBox(zone))}
      onClick={onSelect}
      title={zone.name}
      aria-label={zone.name}
    >
      {Array.from({ length: 7 }).map((_, index) => (
        <span
          key={index}
          style={
            {
              left: `${10 + index * 13}%`,
              top: `${index % 2 === 0 ? 42 : 58}%`,
              transform: `translate(-50%, -50%) rotate(${-22 + index * 8}deg)`,
            } as CSSProperties
          }
        />
      ))}
    </button>
  );
}

function PatrolMapObject({
  zone,
  selected,
  onSelect,
}: {
  zone: PatrolZone;
  selected: boolean;
  onSelect: (event: MouseEvent<HTMLElement>) => void;
}) {
  return (
    <button
      type="button"
      className={`${styles.mapObject} ${styles.patrolObject} ${selected ? styles.selectedObject : ""}`}
      style={mapObjectStyle(patrolBox(zone))}
      onClick={onSelect}
      title={zone.name}
      aria-label={zone.name}
    >
      {Array.from({ length: 4 }).map((_, index) => (
        <span
          key={index}
          style={
            {
              left: `${18 + index * 20}%`,
              top: `${index % 2 === 0 ? 44 : 56}%`,
              transform: `translate(-50%, -50%) rotate(${-18 + index * 11}deg)`,
            } as CSSProperties
          }
        />
      ))}
    </button>
  );
}


const THE_PIT_LOCAL_CALIBRATION = [
  {
    label: "pit-west-farms",
    long: -351865.249,
    lat: 314279.962,
    oldLeft: 32.457,
    oldTop: 65.157,
    targetLeft: 19.584,
    targetTop: 77.469,
  },
  {
    label: "pit-northwest-sanctuary",
    long: -329678.945,
    lat: 165219.555,
    oldLeft: 26.191,
    oldTop: 60.153,
    targetLeft: 22.610,
    targetTop: 61.403,
  },
  {
    label: "south-plains-west-river",
    long: -179415.686,
    lat: 224438.711,
    oldLeft: 34.933,
    oldTop: 68.038,
    targetLeft: 34.213,
    targetTop: 68.386,
  },
  {
    label: "pit-south-beach",
    long: -245264.602,
    lat: 416562.472,
    oldLeft: 35.563,
    oldTop: 65.130,
    targetLeft: 27.962,
    targetTop: 88.858,
  },
];

function applyThePitLocalCalibration(long: number, lat: number, left: number, top: number) {
  if (long < -390000 || long > -120000 || lat < 120000 || lat > 450000) {
    return { left, top };
  }

  let weightTotal = 0;
  let leftDelta = 0;
  let topDelta = 0;

  for (const point of THE_PIT_LOCAL_CALIBRATION) {
    const distance = Math.hypot(long - point.long, lat - point.lat);
    const radius = 190000;
    if (distance > radius) continue;

    const fade = 1 - distance / radius;
    const weight = (fade * fade * fade) / Math.max(0.0001, Math.pow(distance / 65000, 2));

    leftDelta += (point.targetLeft - point.oldLeft) * weight;
    topDelta += (point.targetTop - point.oldTop) * weight;
    weightTotal += weight;
  }

  if (weightTotal <= 0) return { left, top };
  return {
    left: left + leftDelta / weightTotal,
    top: top + topDelta / weightTotal,
  };
}

function serverPopulationLabel(server: {
  onlinePlayers?: number;
  maxPlayers?: number;
  onlinePlayersReal?: number;
  playersOnline?: number;
  serverPlayers?: number;
  population?: number;
}) {
  const maxPlayers = Number(server.maxPlayers || 200);
  const realCount = [
    server.onlinePlayersReal,
    server.playersOnline,
    server.serverPlayers,
    server.population,
  ].find((value) => Number.isFinite(Number(value)));

  if (realCount !== undefined) {
    return `${Number(realCount)}/${maxPlayers} jugadores`;
  }

  return `${Number(server.onlinePlayers || 0)}/${maxPlayers} con telemetria`;
}

export function MapaDashboard({ initialSnapshot }: Props) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [friendLinks, setFriendLinks] = useState<FriendLink[]>([]);
  const [verifiedFriendLinks, setVerifiedFriendLinks] = useState<FriendLink[]>([]);
  const [mapZoom, setMapZoom] = useState(1);
  const [mapPan, setMapPan] = useState<MapPan>({ x: 0, y: 0 });
  const [mapDragging, setMapDragging] = useState(false);
  const [fullscreenMap, setFullscreenMap] = useState(false);
  const [visibleLayers, setVisibleLayers] = useState<Record<MapLayerKey, boolean>>({
    migrations: true,
    patrols: true,
    sanctuaries: true,
  });
  const [mapLayers, setMapLayers] = useState<CustomLayers>(PRESET_MAP_LAYERS);
  const [customLayers, setCustomLayers] = useState<CustomLayers>(EMPTY_CUSTOM_LAYERS);
  const [zoneTool, setZoneTool] = useState<MapLayerKey | null>(null);
  const [zoneShape, setZoneShape] = useState<ZoneShapeKey>("round");
  const [zoneScale, setZoneScale] = useState(1);
  const [freeformDraft, setFreeformDraft] = useState<FreeformDraft | null>(null);
  const [selectedZone, setSelectedZone] = useState<SelectedCustomZone | null>(null);
  const [customLayersReady, setCustomLayersReady] = useState(false);
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const mapDragRef = useRef<MapDrag | null>(null);
  const zoneDragRef = useRef<ZoneDrag | null>(null);
  const mapLayersRef = useRef<CustomLayers>(PRESET_MAP_LAYERS);
  const panRafRef = useRef<number | null>(null);
  const pendingPanRef = useRef<MapPan | null>(null);
  const liveRequestRef = useRef(false);
  const friendQuery = useMemo(
    () =>
      verifiedFriendLinks
        .filter((link) => link.status === "accepted")
        .map((link) => link.steamId)
        .join(","),
    [verifiedFriendLinks],
  );

  const saveFriendLinks = (links: FriendLink[]) => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(FRIEND_STORAGE_KEY, JSON.stringify(links));
  };

  const customCounts =
    customLayers.migrations.length + customLayers.patrols.length + customLayers.sanctuaries.length;

  const saveCustomLayers = (next: CustomLayers) => {
    setCustomLayers(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(CUSTOM_LAYERS_STORAGE_KEY, JSON.stringify(next));
    }
  };

  const savePresetLayers = (next: CustomLayers) => {
    mapLayersRef.current = next;
    setMapLayers(next);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(PRESET_LAYERS_STORAGE_KEY, JSON.stringify(next));
    }
  };

  const refreshFriends = async () => {
    try {
      const response = await fetch("/api/oraculo/friends", { cache: "no-store" });
      if (!response.ok) return;
      const payload = await response.json();
      if (Array.isArray(payload.friends)) {
        const next = mergeFriendLinks(payload.friends);
        setVerifiedFriendLinks(next);
        setFriendLinks(next);
        saveFriendLinks(next);
      }
    } catch {
      // Friend state stays on screen until the next successful refresh.
    }
  };

  useEffect(() => {
    try {
      const saved = JSON.parse(window.localStorage.getItem(FRIEND_STORAGE_KEY) || "[]");
      if (Array.isArray(saved)) {
        setFriendLinks((current) => mergeFriendLinks(saved, current));
      }
    } catch {
      // Ignore malformed local friend cache.
    }
    refreshFriends();
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedPresetLayers = presetLayersFromStorage(window.localStorage.getItem(PRESET_LAYERS_STORAGE_KEY));
    mapLayersRef.current = savedPresetLayers;
    setMapLayers(savedPresetLayers);
    setCustomLayers(customLayersFromStorage(window.localStorage.getItem(CUSTOM_LAYERS_STORAGE_KEY)));
    setCustomLayersReady(true);
  }, []);

  useEffect(() => {
    let stopped = false;
    let timer: number | undefined;

    const tick = async () => {
      if (liveRequestRef.current) {
        if (!stopped) timer = window.setTimeout(tick, document.hidden ? 60000 : 15000);
        return;
      }
      liveRequestRef.current = true;

      try {
        const params = new URLSearchParams();
        if (friendQuery) params.set("friends", friendQuery);
        const response = await fetch(`/api/oraculo/live${params.toString() ? `?${params}` : ""}`, { cache: "no-store" });
        if (!response.ok) return;
        const nextSnapshot = await response.json();
        setSnapshot((current) => {
          const nextHasTelemetry =
            nextSnapshot.activePlayer?.confidence === "live" ||
            (Array.isArray(nextSnapshot.mapPlayers) && nextSnapshot.mapPlayers.length > 0) ||
            (Array.isArray(nextSnapshot.friends) && nextSnapshot.friends.length > 0);
          const currentHasTelemetry =
            current.activePlayer?.confidence === "live" ||
            (Array.isArray(current.mapPlayers) && current.mapPlayers.length > 0) ||
            (Array.isArray(current.friends) && current.friends.length > 0);

          const nextLooksDisconnected = nextSnapshot.server?.linked === false && !nextHasTelemetry;
          return !nextHasTelemetry && (currentHasTelemetry || (current.server?.linked && nextLooksDisconnected))
            ? current
            : nextSnapshot;
        });
        refreshFriends();
      } catch {
        // Keep the map visible even if telemetry is unavailable.
      } finally {
        liveRequestRef.current = false;
        if (!stopped) timer = window.setTimeout(tick, document.hidden ? 60000 : 15000);
      }
    };

    tick();
    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [friendQuery]);

  const liveMapMarkers = useMemo(
    () =>
      (snapshot.mapPlayers || [])
        .filter((player) => player.x !== 0 || player.y !== 0)
        .map((player) => {
          if (player.relation !== "friend" || dinoAssets(player.species).length > 0) return player;

          const friend = (snapshot.friends || []).find((item) => item.id === player.id);
          return friend?.species ? { ...player, species: friend.species, name: player.name || friend.name } : player;
        }),
    [snapshot.mapPlayers, snapshot.friends],
  );

  const steamLinked = snapshot.viewer?.linked;
  const liveActiveDino =
    steamLinked && snapshot.activePlayer.status === "online" && snapshot.activePlayer.confidence === "live"
      ? snapshot.activePlayer
      : null;
  const previewEnabled = ENABLE_LOCAL_DINO_PREVIEW && !liveActiveDino;
  const activeDino = liveActiveDino || (previewEnabled ? PREVIEW_DINO : null);
  const mapMarkers = previewEnabled && liveMapMarkers.length === 0 ? [PREVIEW_DINO] : liveMapMarkers;
  const ownMarkerCount = mapMarkers.filter((player) => player.relation === "self").length;
  const liveFriendMarkerCount = mapMarkers.filter((player) => player.relation === "friend").length;
  const acceptedFriendCount = friendLinks.filter((link) => link.status === "accepted").length;
  const pendingFriendCount = friendLinks.filter((link) => link.status !== "accepted").length;
  const isPreviewDino = activeDino?.id === PREVIEW_DINO.id;
  const activeDinoGif = activeDino ? dinoAssets(activeDino.species)[0] || "" : "";

  const clampMapPan = (pan: MapPan, zoom = mapZoom) => {
    if (zoom <= 1) return { x: 0, y: 0 };

    const frame = mapStageRef.current?.parentElement?.getBoundingClientRect();
    if (!frame) return pan;

    const maxX = ((zoom - 1) * frame.width) / 2;
    const maxY = ((zoom - 1) * frame.height) / 2;

    return {
      x: clamp(pan.x, -maxX, maxX),
      y: clamp(pan.y, -maxY, maxY),
    };
  };

  useEffect(() => {
    setMapPan((pan) => clampMapPan(pan, mapZoom));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapZoom]);

  useEffect(() => {
    return () => {
      if (panRafRef.current !== null) window.cancelAnimationFrame(panRafRef.current);
    };
  }, []);

  const zoomBy = (delta: number, anchor?: { clientX: number; clientY: number }) => {
    setMapZoom((currentZoom) => {
      const nextZoom = clamp(Number((currentZoom + delta).toFixed(2)), MIN_ZOOM, MAX_ZOOM);
      if (nextZoom === currentZoom) return currentZoom;

      setMapPan((pan) => {
        if (nextZoom <= 1) return { x: 0, y: 0 };

        const frame = mapStageRef.current?.parentElement?.getBoundingClientRect();
        if (!anchor || !frame) return clampMapPan(pan, nextZoom);

        const anchorX = anchor.clientX - frame.left - frame.width / 2;
        const anchorY = anchor.clientY - frame.top - frame.height / 2;

        return clampMapPan(
          {
            x: anchorX - ((anchorX - pan.x) / currentZoom) * nextZoom,
            y: anchorY - ((anchorY - pan.y) / currentZoom) * nextZoom,
          },
          nextZoom,
        );
      });

      return nextZoom;
    });
  };

  const zoomIn = () => zoomBy(ZOOM_STEP);
  const zoomOut = () => zoomBy(-ZOOM_STEP);
  const centerMap = () => {
    setMapZoom(1);
    setMapPan({ x: 0, y: 0 });
  };

  const toggleLayer = (layer: MapLayerKey) => {
    setVisibleLayers((current) => ({ ...current, [layer]: !current[layer] }));
  };

  const selectZoneTool = (layer: MapLayerKey) => {
    setFreeformDraft(null);
    setZoneTool((current) => (current === layer ? null : layer));
  };

  const selectZoneShape = (shape: ZoneShapeKey) => {
    setFreeformDraft(null);
    setZoneShape(shape);
  };

  const selectCustomZone = (layer: MapLayerKey, name: string, event: MouseEvent<HTMLElement>) => {
    if (zoneTool) return;
    event.preventDefault();
    event.stopPropagation();
    setSelectedZone({ layer, name });
  };

  const mapEventPoint = (event: { clientX: number; clientY: number }) => {
    const frame = mapStageRef.current?.getBoundingClientRect();
    if (!frame) return null;

    const frameX = event.clientX - frame.left;
    const frameY = event.clientY - frame.top;
    const centerX = frame.width / 2;
    const centerY = frame.height / 2;
    const mapX = (frameX - centerX - mapPan.x) / mapZoom + centerX;
    const mapY = (frameY - centerY - mapPan.y) / mapZoom + centerY;

    return {
      x: roundMapPercent((mapX / frame.width) * 100),
      y: roundMapPercent((mapY / frame.height) * 100),
    };
  };

  const beginZoneDrag = (
    layer: MapLayerKey,
    index: number,
    origin: MigrationZone | PatrolZone | SanctuaryZone,
    event: PointerEvent<SVGGElement | HTMLSpanElement>,
  ) => {
    const point = mapEventPoint(event);
    if (!point) return;

    zoneDragRef.current = { layer, index, startPoint: point, origin };
    setSelectedZone({ layer, name: origin.name });
    event.preventDefault();
    event.stopPropagation();

    try {
      mapStageRef.current?.setPointerCapture(event.pointerId);
    } catch {
      // The browser may already own capture on nested SVG elements.
    }
  };

  const moveZoneDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = zoneDragRef.current;
    if (!drag) return false;

    const point = mapEventPoint(event);
    if (!point) return true;

    const dx = point.x - drag.startPoint.x;
    const dy = point.y - drag.startPoint.y;

    setMapLayers((current) => {
      const next: CustomLayers = {
        migrations: [...current.migrations],
        patrols: [...current.patrols],
        sanctuaries: [...current.sanctuaries],
      };

      if (drag.layer === "migrations") {
        next.migrations[drag.index] = shiftedMigrationZone(drag.origin as MigrationZone, dx, dy);
      } else if (drag.layer === "patrols") {
        next.patrols[drag.index] = shiftedPatrolZone(drag.origin as PatrolZone, dx, dy);
      } else {
        next.sanctuaries[drag.index] = shiftedSanctuaryZone(drag.origin as SanctuaryZone, dx, dy);
      }

      mapLayersRef.current = next;
      return next;
    });

    event.preventDefault();
    event.stopPropagation();
    return true;
  };

  const resizeCustomZone = (factor: number) => {
    const target = selectedZone || lastCustomZone(customLayers);
    if (!target) return;

    if (target.layer === "migrations") {
      saveCustomLayers({
        ...customLayers,
        migrations: customLayers.migrations.map((zone) =>
          zone.name === target.name ? resizedMigrationZone(zone, factor) : zone,
        ),
      });
      setSelectedZone(target);
      return;
    }

    if (target.layer === "patrols") {
      saveCustomLayers({
        ...customLayers,
        patrols: customLayers.patrols.map((zone) =>
          zone.name === target.name ? resizedPatrolZone(zone, factor) : zone,
        ),
      });
      setSelectedZone(target);
      return;
    }

    saveCustomLayers({
      ...customLayers,
      sanctuaries: customLayers.sanctuaries.map((zone) =>
        zone.name === target.name ? { ...zone, size: roundZoneScale((zone.size || 1) * factor) } : zone,
      ),
    });
    setSelectedZone(target);
  };

  const addCustomZone = (layer: MapLayerKey, point: { x: number; y: number }) => {
    const nextIndex =
      layer === "migrations"
        ? customLayers.migrations.length + 1
        : layer === "patrols"
          ? customLayers.patrols.length + 1
          : customLayers.sanctuaries.length + 1;

    if (layer === "migrations") {
      const migrationZone: MigrationZone =
        zoneShape === "square"
          ? {
              kind: "rect",
              name: `Migracion ${nextIndex}`,
              x: roundMapPercent(point.x - 4.2 * zoneScale),
              y: roundMapPercent(point.y - 4.2 * zoneScale),
              width: roundMapPercent(8.4 * zoneScale),
              height: roundMapPercent(8.4 * zoneScale),
            }
          : zoneShape === "wide"
            ? {
                kind: "ellipse",
                name: `Migracion ${nextIndex}`,
                cx: point.x,
                cy: point.y,
                rx: roundMapPercent(8.4 * zoneScale),
                ry: roundMapPercent(3.2 * zoneScale),
                rotation: -22,
              }
            : zoneShape === "free"
              ? {
                  kind: "polygon",
                  name: `Migracion ${nextIndex}`,
                  points: polygonPoints(point, [
                    [-6.8, -3.1],
                    [-1.8, -5.7],
                    [5.8, -3.8],
                    [7.1, 1.8],
                    [1.7, 5.1],
                    [-5.9, 3.4],
                  ], zoneScale),
                }
              : {
                  kind: "ellipse",
                  name: `Migracion ${nextIndex}`,
                  cx: point.x,
                  cy: point.y,
                  rx: roundMapPercent(5.5 * zoneScale),
                  ry: roundMapPercent(4.2 * zoneScale),
                };

      setVisibleLayers((current) => ({ ...current, migrations: true }));
      saveCustomLayers({
        ...customLayers,
        migrations: [...customLayers.migrations, migrationZone],
      });
      setSelectedZone({ layer: "migrations", name: migrationZone.name });
      return;
    }

    if (layer === "patrols") {
      const patrolZone: PatrolZone =
        zoneShape === "square"
          ? {
              kind: "rect",
              name: `Patrullaje ${nextIndex}`,
              x: roundMapPercent(point.x - 2.5 * zoneScale),
              y: roundMapPercent(point.y - 2.5 * zoneScale),
              width: roundMapPercent(5 * zoneScale),
              height: roundMapPercent(5 * zoneScale),
            }
          : zoneShape === "wide"
            ? {
                kind: "rect",
                name: `Patrullaje ${nextIndex}`,
                x: roundMapPercent(point.x - 4.1 * zoneScale),
                y: roundMapPercent(point.y - 1.35 * zoneScale),
                width: roundMapPercent(8.2 * zoneScale),
                height: roundMapPercent(2.7 * zoneScale),
                rotation: -18,
              }
            : zoneShape === "free"
              ? {
                  kind: "polygon",
                  name: `Patrullaje ${nextIndex}`,
                  points: polygonPoints(point, [
                    [-3.4, -1.2],
                    [-1.4, -3.1],
                    [2.9, -2.2],
                    [3.8, 0.9],
                    [0.8, 2.7],
                    [-2.8, 1.8],
                  ], zoneScale),
                }
              : { kind: "circle", name: `Patrullaje ${nextIndex}`, cx: point.x, cy: point.y, r: roundMapPercent(2.2 * zoneScale) };

      setVisibleLayers((current) => ({ ...current, patrols: true }));
      saveCustomLayers({
        ...customLayers,
        patrols: [...customLayers.patrols, patrolZone],
      });
      setSelectedZone({ layer: "patrols", name: patrolZone.name });
      return;
    }

    const sanctuary = { name: `Santuario ${nextIndex}`, left: point.x, top: point.y, size: zoneScale };
    setVisibleLayers((current) => ({ ...current, sanctuaries: true }));
    saveCustomLayers({
      ...customLayers,
      sanctuaries: [...customLayers.sanctuaries, sanctuary],
    });
    setSelectedZone({ layer: "sanctuaries", name: sanctuary.name });
  };

  const removeLastCustomZone = () => {
    if (customLayers.sanctuaries.length > 0) {
      saveCustomLayers({ ...customLayers, sanctuaries: customLayers.sanctuaries.slice(0, -1) });
      setSelectedZone(null);
      return;
    }

    if (customLayers.patrols.length > 0) {
      saveCustomLayers({ ...customLayers, patrols: customLayers.patrols.slice(0, -1) });
      setSelectedZone(null);
      return;
    }

    if (customLayers.migrations.length > 0) {
      saveCustomLayers({ ...customLayers, migrations: customLayers.migrations.slice(0, -1) });
      setSelectedZone(null);
    }
  };

  const removeSelectedCustomZone = () => {
    if (!selectedZone) return;

    saveCustomLayers({
      migrations:
        selectedZone.layer === "migrations"
          ? customLayers.migrations.filter((zone) => zone.name !== selectedZone.name)
          : customLayers.migrations,
      patrols:
        selectedZone.layer === "patrols"
          ? customLayers.patrols.filter((zone) => zone.name !== selectedZone.name)
          : customLayers.patrols,
      sanctuaries:
        selectedZone.layer === "sanctuaries"
          ? customLayers.sanctuaries.filter((zone) => zone.name !== selectedZone.name)
          : customLayers.sanctuaries,
    });
    setSelectedZone(null);
  };

  const clearCustomZones = () => {
    saveCustomLayers(EMPTY_CUSTOM_LAYERS);
    setZoneTool(null);
    setSelectedZone(null);
    setFreeformDraft(null);
  };

  const finishFreeformZone = () => {
    if (!freeformDraft || freeformDraft.points.length < 3) return;

    const nextIndex =
      freeformDraft.layer === "migrations"
        ? customLayers.migrations.length + 1
        : customLayers.patrols.length + 1;
    const zone = {
      kind: "polygon" as const,
      name: freeformDraft.layer === "migrations" ? `Migracion ${nextIndex}` : `Patrullaje ${nextIndex}`,
      points: pointsString(freeformDraft.points),
    };

    if (freeformDraft.layer === "migrations") {
      setVisibleLayers((current) => ({ ...current, migrations: true }));
      saveCustomLayers({
        ...customLayers,
        migrations: [...customLayers.migrations, zone],
      });
      setSelectedZone({ layer: "migrations", name: zone.name });
    } else {
      setVisibleLayers((current) => ({ ...current, patrols: true }));
      saveCustomLayers({
        ...customLayers,
        patrols: [...customLayers.patrols, zone],
      });
      setSelectedZone({ layer: "patrols", name: zone.name });
    }

    setFreeformDraft(null);
  };

  const toggleFullscreenMap = () => {
    setFullscreenMap((current) => {
      const next = !current;
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("oraculo:sidebar:set", { detail: { expanded: !next } }));
      }
      return next;
    });
  };

  const wheelZoom = (event: WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    zoomBy(event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP, event);
  };

  const beginMapDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (zoneTool) return;

    if (mapZoom <= 1) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    mapDragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      originX: mapPan.x,
      originY: mapPan.y,
    };
    setMapDragging(true);
  };

  const addZoneFromMapClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!zoneTool) return;

    const point = mapEventPoint(event);
    if (point) {
      if (zoneShape === "free" && zoneTool !== "sanctuaries") {
        setVisibleLayers((current) => ({ ...current, [zoneTool]: true }));
        setFreeformDraft((current) =>
          current?.layer === zoneTool
            ? { ...current, points: [...current.points, point] }
            : { layer: zoneTool, points: [point] },
        );
      } else {
        setFreeformDraft(null);
        addCustomZone(zoneTool, point);
      }
    }
    event.preventDefault();
    event.stopPropagation();
  };

  const moveMapDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (moveZoneDrag(event)) return;

    const drag = mapDragRef.current;
    if (!drag) return;

    event.preventDefault();
    pendingPanRef.current = clampMapPan({
      x: drag.originX + event.clientX - drag.startX,
      y: drag.originY + event.clientY - drag.startY,
    });

    if (panRafRef.current === null) {
      panRafRef.current = window.requestAnimationFrame(() => {
        panRafRef.current = null;
        if (pendingPanRef.current) setMapPan(pendingPanRef.current);
      });
    }
  };

  const endMapDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (zoneDragRef.current) {
      zoneDragRef.current = null;
      savePresetLayers(mapLayersRef.current);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Pointer may already have been released by the browser.
      }
      return;
    }

    if (!mapDragRef.current) return;

    mapDragRef.current = null;
    setMapDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Pointer may already have been released by the browser.
    }
  };

  return (
    <main className={`${styles.shell} ${fullscreenMap ? styles.fullscreenShell : ""}`}>
      <section className={styles.mapCard} aria-label="Mapa Refugio Primitivo">
        <div className={styles.mapTitle}>Mapa de Refugio</div>
        <div className={styles.mapHud}>
          <div>
            <span>Isla activa</span>
            <strong>Mapa vivo</strong>
          </div>
          <div className={styles.mapPills} aria-label="Estado del mapa">
            <span>{mapMarkers.length} señales</span>
            <span>{liveFriendMarkerCount} amigos vivos</span>
            <span>{acceptedFriendCount} amigos</span>
            <span>{mapZoom.toFixed(2)}x</span>
            <span>{serverPopulationLabel(snapshot.server)}</span>
          </div>
        </div>

        <div className={styles.controls} aria-label="Controles del mapa">
          <button type="button" onClick={zoomIn} aria-label="Aumentar zoom">
            +
          </button>
          <button type="button" onClick={zoomOut} aria-label="Alejar zoom">
            -
          </button>
          <button type="button" onClick={centerMap} aria-label="Centrar mapa">
            0
          </button>
          <button type="button" onClick={toggleFullscreenMap} aria-label={fullscreenMap ? "Salir de pantalla completa" : "Pantalla completa"}>
            {fullscreenMap ? "↙" : "⛶"}
          </button>
        </div>

        <div className={styles.mapLegend} aria-label="Leyenda del mapa vivo">
          <span>
            <i className={styles.selfDot} />
            Tu dino {ownMarkerCount > 0 ? `(${ownMarkerCount})` : ""}
          </span>
          <span>
            <i className={styles.friendDot} />
            Amigos vivos {liveFriendMarkerCount > 0 ? `(${liveFriendMarkerCount})` : ""}
          </span>
          <a href="/amigos">
            {pendingFriendCount > 0 ? `${pendingFriendCount} pendientes` : "Agregar amigos"}
          </a>
        </div>

        {fullscreenMap ? (
          <button className={styles.menuReturn} type="button" onClick={toggleFullscreenMap}>
            Mostrar menu
          </button>
        ) : null}

        <div
          ref={mapStageRef}
          className={`${styles.mapStage} ${mapZoom > 1 ? styles.zoomed : ""} ${mapDragging ? styles.dragging : ""}`}
          onPointerDown={beginMapDrag}
          onPointerMove={moveMapDrag}
          onPointerUp={endMapDrag}
          onPointerCancel={endMapDrag}
          onLostPointerCapture={endMapDrag}
          onWheel={wheelZoom}
        >
          <div className={styles.mapLayer} style={{ transform: `translate3d(${mapPan.x}px, ${mapPan.y}px, 0) scale(${mapZoom})` }}>
            <img className={styles.mapImage} src="/oraculo/mapa-vivo-nuevo.png" alt="Mapa vivo" />

            {mapMarkers.map((player, index) => {
              const markerStyle = mapPoint(player.x, player.y);
              const relationClass = player.relation === "friend" ? styles.friend : styles.self;

              return (
                <PlayerMarker
                  key={`${player.id}-${index}`}
                  player={player}
                  markerStyle={markerStyle}
                  relationClass={relationClass}
                />
              );
            })}
          </div>
        </div>

      </section>
      <aside className={styles.bottomDock} aria-label="Dino vivo y progreso Prime">
        <div className={styles.liveCard}>
          <div className={styles.liveTitle}>
            <em>Dino vivo</em>
            <strong>{activeDino ? activeDino.name || "Dino activo" : "Sin dino activo"}</strong>
            <span>{activeDino ? activeDino.species || "Especie desconocida" : "Conecta Steam para ver tu posicion"}</span>
          </div>
          {activeDinoGif ? (
            <div className={styles.liveDinoStage}>
              <img key={activeDinoGif} src={activeDinoGif} alt="" />
            </div>
          ) : null}
          <div className={styles.statGrid}>
            {[
              ["Crecimiento", activeDino?.growth ?? -1],
              ["Salud", activeDino?.health ?? -1],
              ["Stamina", activeDino?.stamina ?? -1],
              ["Hambre", activeDino?.hunger ?? -1],
              ["Sed", activeDino?.thirst ?? -1],
            ].map(([label, value]) => {
              const percent = statPercent(Number(value));
              return (
                <span className={styles.statBarRow} key={String(label)}>
                  <em>
                    {label}
                    <b>{formatPercent(Number(value))}</b>
                  </em>
                  <i aria-hidden="true">
                    <strong style={{ width: `${percent}%` }} />
                  </i>
                </span>
              );
            })}
          </div>
          <div className={styles.primePanel}>
            <span>PRIME</span>
            <strong>{activeDino && activeDino.growth >= 75 ? "Ruta activa" : "Mision inicial"}</strong>
            <p>Completa dieta perfecta, sobrevive sin morir y sube crecimiento para desbloquear un dino mas fuerte.</p>
          </div>
          <a className={styles.friendMapLink} href="/amigos">
            Gestionar amigos de Steam
          </a>
        </div>
      </aside>
    </main>
  );
}
