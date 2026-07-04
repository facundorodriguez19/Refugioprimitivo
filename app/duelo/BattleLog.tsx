"use client";

import { useEffect, useRef } from "react";

type Props = {
  logs: string[];
};

export default function BattleLog({ logs }: Props) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [logs]);

  return (
    <section className="duel-log glass-panel" aria-label="Registro de combate">
      <div className="duel-panel-heading">
        <span className="kicker">Narrador</span>
        <h2>Log de combate</h2>
      </div>
      <div className="duel-log-list" aria-live="polite">
        {logs.length ? (
          logs.map((log, index) => (
            <p className="battle-log-entry" key={`${log}-${index}`}>
              {log}
            </p>
          ))
        ) : (
          <p className="battle-log-entry">Elige tu dino y acepta una batalla publicada para iniciar la arena.</p>
        )}
        <div ref={endRef} />
      </div>
    </section>
  );
}
