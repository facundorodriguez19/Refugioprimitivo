"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";

const PATREON_URL = "https://www.patreon.com/cw/REFUGIOPRIMITIVO";

type DiscordStatus = {
  linked: boolean;
  user: null | {
    id: string;
    username: string;
    globalName: string;
  };
};

type PatreonDiscordGateProps = {
  tier: string;
  className?: string;
  children?: ReactNode;
};

export default function PatreonDiscordGate({ tier, className, children = "Elegir rango" }: PatreonDiscordGateProps) {
  const [open, setOpen] = useState(false);
  const [linked, setLinked] = useState(false);
  const [discordUser, setDiscordUser] = useState("");
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!open) return;

    let alive = true;
    setChecking(true);
    fetch("/api/auth/discord/status", { cache: "no-store" })
      .then((response) => response.json() as Promise<DiscordStatus>)
      .then((status) => {
        if (!alive) return;
        setLinked(status.linked);
        setDiscordUser(status.user?.globalName || status.user?.username || "");
      })
      .catch(() => {
        if (!alive) return;
        setLinked(false);
        setDiscordUser("");
      })
      .finally(() => {
        if (alive) setChecking(false);
      });

    return () => {
      alive = false;
    };
  }, [open]);

  function continueToPatreon() {
    window.location.href = PATREON_URL;
  }

  function handleDiscordAction() {
    if (linked) {
      continueToPatreon();
      return;
    }

    window.location.href = `/api/auth/discord/login?patreon=1&tier=${encodeURIComponent(tier)}`;
  }

  return (
    <>
      <button className={className || "patron-choose-link"} type="button" onClick={() => setOpen(true)}>
        {children}
      </button>

      {open ? (
        <div className="patron-discord-modal" role="dialog" aria-modal="true" aria-label={`Discord para Patreon ${tier}`}>
          <button className="patron-discord-backdrop" type="button" aria-label="Cerrar" onClick={() => setOpen(false)} />
          <section className="patron-discord-panel">
            <button className="patron-discord-close" type="button" onClick={() => setOpen(false)}>
              Cerrar
            </button>
            <img src="/oraculo/rp-server-emblem-round.webp" alt="" aria-hidden="true" />
            <span>Discord requerido</span>
            <h2>{tier}</h2>
            <p>
              Logeate con Discord antes de continuar a Patreon. Asi despues administracion puede confirmar tu rango y
              activar los beneficios correctos.
            </p>
            {linked ? (
              <div className="patron-discord-status">
                <strong>Discord vinculado</strong>
                <small>{discordUser || "Cuenta lista"}</small>
              </div>
            ) : null}
            <button className="patron-discord-login" type="button" disabled={checking} onClick={handleDiscordAction}>
              {checking ? "Revisando Discord..." : linked ? "Continuar a Patreon" : "Logear con Discord"}
            </button>
          </section>
        </div>
      ) : null}
    </>
  );
}
