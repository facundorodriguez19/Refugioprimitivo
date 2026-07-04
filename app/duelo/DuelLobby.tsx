"use client";

import DinoModel from "./DinoModel";
import type { DinoSkin } from "./dinoCustomization";
import type { DinoData } from "./dinoData";

export type OpenDuel = {
  id: string;
  ownerId: string;
  ownerName: string;
  dinoId: string;
  dinoName: string;
  skin: DinoSkin;
  stake: number;
  createdAt: number;
};

type Props = {
  openDuels: OpenDuel[];
  localDino: DinoData;
  localPlayerId: string;
  localCoins: number;
  stake: number;
  message: string | null;
  disabled?: boolean;
  findDino: (id: string) => DinoData;
  onStakeChange: (stake: number) => void;
  onCreateChallenge: () => void;
  onAcceptChallenge: (duel: OpenDuel) => void;
  onCancelChallenge: (duel: OpenDuel) => void;
};

function formatTime(value: number) {
  return new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit" }).format(value);
}

export default function DuelLobby({
  openDuels,
  localDino,
  localPlayerId,
  localCoins,
  stake,
  message,
  disabled,
  findDino,
  onStakeChange,
  onCreateChallenge,
  onAcceptChallenge,
  onCancelChallenge,
}: Props) {
  return (
    <section className="duel-lobby glass-panel">
      <div className="duel-section-title">
        <div>
          <span className="kicker">Paso 3</span>
          <h2>Batallas publicadas</h2>
          <p>
            Publicas tu batalla con el dino elegido. Otro jugador la ve, apuesta la misma cantidad y entra con su propio dino.
          </p>
        </div>
      </div>

      <div className="duel-lobby-create">
        <div>
          <span>Tu dino activo</span>
          <strong>{localDino.name}</strong>
          <small>Saldo: {localCoins} monedas</small>
        </div>

        <label>
          Apuesta para publicar
          <input
            className="form-control"
            type="number"
            min="10"
            step="10"
            value={stake}
            disabled={disabled}
            onChange={(event) => onStakeChange(Number(event.target.value))}
          />
        </label>

        <div className="duel-pot">
          <span>Bote si alguien acepta</span>
          <strong>{stake * 2}</strong>
          <small>Tu apuesta queda bloqueada</small>
        </div>

        <button className="neon-btn" type="button" onClick={onCreateChallenge} disabled={disabled}>
          Publicar batalla
        </button>
      </div>

      {message ? <p className="duel-wager-message">{message}</p> : null}

      <div className="duel-open-list">
        {openDuels.length ? (
          openDuels.map((duel) => {
            const creator = findDino(duel.dinoId);
            const isMine = duel.ownerId === localPlayerId;
            const canAccept = !isMine && localCoins >= duel.stake;

            return (
              <article className={`duel-open-card ${isMine ? "is-mine" : ""}`} key={duel.id}>
                <DinoModel dino={creator} skin={duel.skin} compact />
                <div>
                  <span>{isMine ? "Publicada por ti" : `Publicado por ${duel.ownerName}`}</span>
                  <strong>{duel.dinoName}</strong>
                  <small>{formatTime(duel.createdAt)}</small>
                </div>
                <div className="duel-open-pot">
                  <span>Apuesta</span>
                  <strong>{duel.stake}</strong>
                  <small>Bote: {duel.stake * 2}</small>
                </div>
                <div className="duel-open-actions">
                  {isMine ? (
                    <button className="neon-btn gold" type="button" onClick={() => onCancelChallenge(duel)} disabled={disabled}>
                      Cancelar publicacion
                    </button>
                  ) : (
                    <button
                      className="neon-btn"
                      type="button"
                      onClick={() => onAcceptChallenge(duel)}
                      disabled={disabled || !canAccept}
                    >
                      Batallar con {localDino.name}
                    </button>
                  )}
                </div>
              </article>
            );
          })
        ) : (
          <div className="duel-open-empty">No hay batallas abiertas todavia. Publica una para que otro jugador entre.</div>
        )}
      </div>
    </section>
  );
}
