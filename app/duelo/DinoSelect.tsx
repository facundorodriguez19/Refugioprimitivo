"use client";

import DinoModel from "./DinoModel";
import type { DinoSkin } from "./dinoCustomization";
import type { DinoData } from "./dinoData";

type Props = {
  dinos: DinoData[];
  selectedId: string;
  skins: Record<string, DinoSkin>;
  disabled?: boolean;
  onSelect: (id: string) => void;
};

export default function DinoSelect({ dinos, selectedId, skins, disabled, onSelect }: Props) {
  return (
    <section className="duel-select">
      <div className="duel-section-title">
        <div>
          <span className="kicker">Paso 1</span>
          <h2>Elige tu dinosaurio</h2>
          <p>
            Este es tu dino para publicar una batalla o aceptar una batalla abierta de otro jugador.
          </p>
        </div>
      </div>

      <div className="duel-match-controls glass-panel">
        <label>
          Tu dinosaurio
          <select className="form-control" value={selectedId} onChange={(event) => onSelect(event.target.value)} disabled={disabled}>
            {dinos.map((dino) => (
              <option key={dino.id} value={dino.id}>
                {dino.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="duel-dino-grid">
        {dinos.map((dino) => {
          const selected = dino.id === selectedId;

          return (
            <button
              className={`duel-dino-card ${selected ? "is-selected" : ""}`}
              type="button"
              key={dino.id}
              onClick={() => onSelect(dino.id)}
              disabled={disabled}
            >
              <span className="duel-card-tags">{selected ? <em>Tu dino</em> : <em>Disponible</em>}</span>
              <DinoModel dino={dino} skin={skins[dino.id]} compact />
              <strong>{dino.name}</strong>
              <div className="duel-stat-grid">
                <span>Vida <b>{dino.hp}</b></span>
                <span>Ataque <b>{dino.attack}</b></span>
                <span>Defensa <b>{dino.defense}</b></span>
                <span>Velocidad <b>{dino.speed}</b></span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
