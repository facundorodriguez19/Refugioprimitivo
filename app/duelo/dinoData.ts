export type DinoSpecial = {
  name: string;
  description: string;
  everyTurns: number;
  damageMultiplier: number;
  defensePierce?: number;
  critBonus?: number;
  evasionBuff?: number;
};

export type DinoModelKind =
  | "largeTheropod"
  | "swiftTheropod"
  | "hornedTheropod"
  | "frilledTheropod"
  | "ceratopsian"
  | "domeHead"
  | "runner";

export type DinoData = {
  id: string;
  name: string;
  archetype: string;
  modelKind: DinoModelKind;
  image: string;
  hp: number;
  attack: number;
  defense: number;
  speed: number;
  crit: number;
  evasion: number;
  special: DinoSpecial;
};

export const dinos: DinoData[] = [
  {
    id: "trex",
    name: "T-Rex",
    archetype: "Apex pesado",
    modelKind: "largeTheropod",
    image: "/oraculo/arkadia-skins/tyrannosaurus__default.png",
    hp: 720,
    attack: 92,
    defense: 34,
    speed: 42,
    crit: 18,
    evasion: 6,
    special: {
      name: "Mordida titana",
      description: "Cada 4 turnos perfora defensa y causa un golpe brutal.",
      everyTurns: 4,
      damageMultiplier: 1.75,
      defensePierce: 20,
    },
  },
  {
    id: "raptor",
    name: "Raptor",
    archetype: "Asesino veloz",
    modelKind: "swiftTheropod",
    image: "/oraculo/arkadia-skins/omniraptor__default.png",
    hp: 430,
    attack: 58,
    defense: 18,
    speed: 88,
    crit: 24,
    evasion: 20,
    special: {
      name: "Ataque de manada",
      description: "Cada 3 turnos golpea con bonus de critico y queda mas evasivo.",
      everyTurns: 3,
      damageMultiplier: 1.52,
      critBonus: 12,
      evasionBuff: 6,
    },
  },
  {
    id: "triceratops",
    name: "Triceratops",
    archetype: "Tanque de carga",
    modelKind: "ceratopsian",
    image: "/oraculo/arkadia-skins/triceratops__default.png",
    hp: 680,
    attack: 66,
    defense: 52,
    speed: 34,
    crit: 10,
    evasion: 7,
    special: {
      name: "Carga frontal",
      description: "Cada 4 turnos embiste, ignora defensa y pega con peso.",
      everyTurns: 4,
      damageMultiplier: 1.55,
      defensePierce: 18,
    },
  },
  {
    id: "carno",
    name: "Carno",
    archetype: "Berserker",
    modelKind: "hornedTheropod",
    image: "/oraculo/arkadia-skins/carnotaurus__default.png",
    hp: 560,
    attack: 74,
    defense: 28,
    speed: 68,
    crit: 20,
    evasion: 12,
    special: {
      name: "Cornada salvaje",
      description: "Cada 3 turnos busca un golpe pesado con chance alta de critico.",
      everyTurns: 3,
      damageMultiplier: 1.62,
      defensePierce: 8,
      critBonus: 8,
    },
  },
  {
    id: "dilo",
    name: "Dilo",
    archetype: "Hostigador",
    modelKind: "frilledTheropod",
    image: "/oraculo/arkadia-skins/dilophosaurus__default.png",
    hp: 420,
    attack: 54,
    defense: 20,
    speed: 76,
    crit: 16,
    evasion: 24,
    special: {
      name: "Veneno cegador",
      description: "Cada 3 turnos ataca y sube su evasion para el contraataque.",
      everyTurns: 3,
      damageMultiplier: 1.36,
      evasionBuff: 10,
    },
  },
  {
    id: "pachy",
    name: "Pachy",
    archetype: "Duelista",
    modelKind: "domeHead",
    image: "/oraculo/arkadia-skins/pachycephalosaurus__default.png",
    hp: 500,
    attack: 60,
    defense: 40,
    speed: 58,
    crit: 14,
    evasion: 14,
    special: {
      name: "Cabezazo seco",
      description: "Cada 3 turnos rompe postura e ignora parte de la defensa.",
      everyTurns: 3,
      damageMultiplier: 1.48,
      defensePierce: 12,
    },
  },
  {
    id: "gallimimus",
    name: "Gallimimus",
    archetype: "Corredor evasivo",
    modelKind: "runner",
    image: "/oraculo/arkadia-skins/gallimimus__default.png",
    hp: 360,
    attack: 42,
    defense: 14,
    speed: 104,
    crit: 17,
    evasion: 32,
    special: {
      name: "Carrera imposible",
      description: "Cada 2 turnos hace un golpe rapido y se vuelve dificil de alcanzar.",
      everyTurns: 2,
      damageMultiplier: 1.28,
      evasionBuff: 12,
    },
  },
  {
    id: "troodon",
    name: "Troodon",
    archetype: "Critico nocturno",
    modelKind: "swiftTheropod",
    image: "/oraculo/arkadia-skins/troodon__default.png",
    hp: 390,
    attack: 50,
    defense: 16,
    speed: 92,
    crit: 28,
    evasion: 26,
    special: {
      name: "Picadura nocturna",
      description: "Cada 3 turnos busca puntos debiles con gran bonus de critico.",
      everyTurns: 3,
      damageMultiplier: 1.44,
      critBonus: 18,
      evasionBuff: 4,
    },
  },
  {
    id: "kentrosaurus",
    name: "Kentrosaurus",
    archetype: "Muro espinoso",
    modelKind: "ceratopsian",
    image: "/oraculo/arkadia-skins/kentrosaurus__default.png",
    hp: 620,
    attack: 58,
    defense: 58,
    speed: 36,
    crit: 9,
    evasion: 8,
    special: {
      name: "Muro de puas",
      description: "Cada 4 turnos contraataca con sus espinas e ignora parte de la defensa.",
      everyTurns: 4,
      damageMultiplier: 1.46,
      defensePierce: 14,
    },
  },
];
