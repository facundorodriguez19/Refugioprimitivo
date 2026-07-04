"use client";

import type { BattleEvent, BattleResult, FighterSide } from "./battleEngine";
import DinoModel from "./DinoModel";
import type { DinoSkin } from "./dinoCustomization";
import type { DinoData } from "./dinoData";
import BattleLog from "./BattleLog";
import HealthBar from "./HealthBar";

type Props = {
  player: DinoData;
  enemy: DinoData;
  playerSkin: DinoSkin;
  enemySkin: DinoSkin;
  playerHp: number;
  enemyHp: number;
  battling: boolean;
  result: BattleResult | null;
  activeEvent: BattleEvent | null;
  logs: string[];
  onStart: () => void;
  onReset: () => void;
  startLabel?: string;
  startDisabled?: boolean;
};

function sideClass(side: FighterSide, activeEvent: BattleEvent | null) {
  if (!activeEvent) return "";
  if (activeEvent.actor === side && !activeEvent.isDodged) return "is-attacking";
  if (activeEvent.target === side && activeEvent.isDodged) return "is-dodging";
  if (activeEvent.target === side && activeEvent.damage > 0) return "is-hit";
  return "";
}

function eventLabel(event: BattleEvent | null) {
  if (!event) return "";
  if (event.isDodged) return "Esquiva";
  if (event.isSpecial) return event.specialName ?? "Habilidad";
  if (event.isCrit) return "Critico";
  return "Ataque";
}

export default function BattleArena({
  player,
  enemy,
  playerSkin,
  enemySkin,
  playerHp,
  enemyHp,
  battling,
  result,
  activeEvent,
  logs,
  onStart,
  onReset,
  startLabel = "Iniciar duelo",
  startDisabled = false,
}: Props) {
  return (
    <section className="duel-arena-wrap">
      <div className="duel-section-title">
        <div>
          <span className="kicker">Paso 4</span>
          <h2>Arena publicada</h2>
          <p>El combate comienza cuando aceptas una batalla publicada por otro jugador.</p>
        </div>
        <div className="duel-actions">
          <button className="neon-btn" type="button" onClick={onStart} disabled={battling || startDisabled}>
            {battling ? "Duelo en curso" : startLabel}
          </button>
          <button className="neon-btn gold" type="button" onClick={onReset} disabled={battling}>
            Reiniciar
          </button>
        </div>
      </div>

      <div className={`duel-arena glass-panel ${result ? "has-result" : ""}`}>
        <article className={`duel-fighter duel-player ${sideClass("player", activeEvent)}`}>
          <HealthBar label={player.name} current={playerHp} max={player.hp} side="player" />
          <div className="duel-fighter-stage">
            <DinoModel dino={player} skin={playerSkin} />
          </div>
          <div className="duel-fighter-meta">
            <strong>{player.name}</strong>
          </div>
        </article>

        <div className="duel-versus" aria-hidden="true">
          VS
        </div>

        <article className={`duel-fighter duel-enemy ${sideClass("enemy", activeEvent)}`}>
          <HealthBar label={enemy.name} current={enemyHp} max={enemy.hp} side="enemy" />
          <div className="duel-fighter-stage">
            <DinoModel dino={enemy} skin={enemySkin} />
          </div>
          <div className="duel-fighter-meta">
            <strong>{enemy.name}</strong>
          </div>
        </article>

        {activeEvent ? (
          <>
            <div className="duel-event-callout">{eventLabel(activeEvent)}</div>
            <div className="duel-float-text" data-side={activeEvent.target}>
              {activeEvent.isDodged ? "Esquiva" : `-${activeEvent.damage}`}
            </div>
          </>
        ) : null}

        {result ? (
          <div className={`duel-result ${result.winner === "player" ? "is-win" : "is-loss"}`}>
            <span>Ganador</span>
            <strong>{result.winnerName}</strong>
            <div className="duel-result-rewards">
              <span>
                <b>{result.coins}</b> bote
              </span>
              <span>
                <b>{result.turns}</b> turnos
              </span>
              <span>
                <b>Justa</b> liga
              </span>
            </div>
          </div>
        ) : null}
      </div>

      <BattleLog logs={logs} />
    </section>
  );
}
