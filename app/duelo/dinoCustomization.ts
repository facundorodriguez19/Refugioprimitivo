export type DinoPattern = "none" | "stripes" | "spots" | "warpaint";
export type DinoAccessory = "none" | "boneMask" | "ironArmor" | "crestSpikes" | "warBanner";

export type DinoSkin = {
  body: string;
  belly: string;
  accent: string;
  pattern: DinoPattern;
  accessory: DinoAccessory;
};

export const patternOptions: Array<{ value: DinoPattern; label: string }> = [
  { value: "none", label: "Limpio" },
  { value: "stripes", label: "Rayas" },
  { value: "spots", label: "Manchas" },
  { value: "warpaint", label: "Pintura" },
];

export const accessoryOptions: Array<{ value: DinoAccessory; label: string }> = [
  { value: "none", label: "Sin accesorio" },
  { value: "boneMask", label: "Mascara de hueso" },
  { value: "ironArmor", label: "Armadura" },
  { value: "crestSpikes", label: "Puas" },
  { value: "warBanner", label: "Estandarte" },
];

export const defaultSkins: Record<string, DinoSkin> = {
  trex: { body: "#5f6f35", belly: "#b9a56b", accent: "#2f3921", pattern: "stripes", accessory: "boneMask" },
  raptor: { body: "#3e7d6f", belly: "#b9d1b5", accent: "#101f1f", pattern: "warpaint", accessory: "crestSpikes" },
  triceratops: { body: "#7a5d38", belly: "#d2b77a", accent: "#3f2d1e", pattern: "spots", accessory: "ironArmor" },
  carno: { body: "#7f3930", belly: "#c99a67", accent: "#f0d06b", pattern: "stripes", accessory: "crestSpikes" },
  dilo: { body: "#536f4a", belly: "#bdd18b", accent: "#ce7b2c", pattern: "warpaint", accessory: "none" },
  pachy: { body: "#6a6c7d", belly: "#c7c1a5", accent: "#f0d06b", pattern: "spots", accessory: "ironArmor" },
  gallimimus: { body: "#c28d45", belly: "#f0d5a0", accent: "#2d2f26", pattern: "stripes", accessory: "warBanner" },
  troodon: { body: "#3b385f", belly: "#9caad1", accent: "#d7f2ff", pattern: "warpaint", accessory: "boneMask" },
};

const randomPalettes: DinoSkin[] = [
  { body: "#315f4f", belly: "#afd6bc", accent: "#e3a019", pattern: "stripes", accessory: "crestSpikes" },
  { body: "#6d352d", belly: "#d4a46a", accent: "#fff0b0", pattern: "warpaint", accessory: "boneMask" },
  { body: "#3b4768", belly: "#a8b5d9", accent: "#00f0c8", pattern: "spots", accessory: "ironArmor" },
  { body: "#596d32", belly: "#c7bd7a", accent: "#1b2317", pattern: "stripes", accessory: "warBanner" },
  { body: "#835a82", belly: "#d8b7d5", accent: "#e3a019", pattern: "warpaint", accessory: "crestSpikes" },
];

export function getDefaultSkin(id: string): DinoSkin {
  return defaultSkins[id] ?? defaultSkins.trex;
}

export function createDefaultSkins() {
  return Object.fromEntries(Object.entries(defaultSkins).map(([id, skin]) => [id, { ...skin }])) as Record<string, DinoSkin>;
}

export function randomSkin() {
  const picked = randomPalettes[Math.floor(Math.random() * randomPalettes.length)];
  return { ...picked };
}
