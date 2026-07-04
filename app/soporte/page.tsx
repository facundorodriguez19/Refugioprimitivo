"use client";

import React, { useEffect, useState } from "react";

type FAQItem = {
  q: string;
  a: string;
};

const faqs: FAQItem[] = [
  { q: "Como recupero un dinosaurio del Garaje?", a: "Conectate con Steam. Ve a Garaje y usa la accion de reusar cuando este disponible. Tu dinosaurio queda listo para volver al servidor segun las reglas internas." },
  { q: "Que son las RefuCoins y como las consigo?", a: "RefuCoins es la moneda interna de Refugio Primitivo. Puedes ganarla con misiones, ruleta, eventos, duelos y beneficios de Patreon." },
  { q: "Tuve un bug de desconexion y mi dinosaurio murio, que hago?", a: "Abre un ticket en la categoria Dino Perdido por Bug. El equipo revisara registros, horarios y pruebas antes de decidir una reposicion." },
  { q: "Como aplico mis skins compradas?", a: "Las skins ganadas o compradas aparecen en tu garaje. Desde ahi puedes revisar la skin exacta y solicitar su aplicacion cuando corresponda." },
  { q: "Que datos debo poner en un ticket?", a: "Incluye SteamID64, especie del dino, hora aproximada, zona del mapa y una descripcion corta de lo ocurrido." },
  { q: "Cuanto tarda una respuesta de soporte?", a: "Normalmente se revisa por orden de llegada. Los casos con pruebas claras y SteamID correcto se resuelven mas rapido." },
  { q: "Donde consulto compras o Patreon?", a: "Crea un ticket en Error de Compra o Donacion e indica el rango, fecha de pago y cuenta Steam vinculada." },
];

export default function SoportePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Dino Perdido por Bug");
  const [desc, setDesc] = useState("");
  const [steamId, setSteamId] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const patreon = params.get("patreon");
    if (!patreon) return;

    setCategory("Error de Compra o Donacion");
    setSubject(`Activacion Patreon ${patreon}`);
    setDesc(`Ya pague el rango Patreon ${patreon}. Solicito activacion de beneficios y slots de garaje cuando administracion confirme el pago.`);
  }, []);

  const handleCreateTicket = (event: React.FormEvent) => {
    event.preventDefault();
    if (!subject || !desc || !steamId) {
      alert("Por favor completa todos los campos para enviar tu consulta.");
      return;
    }

    const newTicket = {
      id: `ticket_${Date.now()}`,
      subject,
      category,
      desc,
      steamId,
      status: "Abierto",
      createdAt: new Date().toLocaleDateString("es-ES", { hour: "2-digit", minute: "2-digit" }),
      replies: [],
    };

    const savedTickets = JSON.parse(localStorage.getItem("oraculo:tickets:v1") || "[]");
    localStorage.setItem("oraculo:tickets:v1", JSON.stringify([newTicket, ...savedTickets]));
    setMessage("Ticket de soporte creado con exito. Un administrador lo revisara a la brevedad.");
    setSubject("");
    setDesc("");
    setSteamId("");
  };

  return (
    <div className="support-page-grid">
      <div className="support-column">
        <div>
          <span className="kicker">Preguntas frecuentes</span>
          <h2>Centro de Ayuda</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
            Revisa estas respuestas rapidas antes de iniciar un ticket formal.
          </p>
        </div>

        <div className="glass-panel support-faq-list">
          {faqs.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <div key={faq.q} className="accordion-item">
                <button
                  type="button"
                  className="accordion-header support-faq-button"
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  style={{ color: isOpen ? "var(--neon-cyan)" : "inherit" }}
                >
                  <span>{faq.q}</span>
                  <span>{isOpen ? "▲" : "▼"}</span>
                </button>
                {isOpen ? <div className="accordion-body">{faq.a}</div> : null}
              </div>
            );
          })}
        </div>
      </div>

      <div className="support-column">
        <div>
          <span className="kicker">Soporte Tecnico</span>
          <h2>Crear un Ticket</h2>
          <p style={{ color: "var(--text-secondary)", marginTop: "4px" }}>
            Si tienes un problema con tu cuenta, dinosaurios o compras, envianos los detalles.
          </p>
        </div>

        {message ? (
          <div className="glass-panel gold-border support-success">
            <strong>OK</strong>
            <p>{message}</p>
            <button className="neon-btn gold" type="button" onClick={() => setMessage(null)}>
              Crear otro ticket
            </button>
          </div>
        ) : (
          <form onSubmit={handleCreateTicket} className="glass-panel gold-border support-ticket-form">
            <div className="form-group">
              <label className="form-label">Asunto / Resumen</label>
              <input
                type="text"
                className="form-control"
                placeholder="Ej: Perdida de Stego por bug de terreno"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Categoria del Incidente</label>
              <select className="form-control" value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="Dino Perdido por Bug">Dino Perdido por Bug</option>
                <option value="Fallo de Carga de Skin">Fallo de Carga de Skin</option>
                <option value="Reportar Jugador / Toxicos">Reportar Jugador / Toxicos</option>
                <option value="Error de Compra o Donacion">Error de Compra o Donacion</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Tu Steam ID de 17 digitos</label>
              <input
                type="text"
                className="form-control"
                placeholder="76561198XXXXXXXXX"
                maxLength={17}
                value={steamId}
                onChange={(event) => setSteamId(event.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Descripcion detallada de los hechos</label>
              <textarea
                className="form-control"
                rows={4}
                placeholder="Explica que ocurrio exactamente, con coordenadas o marcas de tiempo si las tienes."
                value={desc}
                onChange={(event) => setDesc(event.target.value)}
                required
              />
            </div>

            <button type="submit" className="neon-btn support-submit">
              Enviar Ticket de Soporte
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
