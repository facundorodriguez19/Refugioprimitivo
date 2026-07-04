"use client";

import React, { useEffect, useRef, useState } from "react";

type Prize = {
  name: string;
  color: string;
  type: "coins" | "skin" | "dino" | "item" | "boost" | "ticket" | "nothing";
  value: number;
  weight: number;
};

const prizes: Prize[] = [
  { name: "Dino random 75% prime", color: "#00a8ff", type: "dino", value: 0, weight: 28 },
  { name: "Dieta perfecta", color: "#2fcf7f", type: "boost", value: 0, weight: 18 },
  { name: "Condicion prime", color: "#d79738", type: "boost", value: 0, weight: 14 },
  { name: "Skin basica 30 dias", color: "#a45cff", type: "skin", value: 0, weight: 14 },
  { name: "Respin", color: "#00f0c8", type: "ticket", value: 0, weight: 10 },
  { name: "Nada - casilla vacia", color: "#bb3f2b", type: "nothing", value: 0, weight: 8 },
  { name: "Nada - sin premio", color: "#7b2b23", type: "nothing", value: 0, weight: 6 },
  { name: "Skin legendaria o pseudo legendaria", color: "#7b3ff2", type: "skin", value: 0, weight: 3 },
  { name: "1 slot garaje", color: "#ffe08a", type: "item", value: 0, weight: 1 },
];

const totalWeight = prizes.reduce((total, prize) => total + prize.weight, 0);
const ROULETTE_EXTRA_SPINS_STORAGE_KEY = "oraculo:roulette-extra-spins:v1";

function prizeChance(prize: Prize) {
  const chance = (prize.weight / totalWeight) * 100;
  return `${chance.toFixed(chance < 10 ? 1 : 0)}%`;
}

function weightedPrizeIndex() {
  let roll = Math.random() * totalWeight;

  for (let index = 0; index < prizes.length; index += 1) {
    roll -= prizes[index].weight;
    if (roll <= 0) return index;
  }

  return prizes.length - 1;
}

export default function RuletaPage() {
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<Prize | null>(null);
  const [tickets, setTickets] = useState(0);
  const [message, setMessage] = useState<string | null>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const loadTickets = () => {
      const value = Number(window.localStorage.getItem(ROULETTE_EXTRA_SPINS_STORAGE_KEY) || "0");
      setTickets(Number.isFinite(value) ? Math.max(0, value) : 0);
    };

    loadTickets();
    window.addEventListener("oraculo_roulette_tickets_update", loadTickets);
    window.addEventListener("storage", loadTickets);
    return () => {
      window.removeEventListener("oraculo_roulette_tickets_update", loadTickets);
      window.removeEventListener("storage", loadTickets);
    };
  }, []);

  const spinWheel = () => {
    if (spinning) return;
    if (tickets <= 0) {
      setMessage("Compra una tirada en la tienda para poder usar la ruleta.");
      return;
    }

    const nextTickets = tickets - 1;
    setTickets(nextTickets);
    window.localStorage.setItem(ROULETTE_EXTRA_SPINS_STORAGE_KEY, String(nextTickets));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));

    setSpinning(true);
    setResult(null);
    setMessage(null);

    const prizeIndex = weightedPrizeIndex();
    const selectedPrize = prizes[prizeIndex];

    // Compute rotation: full turns (10 turns = 3600 deg) + offset for the selected slice
    // Slice angle is 360 / 8 = 45 degrees
    // We target the center of the slice, so we offset by (idx * 45) + 22.5
    // Note: CSS rotation turns clockwise, so we invert or align the marker.
    // The marker is on top (0 degrees).
    // Slices are laid out clockwise starting from top-right.
    const sliceAngle = 360 / prizes.length;
    // We want the selected slice to stop at the top arrow.
    // So the wheel needs to rotate such that the target slice is at 0 degrees.
    // Target rotation = 3600 (10 turns) - (prizeIndex * sliceAngle)
    const targetDeg = 3600 * 3 - (prizeIndex * sliceAngle) - (sliceAngle / 2);
    setRotation(targetDeg);

    setTimeout(() => {
      setSpinning(false);
      setResult(selectedPrize);
    }, 8600);
  };

  return (
    <div style={{ display: "grid", gap: "24px", placeItems: "center" }}>
      
      {/* HEADER */}
      <div style={{ textAlign: "center", width: "100%" }}>
        <span className="kicker">Suerte del refugio</span>
        <h2>Ruleta</h2>
        <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>Gira para intentar conseguir recompensas del servidor con probabilidades diferentes.</p>
      </div>

      <div style={{ display: "flex", gap: "40px", alignItems: "center", justifyContent: "center", flexWrap: "wrap", width: "100%", maxWidth: "900px" }}>
        
        {/* WHEEL CONTAINER */}
        <div style={{ position: "relative", width: "340px", height: "340px" }}>
          {/* Top Marker Arrow */}
          <div 
            style={{
              position: "absolute",
              top: "-15px",
              left: "50%",
              transform: "translateX(-50%)",
              width: "0",
              height: "0",
              borderLeft: "15px solid transparent",
              borderRight: "15px solid transparent",
              borderTop: "30px solid var(--neon-gold)",
              filter: "drop-shadow(var(--neon-gold-glow))",
              zIndex: 10
            }}
          />

          {/* Outer Ring */}
          <div 
            style={{
              width: "100%",
              height: "100%",
              borderRadius: "50%",
              border: "8px solid var(--neon-gold)",
              boxShadow: "0 0 30px rgba(215,151,56,0.3), inset 0 0 20px rgba(0,0,0,0.8)",
              background: "#010404",
              overflow: "hidden",
              position: "relative"
            }}
          >
            {/* Inner Wheel (Rotated) */}
            <div 
              ref={wheelRef}
              style={{
                width: "100%",
                height: "100%",
                borderRadius: "50%",
                position: "absolute",
                transition: spinning ? "transform 8.6s cubic-bezier(0.08, 0.68, 0.08, 1)" : "none",
                transform: `rotate(${rotation}deg)`
              }}
            >
              {prizes.map((prize, idx) => {
                const angle = 360 / prizes.length;
                const rotationDeg = idx * angle;
                const wedgeSkew = 90 - angle;
                const textRotation = 90 - angle / 2;
                return (
                  <div 
                    key={idx}
                    style={{
                      position: "absolute",
                      width: "50%",
                      height: "50%",
                      top: "0",
                      left: "50%",
                      transformOrigin: "0% 100%",
                      transform: `rotate(${rotationDeg}deg) skewY(-${wedgeSkew}deg)`,
                      background: prize.color,
                      borderLeft: "2px solid rgba(0,240,200,0.15)",
                      overflow: "hidden"
                    }}
                  >
                    {/* Prize Text Container */}
                    <div 
                      style={{
                        position: "absolute",
                        left: "20px",
                        bottom: "35px",
                        width: "100px",
                        textAlign: "center",
                        transform: `rotate(${textRotation}deg) skewY(${wedgeSkew}deg)`,
                        fontFamily: "var(--font-title)",
                        fontWeight: "700",
                        fontSize: "0.75rem",
                        color: "#fff",
                        textShadow: "0 2px 4px rgba(0,0,0,0.9)",
                        pointerEvents: "none"
                      }}
                    >
                      {prize.name}
                    </div>
                  </div>
                );
              })}
              
              {/* Central Cap */}
              <div 
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  width: "50px",
                  height: "50px",
                  borderRadius: "50%",
                  background: "#020505",
                  border: "4px solid var(--neon-gold)",
                  boxShadow: "0 0 10px rgba(0,0,0,0.8)",
                  zIndex: 5
                }}
              />
            </div>
          </div>
        </div>

        {/* CONTROLS & RESULT PANEL */}
        <div className="glass-panel gold-border" style={{ flex: 1, minWidth: "300px", display: "flex", flexDirection: "column", gap: "20px" }}>
          <div>
            <span className="kicker">Centro de Premios</span>
            <h3>Premios posibles</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginTop: "6px" }}>Cada premio tiene su propia probabilidad; el slot de garaje queda como premio raro.</p>
          </div>

          <div className="home-v5-roulette-ticket-bank">
            <span>Tiros disponibles</span>
            <strong>{tickets}</strong>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
            {prizes.map((prize) => (
              <span
                key={prize.name}
                style={{
                  border: "1px solid rgba(0, 240, 200, 0.18)",
                  borderRadius: "6px",
                  color: "#fff",
                  display: "grid",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  gap: "2px",
                  minHeight: "46px",
                  padding: "8px"
                }}
              >
                {prize.name}
                <small style={{ color: "var(--neon-gold)" }}>{prizeChance(prize)}</small>
              </span>
            ))}
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            <button
              className="neon-btn"
              style={{ width: "100%", animation: spinning ? "none" : "pulse 2s infinite" }}
              disabled={spinning || tickets <= 0}
              onClick={spinWheel}
            >
              {spinning ? "Girando..." : tickets > 0 ? "Usar tirada" : "Compra una tirada"}
            </button>
            {tickets <= 0 && !result ? (
              <p style={{ color: "var(--text-secondary)", fontSize: "0.86rem", margin: 0, textAlign: "center" }}>
                No tienes tiros disponibles. Compra una tirada en la tienda.
              </p>
            ) : null}
            {message ? <p style={{ color: "var(--neon-gold)", fontSize: "0.86rem", margin: 0, textAlign: "center" }}>{message}</p> : null}
          </div>

          {/* RESULT BOX */}
          {result && (
            <div 
              style={{
                marginTop: "10px",
                padding: "16px",
                borderRadius: "8px",
                background: "rgba(0, 240, 200, 0.08)",
                border: "1px solid var(--neon-cyan)",
                textAlign: "center",
                animation: "float 3s ease-in-out infinite alternate"
              }}
            >
              <h4 style={{ color: "var(--neon-cyan)", fontSize: "1.2rem", marginTop: "4px" }}>Resultado</h4>
              <p style={{ color: "#fff", fontWeight: "600", marginTop: "2px" }}>
                Has ganado: <span style={{ color: "var(--neon-gold)" }}>{result.name}</span>
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
