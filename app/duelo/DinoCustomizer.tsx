"use client";

import DinoModel from "./DinoModel";
import type { DinoData } from "./dinoData";
import {
  patternOptions,
  randomSkin,
  type DinoPattern,
  type DinoSkin,
} from "./dinoCustomization";

type Props = {
  dino: DinoData;
  skin: DinoSkin;
  title: string;
  disabled?: boolean;
  onChange: (skin: DinoSkin) => void;
};

export default function DinoCustomizer({ dino, skin, title, disabled, onChange }: Props) {
  return (
    <section className="duel-customizer glass-panel">
      <div className="duel-section-title">
        <div>
          <span className="kicker">Paso 2</span>
          <h2>{title}</h2>
          <p>
            Ajusta colores y marcas del dinosaurio que vas a usar para publicar o aceptar batallas.
          </p>
        </div>
        <button className="neon-btn gold" type="button" onClick={() => onChange(randomSkin())} disabled={disabled}>
          Aleatorio
        </button>
      </div>

      <div className="duel-customizer-grid">
        <div className="duel-custom-preview">
          <DinoModel dino={dino} skin={skin} />
          <strong>{dino.name}</strong>
          <span>Modelo cosmetico</span>
          <small>Vista aplicada sobre asset de dino</small>
        </div>

        <div className="duel-custom-controls">
          <label>
            Color base
            <input
              type="color"
              value={skin.body}
              onChange={(event) => onChange({ ...skin, body: event.target.value })}
              disabled={disabled}
            />
          </label>
          <label>
            Panza
            <input
              type="color"
              value={skin.belly}
              onChange={(event) => onChange({ ...skin, belly: event.target.value })}
              disabled={disabled}
            />
          </label>
          <label>
            Marcas
            <input
              type="color"
              value={skin.accent}
              onChange={(event) => onChange({ ...skin, accent: event.target.value })}
              disabled={disabled}
            />
          </label>
          <label>
            Patron
            <select
              className="form-control"
              value={skin.pattern}
              onChange={(event) => onChange({ ...skin, pattern: event.target.value as DinoPattern })}
              disabled={disabled}
            >
              {patternOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
    </section>
  );
}
