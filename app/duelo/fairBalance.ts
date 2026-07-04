import type { DinoData } from "./dinoData";

const FAIR_STATS = {
  hp: 560,
  attack: 64,
  defense: 32,
  speed: 60,
  crit: 16,
  evasion: 16,
};

export function toFairDuelDino(dino: DinoData): DinoData {
  return {
    ...dino,
    ...FAIR_STATS,
    archetype: "Liga justa",
    special: {
      name: dino.special.name,
      description: "En apuesta justa todas las habilidades tienen el mismo poder y solo cambia la fantasia visual.",
      everyTurns: 3,
      damageMultiplier: 1.42,
    },
  };
}

export function getFairDinos(dinos: DinoData[]) {
  return dinos.map(toFairDuelDino);
}
