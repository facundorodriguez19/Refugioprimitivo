"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import styles from "./steam-friends.module.css";

type FriendStatus = "pending_out" | "pending_in" | "accepted";

type FriendLink = {
  steamId: string;
  status: FriendStatus;
  createdAt?: string;
  acceptedAt?: string;
};

type FriendsPayload = {
  ok?: boolean;
  error?: string;
  friends?: FriendLink[];
  store?: "kv" | "memory" | string;
};

const statusText: Record<FriendStatus, string> = {
  accepted: "Aceptado",
  pending_in: "Te agrego",
  pending_out: "Pendiente",
};

function validSteamId(value: string) {
  return /^765\d{14}$/.test(value.trim());
}

function sortedFriends(friends: FriendLink[]) {
  const rank: Record<FriendStatus, number> = { pending_in: 0, accepted: 1, pending_out: 2 };
  return [...friends].sort((a, b) => rank[a.status] - rank[b.status] || a.steamId.localeCompare(b.steamId));
}

export default function SteamFriendsPage() {
  const [friends, setFriends] = useState<FriendLink[]>([]);
  const [steamId, setSteamId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [store, setStore] = useState("");

  const acceptedCount = useMemo(() => friends.filter((friend) => friend.status === "accepted").length, [friends]);
  const pendingInCount = useMemo(() => friends.filter((friend) => friend.status === "pending_in").length, [friends]);
  const pendingOutCount = useMemo(() => friends.filter((friend) => friend.status === "pending_out").length, [friends]);

  async function loadFriends() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/oraculo/friends", { cache: "no-store" });
      const payload = (await response.json().catch(() => ({}))) as FriendsPayload;
      setStore(payload.store || "");
      if (!response.ok || !payload.ok) {
        setFriends([]);
        setError(payload.error || "No se pudieron cargar los amigos.");
        return;
      }
      setFriends(sortedFriends(Array.isArray(payload.friends) ? payload.friends : []));
    } catch {
      setError("No se pudo conectar con el servidor de amigos.");
    } finally {
      setLoading(false);
    }
  }

  async function sendAction(action: "request" | "accept" | "remove", target: string) {
    setSaving(`${action}:${target}`);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/oraculo/friends", {
        method: "POST",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, steamId: target }),
      });
      const payload = (await response.json().catch(() => ({}))) as FriendsPayload;
      setStore(payload.store || "");
      if (!response.ok || !payload.ok) {
        setError(payload.error || "No se pudo guardar el cambio.");
        if (Array.isArray(payload.friends)) setFriends(sortedFriends(payload.friends));
        return;
      }
      setFriends(sortedFriends(Array.isArray(payload.friends) ? payload.friends : []));
      setMessage(action === "accept" ? "Solicitud aceptada." : action === "remove" ? "Amigo eliminado." : "Solicitud enviada.");
      if (action === "request") setSteamId("");
    } catch {
      setError("No se pudo guardar el cambio.");
    } finally {
      setSaving("");
    }
  }

  function submitFriend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = steamId.trim();
    if (!validSteamId(target)) {
      setError("Ingresa un SteamID64 valido. Debe empezar con 765 y tener 17 digitos.");
      setMessage("");
      return;
    }
    sendAction("request", target);
  }

  useEffect(() => {
    loadFriends();
  }, []);

  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div>
          <span>Amigos de Steam</span>
          <h1>Tu manada en el mapa</h1>
          <p>
            Agrega SteamID64, acepta solicitudes y el mapa vivo podra mostrar los dinos online de tus amigos aceptados.
          </p>
        </div>
        <Link href="/mapa">Abrir mapa vivo</Link>
      </section>

      <section className={styles.layout}>
        <div className={styles.commandPanel}>
          <span>Agregar amigo</span>
          <h2>SteamID64</h2>
          <form onSubmit={submitFriend} className={styles.form}>
            <label htmlFor="steam-friend-id">ID del jugador</label>
            <input
              id="steam-friend-id"
              value={steamId}
              inputMode="numeric"
              autoComplete="off"
              placeholder="76561198000000000"
              onChange={(event) => setSteamId(event.target.value.replace(/[^\d]/g, "").slice(0, 17))}
            />
            <button type="submit" disabled={Boolean(saving) || !steamId}>
              {saving.startsWith("request:") ? "Enviando..." : "Enviar solicitud"}
            </button>
          </form>
          <div className={styles.note}>
            <strong>{store === "memory" ? "Modo temporal" : "Sincronizacion"}</strong>
            <p>
              {store === "memory"
                ? "El servidor no tiene KV configurado, las amistades se guardan solo mientras esta vivo el proceso."
                : "Las solicitudes quedan guardadas para que el mapa valide los amigos aceptados."}
            </p>
          </div>
        </div>

        <div className={styles.rosterPanel}>
          <div className={styles.rosterTop}>
            <div>
              <span>Lista Steam</span>
              <h2>Amigos vinculados</h2>
            </div>
            <button type="button" onClick={loadFriends} disabled={loading || Boolean(saving)}>
              Actualizar
            </button>
          </div>

          <div className={styles.metrics} aria-label="Resumen de amigos">
            <strong>
              {acceptedCount}
              <span>Aceptados</span>
            </strong>
            <strong>
              {pendingInCount}
              <span>Por aceptar</span>
            </strong>
            <strong>
              {pendingOutCount}
              <span>Enviadas</span>
            </strong>
          </div>

          {message ? <p className={styles.success}>{message}</p> : null}
          {error ? (
            <div className={styles.error}>
              <strong>{error}</strong>
              {error.toLowerCase().includes("steam") ? (
                <a href="/api/auth/steam/login?next=/amigos">Conectar Steam</a>
              ) : null}
            </div>
          ) : null}

          <div className={styles.list}>
            {loading ? (
              <p className={styles.empty}>Cargando amigos...</p>
            ) : friends.length === 0 ? (
              <p className={styles.empty}>Todavia no agregaste amigos de Steam.</p>
            ) : (
              friends.map((friend) => (
                <article className={styles.row} key={friend.steamId}>
                  <div>
                    <strong>{friend.steamId}</strong>
                    <span className={styles[friend.status]}>{statusText[friend.status]}</span>
                  </div>
                  <div className={styles.rowActions}>
                    {friend.status === "pending_in" ? (
                      <button
                        type="button"
                        onClick={() => sendAction("accept", friend.steamId)}
                        disabled={Boolean(saving)}
                      >
                        Aceptar
                      </button>
                    ) : null}
                    <button
                      className={styles.removeButton}
                      type="button"
                      onClick={() => sendAction("remove", friend.steamId)}
                      disabled={Boolean(saving)}
                    >
                      Quitar
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
