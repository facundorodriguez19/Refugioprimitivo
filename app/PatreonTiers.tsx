"use client";

import Link from "next/link";

const patreonTiers = [
  {
    name: "Dino Bronce",
    price: "$5.00 / mes",
    color: "#b07c58",
    glow: "rgba(176, 124, 88, 0.4)",
    features: [
      "Rol exclusivo en Discord",
      "500 RefuCoins de bienvenida",
      "+1 ranura en tu Garaje",
      "Skin básica desbloqueable",
    ]
  },
  {
    name: "Dino Plata",
    price: "$10.00 / mes",
    color: "#c0c0c0",
    glow: "rgba(192, 192, 192, 0.4)",
    features: [
      "Rol destacado en Discord",
      "1,200 RefuCoins de bienvenida",
      "+3 ranuras en tu Garaje",
      "Multiplicador x1.2 de RefuCoins",
      "Skins categoría Especial",
    ]
  },
  {
    name: "Dino Oro (VIP)",
    price: "$20.00 / mes",
    color: "#d79738",
    glow: "rgba(215, 151, 56, 0.5)",
    features: [
      "Rol VIP supremo en Discord",
      "3,000 RefuCoins de bienvenida",
      "Ranuras ilimitadas en tu Garaje",
      "Multiplicador x1.5 de RefuCoins",
      "Acceso prioritario a eventos",
      "Skins categoría VIP exclusivas",
    ]
  }
];

export default function PatreonTiers() {
  return (
    <section style={{ display: "grid", gap: "20px" }}>
      <div style={{ textAlign: "center", marginBottom: "10px" }}>
        <span className="kicker">Apoya al Servidor</span>
        <h2>Beneficios de Patreon</h2>
        <p style={{ color: "var(--text-secondary)", maxWidth: "600px", margin: "8px auto 0" }}>
          Conviértete en Patrón para desbloquear ventajas exclusivas, obtener RefuCoins mensuales y expandir tu garaje privado de dinosaurios.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "25px" }}>
        {patreonTiers.map((tier, idx) => (
          <div
            key={idx}
            className="glass-panel gold-border patreon-card"
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              position: "relative",
              overflow: "hidden",
              borderTop: `4px solid ${tier.color}`,
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-6px)";
              e.currentTarget.style.boxShadow = `0 20px 40px ${tier.glow}`;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow = "0 15px 40px rgba(0,0,0,0.5)";
            }}
          >
            <div>
              <h3 style={{ color: tier.color, marginBottom: "5px" }}>{tier.name}</h3>
              <div style={{ fontSize: "1.75rem", fontWeight: "800", fontFamily: "var(--font-title)", marginBottom: "20px" }}>
                {tier.price}
              </div>
              <ul style={{ listStyle: "none", display: "grid", gap: "12px", marginBottom: "30px" }}>
                {tier.features.map((feat, fIdx) => (
                  <li key={fIdx} style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.95rem" }}>
                    <span style={{ color: "var(--neon-cyan)" }}>✔</span>
                    <span style={{ color: "var(--text-secondary)" }}>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href="https://www.patreon.com"
              target="_blank"
              className="neon-btn gold"
              style={{ width: "100%", borderColor: tier.color, color: tier.color }}
            >
              Suscribirse Rango
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
