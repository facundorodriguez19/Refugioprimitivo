import type { Metadata } from "next";
import { cookies } from "next/headers";
import Link from "next/link";
import "../oraculo-home.css";
import GarageActionsClient from "./GarageActionsClient";
import GarageInventoryClient from "./GarageInventoryClient";
import GarageOverviewClient from "./GarageOverviewClient";
import { ADMIN_SESSION_COOKIE, verifyAdminSessionToken } from "../../lib/oraculo-admin-auth";
import { getGaragePlayerData } from "../../lib/oraculo-garage-data";
import { PLAYER_SESSION_COOKIE, verifyPlayerSessionToken } from "../../lib/oraculo-player-auth";

export const metadata: Metadata = {
  title: "Mi Garaje | Refugio Primitivo",
  description: "Garaje privado de Refugio Primitivo.",
};

function steamLabel(steamId: string) {
  return steamId ? `Steam ${steamId.slice(-4)}` : "Steam";
}

const GARAGE_PREVIEW_MODE = true;

const previewGarage = {
  totals: {
    garageDinos: 0,
    wallets: 1,
    playerSkins: 0,
  },
  walletTotals: {
    currency: 128450,
    dinoTokens: 7,
    apexTokens: 2,
  },
  averages: {
    growth: 84,
    health: 91,
  },
  latestDinos: [],
  species: [],
  skinSamples: [
    { id: "skin-volcan", skinName: "Volcan Prime", species: "Tyrannosaurus Rex" },
    { id: "skin-jungla", skinName: "Jungla Oscura", species: "Omniraptor" },
    { id: "skin-rio", skinName: "Rio Profundo", species: "Deinosuchus" },
    { id: "skin-dorado", skinName: "Dorado Ancestral", species: "Stegosaurus" },
  ],
  cosmetics: [
    { id: "cos-carno-horns", name: "Cuernos Carmesi", type: "Cabeza", species: "Carnotaurus", status: "Equipado" },
    { id: "cos-rex-scar", name: "Cicatriz de Batalla", type: "Marca", species: "Tyrannosaurus Rex", status: "Disponible" },
    { id: "cos-omni-eyes", name: "Ojos Ambar", type: "Ojos", species: "Omniraptor", status: "Disponible" },
    { id: "cos-stego-plates", name: "Placas Doradas", type: "Detalle", species: "Stegosaurus", status: "Bloqueado" },
    { id: "cos-deino-scale", name: "Escamas de Rio", type: "Textura", species: "Deinosuchus", status: "Disponible" },
  ],
};

function GarageLoginGate() {
  return (
    <main className="garage-v2 garage-login-v2">
      <section className="garage-command garage-login-hero">
        <div>
          <span className="garage-kicker">Acceso privado</span>
          <h1>Garaje personal</h1>
          <p>
            Entra con Steam para ver solamente tus dinos guardados, tus tokens y tus cosmeticos. El inventario publico
            queda cerrado para otros jugadores.
          </p>
        </div>
        <div className="garage-session-card">
          <span>Cuenta requerida</span>
          <strong>Steam</strong>
          <a className="garage-primary-action" href="/api/auth/steam/login?next=/garaje">
            Conectar Steam
          </a>
        </div>
      </section>

      <section className="garage-login-grid">
        <div>
          <span>Privado</span>
          <strong>Solo tu SteamID64</strong>
          <p>No mostramos el garage completo fuera del panel interno.</p>
        </div>
        <div>
          <span>Inventario</span>
          <strong>Dinos, skins y tokens</strong>
          <p>Todo queda separado por cuenta para evitar mezclas de datos.</p>
        </div>
        <div>
          <span>Mapa</span>
          <strong>Listo para jugar</strong>
          <p>Desde aqui puedes saltar directo al mapa vivo cuando entres.</p>
        </div>
      </section>
    </main>
  );
}

export default async function GaragePage() {
  const cookieStore = await cookies();
  const playerSession = verifyPlayerSessionToken(cookieStore.get(PLAYER_SESSION_COOKIE)?.value);
  const adminSession = verifyAdminSessionToken(cookieStore.get(ADMIN_SESSION_COOKIE)?.value);
  const steamId = playerSession.ok ? playerSession.steamId : adminSession.ok ? adminSession.steamId : "";
  const previewMode = GARAGE_PREVIEW_MODE && !steamId;

  if (!steamId && !previewMode) return <GarageLoginGate />;

  const garage = previewMode ? previewGarage : getGaragePlayerData(steamId);
  const displaySteamId = previewMode ? "76561198000000000" : steamId;

  return (
    <main className="garage-v2">
      <section className="garage-command">
        <div>
          <span className="garage-kicker">Refugio Primitivo</span>
          <h1>Garaje personal</h1>
          <p>
            Tu zona privada para revisar dinos, balance, skins y estado general sin abrir herramientas de administracion.
          </p>
        </div>
        {!previewMode ? (
          <div className="garage-session-card">
            <span>Sesion activa</span>
            <strong>{steamLabel(displaySteamId)}</strong>
            <div className="garage-session-actions">
              <a href="/api/auth/steam/logout?next=/">Salir</a>
              <Link href="/mapa">Mapa</Link>
            </div>
          </div>
        ) : null}
      </section>

      {!previewMode ? (
        <div className="garage-action-strip">
          <GarageActionsClient />
        </div>
      ) : null}

      <GarageOverviewClient baseDinos={garage.latestDinos.length} />

      <section className="garage-content-grid">
        <GarageInventoryClient
          dinos={garage.latestDinos}
          skins={garage.skinSamples}
          cosmetics={previewMode ? previewGarage.cosmetics : []}
        />
      </section>
    </main>
  );
}
