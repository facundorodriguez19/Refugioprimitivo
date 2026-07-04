import type { DinoData } from "./dinoData";

export type FighterSide = "player" | "enemy";

export type BattleFighter = DinoData & {
  side: FighterSide;
  currentHp: number;
  evasionBuff: number;
  evasionBuffTurns: number;
};

export type BattleEvent = {
  id: string;
  turn: number;
  actor: FighterSide;
  target: FighterSide;
  actorName: string;
  targetName: string;
  damage: number;
  actorHp: number;
  targetHp: number;
  isCrit: boolean;
  isDodged: boolean;
  isSpecial: boolean;
  specialName?: string;
  evasionBuff?: number;
  message: string;
};

export type BattleResult = {
  winner: FighterSide;
  winnerName: string;
  xp: number;
  coins: number;
  turns: number;
};

export type BattleSimulation = {
  openingLog: string[];
  events: BattleEvent[];
  result: BattleResult;
};

function clampChance(value: number) {
  return Math.min(70, Math.max(4, value));
}

function createFighter(dino: DinoData, side: FighterSide): BattleFighter {
  return {
    ...dino,
    side,
    currentHp: dino.hp,
    evasionBuff: 0,
    evasionBuffTurns: 0,
  };
}

function tickBuffs(fighter: BattleFighter) {
  if (fighter.evasionBuffTurns <= 0) return;
  fighter.evasionBuffTurns -= 1;
  if (fighter.evasionBuffTurns <= 0) fighter.evasionBuff = 0;
}

function rewardFor(winner: FighterSide, turns: number, enemy: DinoData) {
  if (winner !== "player") return { xp: 20, coins: 0 };

  const enemyThreat = Math.round((enemy.hp / 18 + enemy.attack + enemy.defense + enemy.speed / 2) / 10);
  return {
    xp: 55 + enemyThreat + Math.max(0, 14 - turns) * 3,
    coins: 40 + Math.floor(enemyThreat * 1.4) + Math.floor(Math.random() * 21),
  };
}

function rollDodge(actor: BattleFighter, target: BattleFighter) {
  const speedPressure = Math.max(-9, Math.min(9, (target.speed - actor.speed) / 7));
  const dodgeChance = clampChance(target.evasion + target.evasionBuff + speedPressure);
  return Math.random() * 100 < dodgeChance;
}

function rollDamage(actor: BattleFighter, target: BattleFighter, isSpecial: boolean) {
  const defensePierce = isSpecial ? actor.special.defensePierce ?? 0 : 0;
  const defense = Math.max(0, target.defense - defensePierce);
  const variance = 0.84 + Math.random() * 0.34;
  const base = Math.max(7, actor.attack * variance - defense * 0.58);
  const critChance = clampChance(actor.crit + (isSpecial ? actor.special.critBonus ?? 0 : 0));
  const isCrit = Math.random() * 100 < critChance;
  const specialMultiplier = isSpecial ? actor.special.damageMultiplier : 1;
  const critMultiplier = isCrit ? 1.65 : 1;

  return {
    damage: Math.round(base * specialMultiplier * critMultiplier),
    isCrit,
  };
}

function buildMessage(event: Omit<BattleEvent, "message">) {
  if (event.isDodged) {
    return `${event.targetName} esquiva a ${event.actorName} y deja pasar el golpe.`;
  }

  const opener = event.isSpecial ? event.specialName : event.isCrit ? "Golpe critico" : "Ataque";
  const critText = event.isCrit && !event.isSpecial ? " Critico." : event.isCrit ? " Tambien fue critico." : "";
  const buffText = event.evasionBuff ? ` ${event.actorName} queda con +${event.evasionBuff} evasion temporal.` : "";
  return `${opener}: ${event.actorName} golpea a ${event.targetName} por ${event.damage} de dano.${critText}${buffText}`;
}

function createEvent(actor: BattleFighter, target: BattleFighter, turn: number, eventNumber: number): BattleEvent {
  const isSpecial = turn % actor.special.everyTurns === 0;
  const isDodged = rollDodge(actor, target);
  const evasionBuff = isSpecial ? actor.special.evasionBuff ?? 0 : 0;

  if (isSpecial && evasionBuff > 0) {
    actor.evasionBuff = Math.max(actor.evasionBuff, evasionBuff);
    actor.evasionBuffTurns = 2;
  }

  if (isDodged) {
    const event: Omit<BattleEvent, "message"> = {
      id: `${turn}-${eventNumber}`,
      turn,
      actor: actor.side,
      target: target.side,
      actorName: actor.name,
      targetName: target.name,
      damage: 0,
      actorHp: actor.currentHp,
      targetHp: target.currentHp,
      isCrit: false,
      isDodged: true,
      isSpecial,
      specialName: isSpecial ? actor.special.name : undefined,
      evasionBuff: evasionBuff || undefined,
    };
    return { ...event, message: buildMessage(event) };
  }

  const rolled = rollDamage(actor, target, isSpecial);
  target.currentHp = Math.max(0, target.currentHp - rolled.damage);

  const event: Omit<BattleEvent, "message"> = {
    id: `${turn}-${eventNumber}`,
    turn,
    actor: actor.side,
    target: target.side,
    actorName: actor.name,
    targetName: target.name,
    damage: rolled.damage,
    actorHp: actor.currentHp,
    targetHp: target.currentHp,
    isCrit: rolled.isCrit,
    isDodged: false,
    isSpecial,
    specialName: isSpecial ? actor.special.name : undefined,
    evasionBuff: evasionBuff || undefined,
  };

  return { ...event, message: buildMessage(event) };
}

export function simulateBattle(playerDino: DinoData, enemyDino: DinoData): BattleSimulation {
  const player = createFighter(playerDino, "player");
  const enemy = createFighter(enemyDino, "enemy");
  const events: BattleEvent[] = [];
  let turn = 1;
  let eventNumber = 1;

  const playerFirst = player.speed === enemy.speed ? Math.random() >= 0.5 : player.speed > enemy.speed;
  const openingLog = [
    `${player.name} entra contra ${enemy.name}. El duelo queda en piloto automatico.`,
    `${playerFirst ? player.name : enemy.name} ataca primero por velocidad.`,
  ];

  while (player.currentHp > 0 && enemy.currentHp > 0 && turn <= 48) {
    const order = playerFirst ? [player, enemy] : [enemy, player];

    for (const actor of order) {
      const target = actor.side === "player" ? enemy : player;
      if (actor.currentHp <= 0 || target.currentHp <= 0) continue;
      events.push(createEvent(actor, target, turn, eventNumber));
      eventNumber += 1;
    }

    tickBuffs(player);
    tickBuffs(enemy);
    turn += 1;
  }

  if (player.currentHp === enemy.currentHp) {
    const tieBreaker = player.speed + player.defense >= enemy.speed + enemy.defense ? player : enemy;
    tieBreaker.currentHp = Math.max(1, tieBreaker.currentHp);
  }

  const winner = player.currentHp > enemy.currentHp ? player : enemy;
  const rewards = rewardFor(winner.side, turn - 1, enemyDino);

  return {
    openingLog,
    events,
    result: {
      winner: winner.side,
      winnerName: winner.name,
      xp: rewards.xp,
      coins: rewards.coins,
      turns: turn - 1,
    },
  };
}
