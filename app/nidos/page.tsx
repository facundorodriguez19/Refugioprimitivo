"use client";

import React, { useState, useEffect } from "react";

type Nest = {
  id: string;
  species: string;
  coords: string;
  parent: string;
  slots: number;
  maxSlots: number;
  password?: string;
};

const initialNests: Nest[] = [
  { id: "n1", species: "Carnotaurus", coords: "X: -123000, Y: 245000", parent: "PredatorKing", slots: 2, maxSlots: 4 },
  { id: "n2", species: "Stegosaurus", coords: "X: 432000, Y: -89000", parent: "GaiaShield", slots: 1, maxSlots: 3, password: "si" },
  { id: "n3", species: "Deinosuchus", coords: "X: -54000, Y: 11000", parent: "SwampLord", slots: 3, maxSlots: 5 }
];

export default function NidosPage() {
  const [nests, setNests] = useState<Nest[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Form states
  const [species, setSpecies] = useState("Carnotaurus");
  const [coords, setCoords] = useState("");
  const [parent, setParent] = useState("");
  const [maxSlots, setMaxSlots] = useState(4);
  const [password, setPassword] = useState("");

  useEffect(() => {
    const saved = localStorage.getItem("oraculo:nests:v1");
    if (saved) {
      setNests(JSON.parse(saved));
    } else {
      setNests(initialNests);
      localStorage.setItem("oraculo:nests:v1", JSON.stringify(initialNests));
    }
  }, []);

  const saveNests = (newNests: Nest[]) => {
    setNests(newNests);
    localStorage.setItem("oraculo:nests:v1", JSON.stringify(newNests));
  };

  const handleCreateNest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coords || !parent) {
      alert("Por favor completa los campos de coordenadas y nombre.");
      return;
    }

    const newNest: Nest = {
      id: `nest_${Date.now()}`,
      species,
      coords,
      parent,
      slots: 0,
      maxSlots,
      password: password ? "si" : undefined
    };

    saveNests([newNest, ...nests]);
    setShowForm(false);
    setMessage(`¡Nido de ${species} publicado con éxito! Otros jugadores ya pueden postularse.`);

    // Reset fields
    setCoords("");
    setParent("");
    setPassword("");
  };

  const handleJoin = (nestId: string) => {
    const updated = nests.map(nest => {
      if (nest.id === nestId) {
        if (nest.slots >= nest.maxSlots) {
          alert("Este nido ya está lleno.");
          return nest;
        }
        setMessage(`¡Te has unido al nido de ${nest.species}! Conéctate al juego y espera la invitación de eclosión.`);
        return { ...nest, slots: nest.slots + 1 };
      }
      return nest;
    });
    saveNests(updated);
  };

  return (
    <div style={{ display: "grid", gap: "24px" }}>
      
      {/* HEADER */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <span className="kicker">Ecosistema de Crianza</span>
          <h2>Nidos Activos</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
            Busca nidos activos en el mapa para nacer como cría, o publica el tuyo para fundar tu propia manada.
          </p>
        </div>

        <button className="neon-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? "Cancelar Registro" : "Publicar Mi Nido"}
        </button>
      </div>

      {/* ALERT MESSAGE */}
      {message && (
        <div 
          className="glass-panel" 
          style={{
            borderColor: "var(--neon-cyan)",
            background: "rgba(0, 240, 200, 0.05)",
            padding: "16px",
            borderRadius: "8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <span style={{ fontWeight: "600", color: "var(--neon-cyan)" }}>
            ✓ {message}
          </span>
          <button 
            onClick={() => setMessage(null)}
            style={{ background: "none", border: "none", color: "#fff", cursor: "pointer", fontSize: "1.1rem" }}
          >
            ✕
          </button>
        </div>
      )}

      {/* CREATE NEST FORM */}
      {showForm && (
        <form onSubmit={handleCreateNest} className="glass-panel gold-border" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "16px" }}>
          <div className="form-group">
            <label className="form-label">Especie</label>
            <select className="form-control" value={species} onChange={(e) => setSpecies(e.target.value)}>
              <option value="Carnotaurus">Carnotaurus</option>
              <option value="Stegosaurus">Stegosaurus</option>
              <option value="Deinosuchus">Deinosuchus</option>
              <option value="Ceratosaurus">Ceratosaurus</option>
              <option value="Tenontosaurus">Tenontosaurus</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Coordenadas del Nido</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Ej: X: -102000, Y: 85000" 
              value={coords} 
              onChange={(e) => setCoords(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Nombre del Padre/Madre (Nick)</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Ej: RexMom" 
              value={parent} 
              onChange={(e) => setParent(e.target.value)} 
              required 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Plazas Máximas</label>
            <input 
              type="number" 
              className="form-control" 
              min="1" 
              max="8" 
              value={maxSlots} 
              onChange={(e) => setMaxSlots(parseInt(e.target.value))} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Clave de Acceso (Opcional)</label>
            <input 
              type="password" 
              className="form-control" 
              placeholder="En blanco para libre" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "10px" }}>
            <button type="button" className="neon-btn red" onClick={() => setShowForm(false)}>Cancelar</button>
            <button type="submit" className="neon-btn">Guardar y Publicar</button>
          </div>
        </form>
      )}

      {/* NEST LISTING */}
      <div className="glass-panel" style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", minWidth: "600px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid var(--border-gold)", color: "var(--neon-gold)" }}>
              <th style={{ padding: "12px 8px" }}>Especie</th>
              <th style={{ padding: "12px 8px" }}>Coordenadas</th>
              <th style={{ padding: "12px 8px" }}>Fundador</th>
              <th style={{ padding: "12px 8px" }}>Plazas Reservadas</th>
              <th style={{ padding: "12px 8px" }}>Tipo</th>
              <th style={{ padding: "12px 8px" }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {nests.map(nest => (
              <tr key={nest.id} style={{ borderBottom: "1px solid rgba(0,240,200,0.1)", transition: "background 0.3s ease" }}>
                <td style={{ padding: "14px 8px", fontWeight: "700" }}>{nest.species}</td>
                <td style={{ padding: "14px 8px", fontFamily: "monospace", fontSize: "0.85rem" }}>{nest.coords}</td>
                <td style={{ padding: "14px 8px" }}>{nest.parent}</td>
                <td style={{ padding: "14px 8px" }}>
                  <span style={{ color: nest.slots >= nest.maxSlots ? "var(--neon-red)" : "var(--neon-cyan)" }}>
                    {nest.slots} / {nest.maxSlots}
                  </span>
                </td>
                <td style={{ padding: "14px 8px" }}>
                  {nest.password ? <span style={{ color: "var(--neon-gold)" }}>🔒 Privado</span> : <span style={{ color: "var(--neon-cyan)" }}>🔓 Libre</span>}
                </td>
                <td style={{ padding: "14px 8px" }}>
                  <button 
                    className="neon-btn" 
                    style={{ padding: "6px 12px", fontSize: "0.75rem" }}
                    onClick={() => handleJoin(nest.id)}
                    disabled={nest.slots >= nest.maxSlots}
                  >
                    {nest.slots >= nest.maxSlots ? "Lleno" : "Unirse como Bebé"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

    </div>
  );
}
