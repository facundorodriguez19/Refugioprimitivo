"use client";

import type { CSSProperties } from "react";
import type { DinoData } from "./dinoData";
import type { DinoSkin } from "./dinoCustomization";

type Props = {
  dino: DinoData;
  skin: DinoSkin;
  className?: string;
  compact?: boolean;
};

const duelAssets: Record<string, string> = {
  trex: "/oraculo/arkadia-skins/tyrannosaurus__default.png",
  raptor: "/oraculo/arkadia-skins/omniraptor__default.png",
  triceratops: "/oraculo/arkadia-skins/triceratops__default.png",
  carno: "/oraculo/arkadia-skins/carnotaurus__default.png",
  dilo: "/oraculo/arkadia-skins/dilophosaurus__default.png",
  pachy: "/oraculo/arkadia-skins/pachycephalosaurus__default.png",
  kentrosaurus: "/oraculo/arkadia-skins/kentrosaurus__default.png",
  gallimimus: "/oraculo/arkadia-skins/gallimimus__default.png",
  troodon: "/oraculo/arkadia-skins/troodon__default.png",
};

export default function DinoModel({ dino, skin, className = "", compact = false }: Props) {
  const asset = duelAssets[dino.id] ?? dino.image;

  return (
    <div
      className={`duel-model ${compact ? "is-compact" : ""} ${className}`}
      data-model={dino.modelKind}
      data-pattern={skin.pattern}
      style={{
        "--duel-skin-body": skin.body,
        "--duel-skin-belly": skin.belly,
        "--duel-skin-accent": skin.accent,
      } as CSSProperties}
    >
      <span className="duel-model-shadow" aria-hidden="true" />
      <img className="duel-model-img" src={asset} alt={dino.name} />
      <span className="duel-model-color" aria-hidden="true" />
      <span className="duel-model-markings" aria-hidden="true" />
    </div>
  );
}
