"use client";

import { useEffect, useMemo, useState } from "react";
import BattleArena from "./BattleArena";
import DinoCustomizer from "./DinoCustomizer";
import DinoSelect from "./DinoSelect";
import DuelLobby, { type OpenDuel } from "./DuelLobby";
import { simulateBattle, type BattleEvent, type BattleResult } from "./battleEngine";
import { createDefaultSkins, getDefaultSkin, type DinoSkin } from "./dinoCustomization";
import { dinos as baseDinos, type DinoData } from "./dinoData";
import { getFairDinos } from "./fairBalance";

const TURN_DELAY = 780;
const SKIN_STORAGE_KEY = "oraculo:dino-duel-skins:v2";
const FALLBACK_PLAYER_ID = "local";
const FALLBACK_PLAYER_NAME = "Tu jugador";
const duelFlow = ["Elegir tu dino", "Publicar batalla", "Otro jugador acepta", "Bote al ganador"];
const fairDinos = getFairDinos(baseDinos);

function findDino(id: string) {
  return fairDinos.find((dino) => dino.id === id) ?? fairDinos[0];
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeDuels(value: unknown): OpenDuel[] {
  if (!Array.isArray(value)) return [];

  const normalized = value
    .map((item) => {
      const source = typeof item === "object" && item ? (item as Partial<OpenDuel>) : {};
      const dino = findDino(String(source.dinoId || "trex"));
      const stake = Math.max(10, Math.floor(Number(source.stake || 50)));
      return {
        id: String(source.id || `${Date.now()}-${Math.random()}`),
        ownerId: String(source.ownerId || FALLBACK_PLAYER_ID),
        ownerName: String(source.ownerName || FALLBACK_PLAYER_NAME),
        dinoId: dino.id,
        dinoName: source.dinoName || dino.name,
        skin: source.skin || getDefaultSkin(dino.id),
        stake,
        createdAt: Number(source.createdAt || Date.now()),
      };
    })
    .filter((duel) => duel.dinoId);

  return normalized;
}

export default function DinoDuel() {
  const [selectedId, setSelectedId] = useState("trex");
  const [opponentId, setOpponentId] = useState("carno");
  const [playerHp, setPlayerHp] = useState(findDino("trex").hp);
  const [enemyHp, setEnemyHp] = useState(findDino("carno").hp);
  const [logs, setLogs] = useState<string[]>([]);
  const [playerSkin, setPlayerSkin] = useState<DinoSkin>(() => getDefaultSkin("trex"));
  const [enemySkin, setEnemySkin] = useState<DinoSkin>(() => getDefaultSkin("carno"));
  const [stake, setStake] = useState(50);
  const [openDuels, setOpenDuels] = useState<OpenDuel[]>([]);
  const [playerCoins, setPlayerCoins] = useState(1000);
  const [playerIdentity, setPlayerIdentity] = useState({ id: FALLBACK_PLAYER_ID, name: FALLBACK_PLAYER_NAME });
  const [wagerMessage, setWagerMessage] = useState<string | null>(null);
  const [battling, setBattling] = useState(false);
  const [activeEvent, setActiveEvent] = useState<BattleEvent | null>(null);
  const [result, setResult] = useState<BattleResult | null>(null);

  const player = useMemo(() => findDino(selectedId), [selectedId]);
  const enemy = useMemo(() => findDino(opponentId), [opponentId]);
  const cardSkins = useMemo(() => {
    const skins = createDefaultSkins();
    skins[selectedId] = playerSkin;
    return skins;
  }, [playerSkin, selectedId]);

  async function refreshOpenDuels() {
    const response = await fetch("/api/oraculo/duels", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || "No se pudieron cargar las batallas.");
    setOpenDuels(normalizeDuels(data.openDuels));
  }

  async function postDuelAction(body: Record<string, unknown>) {
    const response = await fetch("/api/oraculo/duels", {
      method: "POST",
      cache: "no-store",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) throw new Error(data.error || "No se pudo actualizar la batalla.");
    setOpenDuels(normalizeDuels(data.openDuels));
    return data as { duel?: OpenDuel; openDuels?: OpenDuel[] };
  }

  useEffect(() => {
    let stopped = false;

    const saved = window.localStorage.getItem(SKIN_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as { player?: Partial<DinoSkin> };
        setPlayerSkin({ ...getDefaultSkin("trex"), ...(parsed.player ?? {}) });
      } catch {
        window.localStorage.removeItem(SKIN_STORAGE_KEY);
      }
    }

    const savedCoins = Number(window.localStorage.getItem("refucoins") || "1000");
    setPlayerCoins(Number.isFinite(savedCoins) ? savedCoins : 1000);

    async function loadServerState() {
      try {
        const garageResponse = await fetch("/api/oraculo/garage", { cache: "no-store" });
        const garage = await garageResponse.json().catch(() => ({}));
        if (!stopped && garage?.success && garage?.steamId) {
          const steamId = String(garage.steamId);
          setPlayerIdentity({ id: steamId, name: `Steam ${steamId.slice(-4)}` });
        }
      } catch {
        // Guest mode keeps the local demo identity.
      }

      try {
        await refreshOpenDuels();
      } catch (error) {
        if (!stopped) {
          setWagerMessage(error instanceof Error ? error.message : "No se pudieron cargar las batallas.");
        }
      }
    }

    loadServerState();
    return () => {
      stopped = true;
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem(SKIN_STORAGE_KEY, JSON.stringify({ player: playerSkin }));
  }, [playerSkin]);

  function syncPlayerCoins(nextCoins: number) {
    setPlayerCoins(nextCoins);
    window.localStorage.setItem("refucoins", String(nextCoins));
    window.dispatchEvent(new Event("refucoins_update"));
  }

  function resetBattle(nextPlayer: DinoData = player, nextEnemy: DinoData = enemy) {
    setPlayerHp(nextPlayer.hp);
    setEnemyHp(nextEnemy.hp);
    setLogs([]);
    setActiveEvent(null);
    setResult(null);
  }

  function handleSelect(id: string) {
    const nextPlayer = findDino(id);
    setSelectedId(id);
    setPlayerSkin(getDefaultSkin(id));
    resetBattle(nextPlayer, enemy);
  }

  async function createChallenge() {
    if (battling) return;

    const cleanStake = Math.max(10, Math.floor(stake || 0));
    if (cleanStake > playerCoins) {
      setWagerMessage(`No tienes monedas suficientes para publicar esa batalla. Te faltan ${cleanStake - playerCoins}.`);
      return;
    }

    const challenge: OpenDuel = {
      id: `${playerIdentity.id}-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      ownerId: playerIdentity.id,
      ownerName: playerIdentity.name,
      dinoId: player.id,
      dinoName: player.name,
      skin: playerSkin,
      stake: cleanStake,
      createdAt: Date.now(),
    };

    try {
      await postDuelAction({ action: "create", duel: challenge });
      syncPlayerCoins(playerCoins - cleanStake);
      setWagerMessage(`Publicaste una batalla con ${player.name}. Esperando que otro jugador la acepte.`);
      setResult(null);
      setActiveEvent(null);
      setLogs([`Tu batalla con ${player.name} quedo publicada por ${cleanStake} monedas.`]);
    } catch (error) {
      setWagerMessage(error instanceof Error ? error.message : "No se pudo publicar la batalla.");
    }
  }

  async function cancelChallenge(duel: OpenDuel) {
    if (battling || duel.ownerId !== playerIdentity.id) return;

    try {
      await postDuelAction({ action: "cancel", id: duel.id, ownerId: playerIdentity.id });
      syncPlayerCoins(playerCoins + duel.stake);
      setWagerMessage(`Cancelaste tu publicacion. Se devolvieron ${duel.stake} monedas.`);
    } catch (error) {
      setWagerMessage(error instanceof Error ? error.message : "No se pudo cancelar la batalla.");
    }
  }

  async function acceptChallenge(duel: OpenDuel) {
    if (battling) return;

    if (duel.ownerId === playerIdentity.id) {
      setWagerMessage("No puedes aceptar tu propia batalla. Otro jugador debe entrar desde su cuenta.");
      return;
    }

    if (duel.stake > playerCoins) {
      setWagerMessage(`No tienes monedas suficientes para aceptar esta batalla. Te faltan ${duel.stake - playerCoins}.`);
      return;
    }

    const opponentDino = findDino(duel.dinoId);
    const localDino = player;
    const pot = duel.stake * 2;
    const coinsAfterStake = playerCoins - duel.stake;
    let acceptedDuel = duel;

    try {
      const data = await postDuelAction({
        action: "accept",
        id: duel.id,
        acceptorId: playerIdentity.id,
        acceptorName: playerIdentity.name,
        acceptorDinoId: localDino.id,
      });
      if (data.duel) acceptedDuel = data.duel;
    } catch (error) {
      setWagerMessage(error instanceof Error ? error.message : "No se pudo aceptar la batalla.");
      return;
    }

    const simulation = simulateBattle(localDino, opponentDino);
    const localWins = simulation.result.winner === "player";
    const finalResult = {
      ...simulation.result,
      winnerName: localWins ? `${playerIdentity.name} (${localDino.name})` : `${acceptedDuel.ownerName} (${opponentDino.name})`,
      coins: pot,
    };

    setOpponentId(opponentDino.id);
    setEnemySkin(acceptedDuel.skin);
    syncPlayerCoins(coinsAfterStake);
    setBattling(true);
    setWagerMessage(`Aceptaste la batalla de ${acceptedDuel.ownerName}. Bote bloqueado: ${pot} monedas.`);
    setResult(null);
    setActiveEvent(null);
    setPlayerHp(localDino.hp);
    setEnemyHp(opponentDino.hp);
    setLogs([
      `${acceptedDuel.ownerName} publico ${opponentDino.name} por ${acceptedDuel.stake} monedas.`,
      `${playerIdentity.name} entra con ${localDino.name}.`,
      ...simulation.openingLog,
    ]);

    await sleep(TURN_DELAY);

    for (const event of simulation.events) {
      setActiveEvent(event);
      if (event.target === "player") setPlayerHp(event.targetHp);
      if (event.actor === "player") setPlayerHp(event.actorHp);
      if (event.target === "enemy") setEnemyHp(event.targetHp);
      if (event.actor === "enemy") setEnemyHp(event.actorHp);
      setLogs((current) => [...current, `Turno ${event.turn}: ${event.message}`]);
      await sleep(TURN_DELAY);
    }

    setActiveEvent(null);
    setResult(finalResult);
    setBattling(false);

    if (localWins) {
      syncPlayerCoins(coinsAfterStake + pot);
      setWagerMessage(`Ganaste la batalla y cobraste el bote de ${pot} monedas.`);
    } else {
      syncPlayerCoins(coinsAfterStake);
      setWagerMessage(`${acceptedDuel.ownerName} gano la batalla. Tu apuesta queda consumida.`);
    }

    setLogs((current) => [
      ...current,
      `${finalResult.winnerName} gana el duelo en ${finalResult.turns} turnos y cobra el bote de ${pot} monedas.`,
    ]);
  }

  return (
    <main className="duel-page">
      <section className="duel-hero">
        <div>
          <span className="kicker">Games / Arena jugador contra jugador</span>
          <h1>Dino duelo</h1>
          <p>
            Elige tu dinosaurio, publica una batalla con apuesta o acepta una publicacion de otro jugador. La arena solo
            arranca cuando dos jugadores entran al mismo combate.
          </p>
        </div>
        <div className="duel-future glass-panel">
          <span>Flujo de batalla</span>
          <div className="duel-system-grid">
            {duelFlow.map((system) => (
              <strong key={system}>{system}</strong>
            ))}
          </div>
        </div>
      </section>

      <DinoSelect
        dinos={fairDinos}
        selectedId={selectedId}
        skins={cardSkins}
        disabled={battling}
        onSelect={handleSelect}
      />

      <DinoCustomizer
        dino={player}
        skin={playerSkin}
        title="Skin de tu dino"
        disabled={battling}
        onChange={setPlayerSkin}
      />

      <DuelLobby
        openDuels={openDuels}
        localDino={player}
        localPlayerId={playerIdentity.id}
        stake={stake}
        localCoins={playerCoins}
        message={wagerMessage}
        disabled={battling}
        findDino={findDino}
        onStakeChange={(nextStake) => setStake(Math.max(10, Math.floor(nextStake || 10)))}
        onCreateChallenge={createChallenge}
        onAcceptChallenge={acceptChallenge}
        onCancelChallenge={cancelChallenge}
      />

      <BattleArena
        player={player}
        enemy={enemy}
        playerSkin={playerSkin}
        enemySkin={enemySkin}
        playerHp={playerHp}
        enemyHp={enemyHp}
        battling={battling}
        result={result}
        activeEvent={activeEvent}
        logs={logs}
        onStart={() => setWagerMessage("Acepta una batalla publicada para entrar en la arena.")}
        onReset={() => resetBattle()}
        startLabel="Esperando jugadores"
        startDisabled
      />
    </main>
  );
}
