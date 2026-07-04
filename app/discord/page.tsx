"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import styles from "./discord.module.css";

type DiscordStatus = {
  linked: boolean;
  user: null | {
    id: string;
    username: string;
    globalName: string;
  };
};

const DISCORD_INVITE = "https://discord.com/invite/refugioprimitivo";

export default function DiscordPage() {
  const [linked, setLinked] = useState(false);
  const [discordUser, setDiscordUser] = useState("");
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;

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
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroMedia} aria-hidden="true">
          <img src="/oraculo/rp-jungle-outpost.webp" alt="" />
        </div>
        <div className={styles.heroCopy}>
          <span>Comunidad oficial</span>
          <h1>Discord Refugio Primitivo</h1>
          <p>
            Entra al servidor para avisos, soporte, rangos y beneficios. Vincula tu cuenta para que el panel pueda reconocer tu Discord.
          </p>
          <div className={styles.actions}>
            <a href={DISCORD_INVITE} target="_blank" rel="noreferrer">
              Entrar al Discord
            </a>
            {linked ? (
              <a className={styles.secondaryAction} href="/api/auth/discord/logout?next=/discord">
                Desvincular
              </a>
            ) : (
              <a className={styles.secondaryAction} href="/api/auth/discord/login?next=/discord">
                {checking ? "Revisando..." : "Vincular cuenta"}
              </a>
            )}
          </div>
        </div>
        <aside className={styles.statusPanel} aria-label="Estado de vinculacion Discord">
          <strong>{linked ? "Vinculado" : checking ? "Revisando" : "Sin vincular"}</strong>
          <span>{linked ? discordUser || "Discord conectado" : "OAuth Discord"}</span>
          <p>{linked ? "Tu cuenta ya puede recibir roles y beneficios sincronizados." : "Conecta Discord para activar roles y soporte asociado a tu cuenta."}</p>
        </aside>
      </section>

      <section className={styles.grid} aria-label="Beneficios Discord">
        <article>
          <span>Roles</span>
          <strong>Rangos sincronizados</strong>
          <p>La vinculacion prepara la cuenta para roles de donador, soporte y permisos del servidor.</p>
        </article>
        <article>
          <span>Soporte</span>
          <strong>Identidad clara</strong>
          <p>Administracion puede reconocer tu Steam y Discord cuando necesites ayuda.</p>
        </article>
        <article>
          <span>Mapa</span>
          <strong>Juega con tu grupo</strong>
          <p>Combinalo con amigos de Steam para ver dinos vivos permitidos en el mapa.</p>
          <Link href="/amigos">Gestionar amigos</Link>
        </article>
      </section>
    </main>
  );
}
