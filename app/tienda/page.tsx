"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import styles from "./tienda.module.css";

type StoreProduct = {
  id: string;
  name: string;
  price: number;
  tag: string;
  image: string;
  description: string;
  detail: string;
};

type StoreDinoReward = {
  species: string;
  image: string;
};

type StoreSkinReward = {
  species: string;
  skinName: string;
  rarity: "Comun" | "Rara" | "Legendaria";
  image: string;
};

type StoreRouletteKind = "dino" | "skin";

type PendingStoreRouletteReward = {
  kind: StoreRouletteKind;
  name: string;
  detail: string;
  image: string;
  dinoReward?: StoreDinoReward;
  skinReward?: StoreSkinReward;
};

type StoreSkinSpecies = {
  species: string;
  asset: string;
};

const ROULETTE_REWARDS_STORAGE_KEY = "oraculo:roulette-rewards:v1";
const GARAGE_SLOTS_STORAGE_KEY = "oraculo:garage-slots:v1";
const GARAGE_SLOTS_UPDATE_EVENT = "oraculo_garage_slots_update";
const GARAGE_SLOT_MONTH_MS = 30 * 24 * 60 * 60 * 1000;
const ROULETTE_ITEM_HEIGHT = 116;

const products: StoreProduct[] = [
  {
    id: "perfect-diet",
    name: "Dieta Perfecta",
    price: 35000,
    tag: "Supervivencia",
    image: "/oraculo/ruleta-dieta-perfecta.png",
    description: "Recupera o asegura la dieta ideal para seguir jugando sin quedar atras.",
    detail: "Pensado para jugadores activos que quieren volver rapido al ritmo del servidor.",
  },
  {
    id: "garage-slot",
    name: "+1 Slot Garaje",
    price: 200000,
    tag: "Garaje",
    image: "/oraculo/tienda-slot-garaje.png",
    description: "Agrega un espacio extra para guardar otro dinosaurio en tu garaje.",
    detail: "Beneficio mensual para jugadores que rotan dinos y quieren conservar mas progreso.",
  },
  {
    id: "random-dino-prime",
    name: "Dino Random 75% Prime",
    price: 80000,
    tag: "Random",
    image: "/oraculo/tienda-dino-random.png",
    description: "Recibes un dino aleatorio al 75% Prime.",
    detail: "Siempre sale Prime; el resultado exacto aparece en tu garaje despues de comprar.",
  },
  {
    id: "random-skin",
    name: "Skin Random",
    price: 60000,
    tag: "Skin",
    image: "/oraculo/tienda-skin-random.png",
    description: "Obtiene una skin aleatoria comun, rara o legendaria.",
    detail: "Comunes 5 usos, raras 3 usos, legendarias 2 usos.",
  },
  {
    id: "roulette-spin",
    name: "Tirada en la Ruleta",
    price: 40000,
    tag: "Ruleta",
    image: "/oraculo/tienda-tirada-ruleta.png",
    description: "Compra una tirada adicional para probar suerte en la ruleta.",
    detail: "La recompensa depende del resultado de la ruleta activa.",
  },
];

const dinoRewards: StoreDinoReward[] = [
  { species: "Allosaurus", image: "/oraculo/arkadia-skins/allosaurus__default.png" },
  { species: "Beipiaosaurus", image: "/oraculo/arkadia-skins/beipiaosaurus__default.png" },
  { species: "Carnotaurus", image: "/oraculo/arkadia-skins/carnotaurus__default.png" },
  { species: "Ceratosaurus", image: "/oraculo/arkadia-skins/ceratosaurus__default.png" },
  { species: "Deinosuchus", image: "/oraculo/arkadia-skins/deinosuchus__default.png" },
  { species: "Diabloceratops", image: "/oraculo/arkadia-skins/diabloceratops__default.png" },
  { species: "Dilophosaurus", image: "/oraculo/arkadia-skins/dilophosaurus__default.png" },
  { species: "Dryosaurus", image: "/oraculo/arkadia-skins/dryosaurus__default.png" },
  { species: "Gallimimus", image: "/oraculo/arkadia-skins/gallimimus__default.png" },
  { species: "Herrerasaurus", image: "/oraculo/arkadia-skins/herrerasaurus__default.png" },
  { species: "Hypsilophodon", image: "/oraculo/arkadia-skins/hypsilophodon__default.png" },
  { species: "Kentrosaurus", image: "/oraculo/arkadia-skins/kentrosaurus__default.png" },
  { species: "Maiasaura", image: "/oraculo/arkadia-skins/maiasaura__default.png" },
  { species: "Omniraptor", image: "/oraculo/arkadia-skins/omniraptor__default.png" },
  { species: "Pachycephalosaurus", image: "/oraculo/arkadia-skins/pachycephalosaurus__default.png" },
  { species: "Pteranodon", image: "/oraculo/arkadia-skins/pteranodon__default.png" },
  { species: "Stegosaurus", image: "/oraculo/arkadia-skins/stegosaurus__default.png" },
  { species: "Tenontosaurus", image: "/oraculo/arkadia-skins/tenontosaurus__default.png" },
  { species: "Triceratops", image: "/oraculo/arkadia-skins/triceratops__default.png" },
  { species: "Troodon", image: "/oraculo/arkadia-skins/troodon__default.png" },
  { species: "Tyrannosaurus", image: "/oraculo/arkadia-skins/tyrannosaurus__default.png" },
];

const skinSpecies: StoreSkinSpecies[] = [
  { species: "Allosaurus", asset: "allosaurus" },
  { species: "Beipiaosaurus", asset: "beipiaosaurus" },
  { species: "Carnotaurus", asset: "carnotaurus" },
  { species: "Ceratosaurus", asset: "ceratosaurus" },
  { species: "Deinosuchus", asset: "deinosuchus" },
  { species: "Diabloceratops", asset: "diabloceratops" },
  { species: "Dilophosaurus", asset: "dilophosaurus" },
  { species: "Dryosaurus", asset: "dryosaurus" },
  { species: "Gallimimus", asset: "gallimimus" },
  { species: "Herrerasaurus", asset: "herrerasaurus" },
  { species: "Hypsilophodon", asset: "hypsilophodon" },
  { species: "Kentrosaurus", asset: "kentrosaurus" },
  { species: "Maiasaura", asset: "maiasaura" },
  { species: "Omniraptor", asset: "omniraptor" },
  { species: "Pachycephalosaurus", asset: "pachycephalosaurus" },
  { species: "Pteranodon", asset: "pteranodon" },
  { species: "Stegosaurus", asset: "stegosaurus" },
  { species: "Tenontosaurus", asset: "tenontosaurus" },
  { species: "Triceratops", asset: "triceratops" },
  { species: "Troodon", asset: "troodon" },
  { species: "Tyrannosaurus", asset: "tyrannosaurus" },
];

const skinVariants: Array<Omit<StoreSkinReward, "species" | "image"> & { suffix: string }> = [
  { suffix: "blue_white", skinName: "Azul Hielo", rarity: "Comun" },
  { suffix: "white_orange", skinName: "Blanco Naranja", rarity: "Comun" },
  { suffix: "green_gold", skinName: "Verde Oro", rarity: "Rara" },
  { suffix: "red_black", skinName: "Rojo Negro", rarity: "Rara" },
  { suffix: "purple_cyan", skinName: "Purpura Cyan", rarity: "Legendaria" },
];

function stableSkinHash(value: string) {
  return Array.from(value).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) % 1000003, 17);
}

function interleaveSkins(skins: StoreSkinReward[]) {
  const remaining = [...skins].sort(
    (a, b) =>
      stableSkinHash(`${a.species}-${a.skinName}-${a.rarity}`) -
      stableSkinHash(`${b.species}-${b.skinName}-${b.rarity}`),
  );
  const mixed: StoreSkinReward[] = [];

  while (remaining.length) {
    const previous = mixed[mixed.length - 1];
    let nextIndex = previous
      ? remaining.findIndex((skin) => skin.skinName !== previous.skinName && skin.rarity !== previous.rarity)
      : 0;

    if (nextIndex < 0 && previous) nextIndex = remaining.findIndex((skin) => skin.skinName !== previous.skinName);
    if (nextIndex < 0) nextIndex = 0;
    mixed.push(remaining.splice(nextIndex, 1)[0]);
  }

  return mixed;
}

const skinRewards: StoreSkinReward[] = interleaveSkins(skinSpecies.flatMap((entry) =>
  skinVariants.map((variant) => ({
    species: entry.species,
    skinName: variant.skinName,
    rarity: variant.rarity,
    image: `/oraculo/arkadia-skins/${entry.asset}__${variant.suffix}.png`,
  })),
));

function formatCoins(value: number) {
  return value.toLocaleString("es-AR");
}

function randomItem<T>(items: T[]) {
  return items[Math.floor(Math.random() * items.length)];
}

function skinUsesByRarity(rarity?: StoreSkinReward["rarity"] | string) {
  if (rarity === "Legendaria") return 2;
  if (rarity === "Rara") return 3;
  return 5;
}

function productById(productId: string) {
  return products.find((product) => product.id === productId);
}

export default function TiendaPage() {
  const [balance, setBalance] = useState(1000);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [activeRouletteKind, setActiveRouletteKind] = useState<StoreRouletteKind | null>(null);
  const [spinningRoulette, setSpinningRoulette] = useState<StoreRouletteKind | null>(null);
  const [rouletteOffsets, setRouletteOffsets] = useState<Record<StoreRouletteKind, number>>({ dino: 0, skin: 0 });
  const [pendingRouletteReward, setPendingRouletteReward] = useState<PendingStoreRouletteReward | null>(null);
  const rouletteAudioContextRef = useRef<AudioContext | null>(null);
  const rouletteTickTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rouletteTickTimerRef.current !== null) window.clearInterval(rouletteTickTimerRef.current);
      if (rouletteAudioContextRef.current) void rouletteAudioContextRef.current.close();
    };
  }, []);

  function getStoreRouletteAudioContext() {
    const AudioContextCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextCtor) return null;

    if (!rouletteAudioContextRef.current || rouletteAudioContextRef.current.state === "closed") {
      rouletteAudioContextRef.current = new AudioContextCtor();
    }

    if (rouletteAudioContextRef.current.state === "suspended") {
      void rouletteAudioContextRef.current.resume();
    }

    return rouletteAudioContextRef.current;
  }

  function playStoreRouletteTick(step: number) {
    const audioContext = getStoreRouletteAudioContext();
    if (!audioContext) return;

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const frequency = Math.max(190, 820 - step * 9);

    oscillator.type = "square";
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(150, frequency * 0.62), now + 0.04);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.04, now + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.05);
  }

  function playStoreRouletteStopSound() {
    const audioContext = getStoreRouletteAudioContext();
    if (!audioContext) return;

    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "triangle";
    oscillator.frequency.setValueAtTime(250, now);
    oscillator.frequency.exponentialRampToValueAtTime(110, now + 0.2);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.25);
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("refucoins");
      if (!saved) return;

      const parsed = parseInt(saved, 10);
      if (Number.isFinite(parsed)) setBalance(parsed);
    } catch {
      // Storage can be blocked, the visible store still works.
    }
  }, []);

  const updateBalance = (newBalance: number) => {
    setBalance(newBalance);
    try {
      window.localStorage.setItem("refucoins", String(newBalance));
      window.dispatchEvent(new Event("refucoins_update"));
    } catch {
      // Keep the visible balance updated even if persistence is unavailable.
    }
  };

  const saveGeneratedGarageReward = (input: {
    sourceId: string;
    sourceName: string;
    sourceImage: string;
    sourceDescription: string;
    dinoReward?: StoreDinoReward | null;
    skinReward?: StoreSkinReward | null;
  }) => {
    const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
    const rewards = stored ? JSON.parse(stored) : [];
    const dinoReward = input.dinoReward || null;
    const skinReward = input.skinReward || null;

    const rewardDetail = dinoReward
      ? `Compraste ${dinoReward.species} random al 75% prime.`
      : skinReward
        ? `Compraste skin ${skinReward.rarity.toLowerCase()} ${skinReward.skinName}. Mostrada como ${skinReward.species}. ${skinUsesByRarity(skinReward.rarity)} usos.`
        : input.sourceDescription;
    const reward = {
      id: `${Date.now()}-${input.sourceId}`,
      prizeId: input.sourceId,
      name: dinoReward ? "Dino Random" : skinReward ? `${skinReward.rarity} ${skinReward.skinName}` : input.sourceName,
      detail: rewardDetail,
      type: dinoReward ? "dino" : skinReward ? "skin" : "boost",
      bucket: dinoReward ? "dinos" : skinReward ? "skins" : "cosmetics",
      icon: dinoReward?.image || skinReward?.image || input.sourceImage,
      species: dinoReward?.species || skinReward?.species,
      skinName: skinReward?.skinName,
      rarity: skinReward?.rarity,
      image: dinoReward?.image || skinReward?.image || input.sourceImage,
      claimedAt: new Date().toISOString(),
    };
    const rewardCopies = skinReward
      ? Array.from({ length: skinUsesByRarity(skinReward.rarity) }, (_, index) => ({
          ...reward,
          id: `${Date.now()}-${input.sourceId}-use-${index + 1}`,
        }))
      : [reward];

    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify([...rewardCopies, ...rewards]));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    return reward.detail;
  };

  const saveGarageReward = (product: StoreProduct) => {
    const dinoReward = product.id === "random-dino-prime" ? randomItem(dinoRewards) : null;
    const skinReward = product.id === "random-skin" ? randomItem(skinRewards) : null;
    const itemReward = product.id === "perfect-diet" ? product : null;

    if (!dinoReward && !skinReward && !itemReward) return "";

    return saveGeneratedGarageReward({
      sourceId: product.id,
      sourceName: product.name,
      sourceImage: product.image,
      sourceDescription: product.description,
      dinoReward,
      skinReward,
    });
  };

  const spinStoreRoulette = (kind: StoreRouletteKind) => {
    if (spinningRoulette) return;
    if (pendingRouletteReward) {
      setMessage({ type: "error", text: "Primero reclama el premio pendiente antes de tirar otra ruleta." });
      return;
    }

    const product = productById(kind === "dino" ? "random-dino-prime" : "random-skin");
    if (!product) return;

    if (balance < product.price) {
      setMessage({
        type: "error",
        text: `Saldo insuficiente. Te faltan ${formatCoins(product.price - balance)} RefuCoins.`,
      });
      return;
    }

    const rewards = kind === "dino" ? dinoRewards : skinRewards;
    const rewardIndex = Math.floor(Math.random() * rewards.length);
    const reward = rewards[rewardIndex];
    const offset = -((rewards.length * 3 + rewardIndex) * ROULETTE_ITEM_HEIGHT);

    updateBalance(balance - product.price);
    setMessage(null);
    setActiveRouletteKind(kind);
    setSpinningRoulette(kind);
    setRouletteOffsets((current) => ({ ...current, [kind]: 0 }));
    void getStoreRouletteAudioContext();
    if (rouletteTickTimerRef.current !== null) window.clearInterval(rouletteTickTimerRef.current);
    let tickStep = 0;
    rouletteTickTimerRef.current = window.setInterval(() => {
      tickStep += 1;
      playStoreRouletteTick(tickStep);
      if (tickStep > 72 && rouletteTickTimerRef.current !== null) {
        window.clearInterval(rouletteTickTimerRef.current);
        rouletteTickTimerRef.current = null;
      }
    }, 82);

    window.setTimeout(() => {
      setRouletteOffsets((current) => ({ ...current, [kind]: offset }));
    }, 40);

    window.setTimeout(() => {
      const dinoReward = kind === "dino" ? (reward as StoreDinoReward) : undefined;
      const skinReward = kind === "skin" ? (reward as StoreSkinReward) : undefined;

      if (rouletteTickTimerRef.current !== null) {
        window.clearInterval(rouletteTickTimerRef.current);
        rouletteTickTimerRef.current = null;
      }
      playStoreRouletteStopSound();
      setSpinningRoulette(null);
      setPendingRouletteReward({
        kind,
        name: dinoReward ? dinoReward.species : `${skinReward?.rarity} ${skinReward?.skinName}`,
        detail: dinoReward
          ? `Ganaste ${dinoReward.species} random al 75% prime.`
          : `Ganaste skin ${skinReward?.rarity.toLowerCase()} ${skinReward?.skinName}. Mostrada como ${skinReward?.species}. ${skinUsesByRarity(skinReward?.rarity)} usos.`,
        image: dinoReward?.image || skinReward?.image || product.image,
        dinoReward,
        skinReward,
      });
    }, 7050);
  };

  const claimStoreRouletteReward = () => {
    if (!pendingRouletteReward) return;

    const product = productById(pendingRouletteReward.kind === "dino" ? "random-dino-prime" : "random-skin");
    if (!product) return;

    const rewardDetail = saveGeneratedGarageReward({
      sourceId: `store-${pendingRouletteReward.kind}-roulette`,
      sourceName: product.name,
      sourceImage: product.image,
      sourceDescription: product.description,
      dinoReward: pendingRouletteReward.dinoReward,
      skinReward: pendingRouletteReward.skinReward,
    });

    setPendingRouletteReward(null);
    setActiveRouletteKind(null);
    setMessage({ type: "success", text: `${rewardDetail} Ya aparece en /garaje.` });
  };

  const addTemporaryGarageSlot = () => {
    const now = Date.now();
    const stored = window.localStorage.getItem(GARAGE_SLOTS_STORAGE_KEY);
    const slots = stored ? JSON.parse(stored) : [];
    const slot = {
      id: `${now}-store-garage-slot`,
      source: "store",
      amount: 1,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + GARAGE_SLOT_MONTH_MS).toISOString(),
    };

    window.localStorage.setItem(GARAGE_SLOTS_STORAGE_KEY, JSON.stringify([slot, ...slots]));
    window.dispatchEvent(new Event(GARAGE_SLOTS_UPDATE_EVENT));
  };

  const saveRouletteUse = (product: StoreProduct) => {
    const stored = window.localStorage.getItem(ROULETTE_REWARDS_STORAGE_KEY);
    const rewards = stored ? JSON.parse(stored) : [];
    const reward = {
      id: `${Date.now()}-store-roulette-spin`,
      prizeId: "store-roulette-spin",
      name: "Tirada en la Ruleta",
      detail: "Tirada compartida entre inicio y garaje.",
      type: "ticket",
      bucket: "roulette",
      icon: product.image,
      image: product.image,
      claimedAt: new Date().toISOString(),
    };

    window.localStorage.setItem(ROULETTE_REWARDS_STORAGE_KEY, JSON.stringify([reward, ...rewards]));
    window.dispatchEvent(new Event("oraculo_roulette_rewards_update"));
    window.dispatchEvent(new Event("oraculo_roulette_tickets_update"));
  };

  const spendCoins = (product: StoreProduct) => {
    if (product.id === "random-dino-prime" || product.id === "random-skin") {
      spinStoreRoulette(product.id === "random-dino-prime" ? "dino" : "skin");
      return;
    }

    if (balance < product.price) {
      setMessage({
        type: "error",
        text: `Saldo insuficiente. Te faltan ${formatCoins(product.price - balance)} RefuCoins.`,
      });
      return;
    }

    updateBalance(balance - product.price);

    if (product.id === "roulette-spin") {
      saveRouletteUse(product);
      setMessage({ type: "success", text: "Compraste 1 tirada extra. Ya aparece en inicio y en tu garaje." });
      return;
    }

    if (product.id === "garage-slot") {
      addTemporaryGarageSlot();
      setMessage({ type: "success", text: "Compraste +1 slot de garaje por 30 dias. Ya se sumo a tu garaje." });
      return;
    }

    const rewardDetail = saveGarageReward(product);
    setMessage({
      type: "success",
      text: rewardDetail ? `${rewardDetail} Ya aparece en tu garaje.` : `Solicitud creada: ${product.name}.`,
    });
  };

  const renderStoreRoulette = (kind: StoreRouletteKind) => {
    const items = kind === "dino" ? dinoRewards : skinRewards;
    const repeatedItems = [...items, ...items, ...items, ...items];
    const pending = pendingRouletteReward?.kind === kind ? pendingRouletteReward : null;
    const spinning = spinningRoulette === kind;

    return (
      <section className={styles.prizeRoulette} role="dialog" aria-modal="true" aria-label={kind === "dino" ? "Ruleta de dinosaurios" : "Ruleta de skins"}>
        <div className={styles.rouletteHeader}>
          <div>
            <span>{kind === "dino" ? "Ruleta vertical" : "Catalogo de skins"}</span>
            <h3>{kind === "dino" ? "Dinos random" : "Skins random"}</h3>
          </div>
          <button type="button" onClick={() => setActiveRouletteKind(null)} disabled={Boolean(spinning || pending)}>
            Cerrar
          </button>
        </div>

        <div className={styles.rouletteWindow}>
          <div className={styles.rouletteMarker} aria-hidden="true" />
          <div
            className={`${styles.rouletteTrack} ${spinning ? styles.rouletteTrackSpinning : ""}`}
            style={{ transform: `translateY(${rouletteOffsets[kind]}px)` }}
          >
            {repeatedItems.map((item, index) => {
              const dino = kind === "dino" ? (item as StoreDinoReward) : null;
              const skin = kind === "skin" ? (item as StoreSkinReward) : null;
              const title = dino?.species || skin?.skinName || "";
              const detail = dino ? "75% Prime" : `${skin?.rarity} / Mostrado como ${skin?.species}`;
              const image = dino?.image || skin?.image || "";

              return (
                <article className={styles.roulettePrize} key={`${kind}-${title}-${index}`}>
                  <img src={image} alt="" aria-hidden="true" />
                  <strong>{title}</strong>
                  <span>{detail}</span>
                </article>
              );
            })}
          </div>

          {pending ? (
            <div className={styles.rouletteWin}>
              <div className={styles.confetti} aria-hidden="true">
                {Array.from({ length: 18 }).map((_, index) => (
                  <i
                    key={index}
                    style={{ "--piece": index, "--left": `${(index * 37) % 100}%` } as CSSProperties & Record<string, string | number>}
                  />
                ))}
              </div>
              <img src={pending.image} alt="" aria-hidden="true" />
              <span>Ganaste</span>
              <strong>{pending.name}</strong>
              <p>{pending.detail}</p>
              <button type="button" onClick={claimStoreRouletteReward}>
                Reclamar
              </button>
            </div>
          ) : null}
        </div>
      </section>
    );
  };

  return (
    <div className={styles.store}>
      <header className={styles.header}>
        <div>
          <span className="kicker">Mercado de Refugio</span>
          <h2>Tienda Primitiva</h2>
          <p>Solo beneficios directos para el servidor: dieta, garaje, dinos random, skins random y ruleta.</p>
        </div>
        <div className={styles.balance}>
          <img src="/oraculo/refucoin.webp" alt="" />
          <span>{formatCoins(balance)}</span>
          <small>RefuCoins</small>
        </div>
      </header>

      {message ? (
        <div className={`${styles.notice} ${message.type === "error" ? styles.noticeError : ""}`}>
          <span>{message.text}</span>
          <button type="button" onClick={() => setMessage(null)} aria-label="Cerrar aviso">
            X
          </button>
        </div>
      ) : null}

      {activeRouletteKind ? (
        <div className={styles.rouletteOverlay}>
          <button
            type="button"
            className={styles.rouletteBackdrop}
            aria-label="Cerrar ruleta"
            onClick={() => {
              if (!spinningRoulette && !pendingRouletteReward) setActiveRouletteKind(null);
            }}
          />
          {renderStoreRoulette(activeRouletteKind)}
        </div>
      ) : null}

      <section className={styles.productGrid} aria-label="Productos disponibles">
        {products.map((product) => (
          <article className={styles.productCard} key={product.id}>
            <div className={styles.productArt}>
              <img src={product.image} alt="" aria-hidden="true" />
              <span>{product.tag}</span>
            </div>
            <div className={styles.productBody}>
              <h3>{product.name}</h3>
              <p>{product.description}</p>
              <small>{product.detail}</small>
            </div>
            <footer className={styles.cardFooter}>
              <strong>{formatCoins(product.price)} RC</strong>
              <button type="button" onClick={() => spendCoins(product)}>
                Comprar
              </button>
            </footer>
          </article>
        ))}
      </section>
    </div>
  );
}
