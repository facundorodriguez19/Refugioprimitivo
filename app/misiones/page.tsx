"use client";

import { useEffect, useState } from "react";

type QuestType = "diaria" | "semanal";
type QuestFilter = "todas" | QuestType;

type Quest = {
  id: string;
  title: string;
  desc: string;
  type: QuestType;
  progress: number;
  target: number;
  reward: number;
  claimed: boolean;
};

const initialQuests: Quest[] = [
  { id: "q1", title: "Rastro de Ciervos", desc: "Mata 4 ciervos sin morir durante la jornada.", type: "diaria", progress: 2, target: 4, reward: 180, claimed: false },
  { id: "q2", title: "Colmillos en la Selva", desc: "Mata 3 jabalies y vuelve con vida.", type: "diaria", progress: 1, target: 3, reward: 180, claimed: false },
  { id: "q3", title: "Sed Controlada", desc: "Bebe 5 veces sin morir entre cada toma.", type: "diaria", progress: 3, target: 5, reward: 160, claimed: false },
  { id: "q4", title: "Ruta del Explorador", desc: "Visita 3 zonas marcadas del mapa activo.", type: "diaria", progress: 1, target: 3, reward: 220, claimed: false },
  { id: "q5", title: "Ascenso a Prime", desc: "Sube 2 dinosaurios a Prime durante la semana.", type: "semanal", progress: 0, target: 2, reward: 900, claimed: false },
  { id: "q6", title: "Manada Activa", desc: "Completa 10 objetivos con tu grupo durante la semana.", type: "semanal", progress: 4, target: 10, reward: 700, claimed: false },
  { id: "q7", title: "Veterano del Refugio", desc: "Juega 8 horas acumuladas durante la semana.", type: "semanal", progress: 3, target: 8, reward: 650, claimed: false },
];

const filterOptions: { id: QuestFilter; label: string }[] = [
  { id: "todas", label: "Todas" },
  { id: "diaria", label: "Diarias" },
  { id: "semanal", label: "Semanales" },
];

function rewardLabel(value: number) {
  return new Intl.NumberFormat("es-AR").format(value);
}

export default function MisionesPage() {
  const [quests, setQuests] = useState<Quest[]>([]);
  const [filter, setFilter] = useState<QuestFilter>("todas");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("oraculo:quests:v2");
    if (saved) {
      setQuests(JSON.parse(saved));
      return;
    }

    setQuests(initialQuests);
    localStorage.setItem("oraculo:quests:v2", JSON.stringify(initialQuests));
  }, []);

  const handleClaim = (questId: string) => {
    const updated = quests.map((quest) => {
      if (quest.id === questId && quest.progress >= quest.target && !quest.claimed) {
        const currentCoins = parseInt(localStorage.getItem("refucoins") || "1000", 10);
        const nextCoins = currentCoins + quest.reward;
        localStorage.setItem("refucoins", String(nextCoins));
        window.dispatchEvent(new Event("refucoins_update"));
        setMessage(`Recompensa cobrada: +${rewardLabel(quest.reward)} RefuCoins.`);
        return { ...quest, claimed: true };
      }

      return quest;
    });

    setQuests(updated);
    localStorage.setItem("oraculo:quests:v2", JSON.stringify(updated));
  };

  const handleReset = () => {
    setQuests(initialQuests);
    localStorage.setItem("oraculo:quests:v2", JSON.stringify(initialQuests));
    setMessage("Misiones reiniciadas para simular el nuevo ciclo.");
  };

  const visibleQuests = quests.filter((quest) => filter === "todas" || quest.type === filter);

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <span className="kicker">Contratos del Refugio</span>
          <h2>Misiones activas</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
            Completa objetivos diarios y semanales dentro del juego para obtener RefuCoins.
          </p>
        </div>

        <button className="neon-btn gold" style={{ padding: "8px 16px", fontSize: "0.8rem" }} onClick={handleReset}>
          Reiniciar ciclo (Demo)
        </button>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }} aria-label="Filtrar misiones">
        {filterOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`neon-btn ${filter === option.id ? "" : "gold"}`}
            style={{ minWidth: "112px", padding: "8px 14px", opacity: filter === option.id ? 1 : 0.72 }}
            onClick={() => setFilter(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>

      {message ? (
        <div
          className="glass-panel"
          style={{
            borderColor: "var(--neon-cyan)",
            background: "rgba(0, 240, 200, 0.05)",
            padding: "16px",
            borderRadius: "8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <span style={{ fontWeight: 600, color: "var(--neon-cyan)" }}>✓ {message}</span>
          <button
            onClick={() => setMessage(null)}
            style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "1.1rem" }}
          >
            X
          </button>
        </div>
      ) : null}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: "20px" }}>
        {visibleQuests.map((quest) => {
          const isCompleted = quest.progress >= quest.target;
          const percent = Math.min(100, Math.round((quest.progress / quest.target) * 100));

          return (
            <div
              key={quest.id}
              className="glass-panel gold-border"
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                gap: "20px",
                borderTop: isCompleted && !quest.claimed ? "4px solid var(--neon-cyan)" : "1px solid var(--border-cyan)",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "8px" }}>
                  <h3 style={{ fontSize: "1.2rem", color: "#fff" }}>
                    <span
                      style={{
                        display: "inline-block",
                        marginRight: "8px",
                        border: "1px solid rgba(216, 183, 109, 0.45)",
                        borderRadius: "999px",
                        color: "var(--neon-gold)",
                        fontSize: "0.68rem",
                        fontWeight: 950,
                        letterSpacing: "0.08em",
                        padding: "3px 7px",
                        textTransform: "uppercase",
                      }}
                    >
                      {quest.type}
                    </span>
                    {quest.title}
                  </h3>
                  <div style={{ whiteSpace: "nowrap", fontSize: "0.85rem", color: "var(--neon-gold)", fontWeight: 700 }}>
                    +{rewardLabel(quest.reward)} RC
                  </div>
                </div>

                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.4, marginBottom: "16px" }}>
                  {quest.desc}
                </p>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "4px" }}>
                  <span>Progreso</span>
                  <span>{quest.progress} / {quest.target} ({percent}%)</span>
                </div>
                <div style={{ width: "100%", height: "8px", background: "rgba(0,0,0,0.5)", borderRadius: "4px", overflow: "hidden", border: "1px solid rgba(0,240,200,0.1)" }}>
                  <div
                    style={{
                      width: `${percent}%`,
                      height: "100%",
                      background: isCompleted ? "var(--neon-cyan)" : "var(--neon-gold)",
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
              </div>

              <div>
                {quest.claimed ? (
                  <button className="neon-btn" style={{ width: "100%", opacity: 0.5, cursor: "not-allowed" }} disabled>
                    Reclamada ✓
                  </button>
                ) : isCompleted ? (
                  <button className="neon-btn" style={{ width: "100%" }} onClick={() => handleClaim(quest.id)}>
                    Reclamar recompensa
                  </button>
                ) : (
                  <button className="neon-btn gold" style={{ width: "100%", opacity: 0.5, cursor: "not-allowed" }} disabled>
                    En progreso
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {!visibleQuests.length ? (
          <div className="glass-panel" style={{ padding: "20px", color: "var(--text-secondary)" }}>
            No hay misiones para este filtro.
          </div>
        ) : null}
      </div>
    </div>
  );
}
