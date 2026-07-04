"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
};

type HeaderNotification = {
  id: string;
  title: string;
  body: string;
  href: string;
};

type ShellUser = {
  steamId: string;
  name: string;
  avatar: string;
  local?: boolean;
};

type IconProps = {
  className?: string;
};

const IconHome = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 10.5 12 4l8 6.5V20h-5.2v-5.6H9.2V20H4v-9.5Z" />
  </svg>
);

const IconMap = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="m4 5 5-2.2 6 2.2 5-2.2V19l-5 2.2-6-2.2-5 2.2V5Zm5 .2v11.6l6 2V7.2l-6-2Z" />
  </svg>
);

const IconFriends = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8.2 4.2a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm7.6 1.4a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6ZM2.8 20.2c.5-3.5 2.5-5.7 5.4-5.7s4.9 2.2 5.4 5.7H2.8Zm10.3 0a7.9 7.9 0 0 0-1.4-3.8 4.8 4.8 0 0 1 4.1-1.9c2.6 0 4.5 2.1 4.9 5.7h-7.6Z" />
  </svg>
);

const IconGarage = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3.5 9.3 12 4l8.5 5.3V20H18v-7.2H6V20H3.5V9.3Zm4.4 5.4V20h8.2v-5.3H7.9Z" />
  </svg>
);

const IconStore = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5.8 3h12.4L21 8.8v1.1c0 1.4-.9 2.5-2.2 2.8V21H5.2v-8.3A2.9 2.9 0 0 1 3 9.9V8.8L5.8 3Zm2.1 10v5.8h8.2V13H7.9Z" />
  </svg>
);

const IconMissions = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8 14.5 9H21l-5.2 3.8 2 6.4L12 15.3l-5.8 3.9 2-6.4L3 9h6.5L12 2.8Z" />
  </svg>
);

const IconRoulette = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm1.2 2.5a6.7 6.7 0 0 1 4.9 4.9h-4.9V5.5Zm-2.4 0v4.9H5.9a6.7 6.7 0 0 1 4.9-4.9Zm0 13a6.7 6.7 0 0 1-4.9-4.9h4.9v4.9Zm2.4 0v-4.9h4.9a6.7 6.7 0 0 1-4.9 4.9Z" />
  </svg>
);

const IconDuel = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.2 3.4 20.6 17.8 18 20.4 3.6 6l2.6-2.6Zm11.6 0L20.4 6 6 20.4l-2.6-2.6L17.8 3.4Z" />
  </svg>
);

const IconRanking = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 11h3.2v8H5v-8Zm5.4-6h3.2v14h-3.2V5Zm5.4 3.8H19V19h-3.2V8.8ZM4 20.8h16v1.7H4v-1.7Z" />
  </svg>
);

const IconPatreon = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8 14.6 8l5.7.8-4.1 4 1 5.7L12 15.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8L12 2.8Zm0 5.1-1.1 2.3-2.5.4 1.8 1.8-.4 2.5 2.2-1.2 2.2 1.2-.4-2.5 1.8-1.8-2.5-.4L12 7.9Z" />
  </svg>
);

const IconAdmin = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8 19 5.6v5.3c0 4.5-2.7 8.5-7 10.3-4.3-1.8-7-5.8-7-10.3V5.6l7-2.8Zm-2.8 8.4 1.8 1.8 4-4 1.7 1.7-5.7 5.7-3.5-3.5 1.7-1.7Z" />
  </svg>
);

const IconSupport = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3a8 8 0 0 0-8 8v4.4c0 1.3 1 2.3 2.3 2.3h1.4v-6.4H6.2V11a5.8 5.8 0 0 1 11.6 0v.3h-1.5v6.4h1.5v.6c0 .8-.6 1.4-1.4 1.4h-3.2V22h3.2a3.7 3.7 0 0 0 3.7-3.7V11a8 8 0 0 0-8-8Z" />
  </svg>
);

const IconChevron = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="m14.8 5.2-6.1 6.1a1 1 0 0 0 0 1.4l6.1 6.1 1.8-1.8-5.1-5 5.1-5-1.8-1.8Z" />
  </svg>
);

const IconBell = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8a5.7 5.7 0 0 0-5.7 5.7v3.1c0 .9-.3 1.8-.8 2.6L4 16.4v1.8h16v-1.8l-1.5-2.2a4.8 4.8 0 0 1-.8-2.6V8.5A5.7 5.7 0 0 0 12 2.8Zm-2.7 16.5a2.8 2.8 0 0 0 5.4 0H9.3Z" />
  </svg>
);

const IconGift = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M7.2 3.2c1.5 0 2.7.9 3.7 2.2.4.5.7 1 .9 1.5.2-.5.5-1 .9-1.5 1-1.3 2.2-2.2 3.7-2.2 1.7 0 3.1 1.3 3.1 3 0 .8-.3 1.5-.8 2H21v5h-1.8V21H4.8v-7.8H3v-5h2.3a2.9 2.9 0 0 1-.8-2c0-1.7 1.3-3 2.7-3Zm.1 2.4c-.3 0-.6.3-.6.7s.3.7.8.7h2.2c-.6-.8-1.4-1.4-2.4-1.4Zm9.1 0c-.9 0-1.8.6-2.4 1.4h2.3c.5 0 .8-.3.8-.7s-.3-.7-.7-.7ZM5.4 10.4v1.1h5.3v-1.1H5.4Zm7.9 0v1.1h5.3v-1.1h-5.3Zm-6 3.5v4.7h3.4v-4.7H7.3Zm6 0v4.7h3.4v-4.7h-3.4Z" />
  </svg>
);

const notificationTemplates: HeaderNotification[] = [
  {
    id: "daily-missions",
    title: "Misiones diarias",
    body: "Te faltan 5 misiones para completar la jornada.",
    href: "/misiones",
  },
  {
    id: "ranking-position",
    title: "Ranking actualizado",
    body: "Tienes un nuevo puesto en el ranking de kills.",
    href: "/ranking/kills",
  },
  {
    id: "garage-ready",
    title: "Garaje sincronizado",
    body: "Revisa tus dinos guardados y premios reclamados.",
    href: "/garaje",
  },
];

const primaryNavItems = [
  { href: "/", label: "Inicio", Icon: IconHome },
  { href: "/mapa", label: "Mapa vivo", Icon: IconMap },
  { href: "/amigos", label: "Amigos", Icon: IconFriends },
  { href: "/garaje", label: "Garaje", Icon: IconGarage },
  { href: "/tienda", label: "Tienda", Icon: IconStore },
  { href: "/games", label: "Games", Icon: IconDuel },
  { href: "/ranking", label: "Ranking", Icon: IconRanking },
];

const secondaryNavItems = [
  { href: "/admin", label: "Admin", Icon: IconAdmin },
  { href: "/patreon", label: "Patreon", Icon: IconPatreon },
  { href: "/soporte", label: "Soporte", Icon: IconSupport },
];

function formatRefuCoins(value: number) {
  return new Intl.NumberFormat("es-AR").format(value);
}

function todayRewardKey() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function todayNotificationKey(steamId: string) {
  return `oraculo:notifications-read:${steamId}:${todayRewardKey()}`;
}

const LOCAL_SESSION_KEY = "oraculo:local-steam-session:v1";
const LOCAL_REFUCOINS_BALANCE = 1000000;
const localSteamUser: ShellUser = {
  steamId: "76561198000000000",
  name: "Steam Local",
  avatar: "/oraculo/rp-server-emblem-round.webp",
  local: true,
};

export default function AppShell({ children }: Props) {
  const pathname = usePathname();
  const isMapPage = pathname?.startsWith("/mapa");
  const [coins, setCoins] = useState(1000);
  const [expanded, setExpanded] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [dailyGiftOpen, setDailyGiftOpen] = useState(false);
  const [dailyGiftClaimed, setDailyGiftClaimed] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [user, setUser] = useState<ShellUser | null>(null);
  const notificationRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const savedMode = window.localStorage.getItem("oraculo:sidebar-expanded");
    if (savedMode) setExpanded(savedMode === "true");

    const savedCoins = window.localStorage.getItem("refucoins");
    if (savedCoins) {
      setCoins(Number(savedCoins));
    } else {
      window.localStorage.setItem("refucoins", "1000");
    }

    setDailyGiftClaimed(window.localStorage.getItem("oraculo:daily-gift-date") === todayRewardKey());

    const handleCoinUpdate = () => {
      const updated = window.localStorage.getItem("refucoins");
      if (updated) setCoins(Number(updated));
    };

    const handleSidebarSet = (event: Event) => {
      const detail = (event as CustomEvent<{ expanded?: boolean }>).detail;
      if (typeof detail?.expanded !== "boolean") return;
      setExpanded(detail.expanded);
      window.localStorage.setItem("oraculo:sidebar-expanded", String(detail.expanded));
    };

    async function checkLogin() {
      if (window.localStorage.getItem(LOCAL_SESSION_KEY) === "true") {
        setUser(localSteamUser);
        window.localStorage.setItem("refucoins", String(LOCAL_REFUCOINS_BALANCE));
        setCoins(LOCAL_REFUCOINS_BALANCE);
        setUnreadNotifications(window.localStorage.getItem(todayNotificationKey(localSteamUser.steamId)) ? 0 : notificationTemplates.length);
        setAuthChecked(true);
        return;
      }

      try {
        const response = await fetch("/api/oraculo/garage", { cache: "no-store" });
        const data = await response.json();
        if (data?.success && data?.steamId) {
          const nextUser = {
            steamId: data.steamId,
            name: `Steam ${String(data.steamId).slice(-4)}`,
            avatar: "/oraculo/rp-server-emblem-round.webp",
          };
          setUser(nextUser);
          setUnreadNotifications(window.localStorage.getItem(todayNotificationKey(nextUser.steamId)) ? 0 : notificationTemplates.length);
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      } finally {
        setAuthChecked(true);
      }
    }

    checkLogin();
    window.addEventListener("refucoins_update", handleCoinUpdate);
    window.addEventListener("oraculo:sidebar:set", handleSidebarSet);
    return () => {
      window.removeEventListener("refucoins_update", handleCoinUpdate);
      window.removeEventListener("oraculo:sidebar:set", handleSidebarSet);
    };
  }, []);

  useEffect(() => {
    if (!notificationsOpen) return;

    const closePopovers = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notificationRef.current?.contains(target)) return;
      setNotificationsOpen(false);
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setNotificationsOpen(false);
    };

    document.addEventListener("pointerdown", closePopovers);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closePopovers);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [notificationsOpen]);

  function toggleSidebar() {
    setExpanded((current) => {
      const next = !current;
      window.localStorage.setItem("oraculo:sidebar-expanded", String(next));
      return next;
    });
  }

  function openNotifications() {
    if (!user) return;
    setNotificationsOpen((current) => {
      const next = !current;
      if (next) {
        window.localStorage.setItem(todayNotificationKey(user.steamId), "true");
        setUnreadNotifications(0);
      }
      return next;
    });
  }

  function openDailyGift() {
    if (!user || dailyGiftClaimed) return;
    setNotificationsOpen(false);
    setDailyGiftOpen(true);
  }

  function claimDailyGift() {
    if (!user) return;
    const today = todayRewardKey();
    if (window.localStorage.getItem("oraculo:daily-gift-date") === today) {
      setDailyGiftClaimed(true);
      return;
    }

    const current = Number(window.localStorage.getItem("refucoins") || "1000");
    const next = current + 2000;
    window.localStorage.setItem("refucoins", String(next));
    window.localStorage.setItem("oraculo:daily-gift-date", today);
    setCoins(next);
    setDailyGiftClaimed(true);
    window.dispatchEvent(new Event("refucoins_update"));
  }

  function enterLocalMode() {
    window.localStorage.setItem(LOCAL_SESSION_KEY, "true");
    window.localStorage.setItem("refucoins", String(LOCAL_REFUCOINS_BALANCE));
    setCoins(LOCAL_REFUCOINS_BALANCE);
    window.dispatchEvent(new Event("refucoins_update"));
    setUser(localSteamUser);
    setUnreadNotifications(window.localStorage.getItem(todayNotificationKey(localSteamUser.steamId)) ? 0 : notificationTemplates.length);
  }

  function logoutLocalMode() {
    window.localStorage.removeItem(LOCAL_SESSION_KEY);
    setUser(null);
  }

  const isAuthGate = !authChecked || (!user && !pathname?.startsWith("/admin"));

  return (
    <div className={`app-shell ${expanded ? "is-expanded" : "is-compact"} ${isMapPage ? "is-map-page" : ""}`}>
      {!isAuthGate ? (
      <header className="app-header">
        <Link href="/" className="header-logo-container" aria-label="Ir al inicio">
          <img
            className="header-logo-img"
            src="/oraculo/rp-server-emblem-round.webp"
            alt=""
            aria-hidden="true"
          />
          <img
            className="header-wordmark-img"
            src="/oraculo/refugio-primitivo-wordmark-transparent.webp"
            alt="Refugio Primitivo"
          />
        </Link>

        <div className="header-actions">
          {user ? (
            <div className="refucoin-badge" title="Tus RefuCoins disponibles">
              <img className="coin-mark-img" src="/oraculo/refucoin.webp" alt="" aria-hidden="true" />
              <span>{formatRefuCoins(coins)}</span>
            </div>
          ) : null}

          {user ? (
            <div className="notification-center" ref={notificationRef}>
              <button
                className="notification-button"
                type="button"
                aria-label="Ver notificaciones"
                aria-expanded={notificationsOpen}
                onClick={openNotifications}
              >
                <IconBell className="notification-icon" />
                {unreadNotifications > 0 ? <span>{unreadNotifications}</span> : null}
              </button>
              {notificationsOpen ? (
                <div className="notification-popover notification-feed" role="status">
                  <strong>Notificaciones</strong>
                  {unreadNotifications > 0 ? (
                    notificationTemplates.map((item) => (
                      <Link href={item.href} key={item.id} onClick={() => setNotificationsOpen(false)}>
                        <span>{item.title}</span>
                        <p>{item.body}</p>
                      </Link>
                    ))
                  ) : (
                    <div className="notification-empty">
                      <span>No tenes notificaciones</span>
                      <p>Cuando haya novedades de misiones, ranking o garaje van a aparecer aca.</p>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          ) : null}

          {user ? (
            <div className="daily-gift-center">
              <button
                className={`notification-button daily-gift-button ${dailyGiftClaimed ? "is-claimed" : "is-ready"}`}
                type="button"
                aria-label={dailyGiftClaimed ? "Regalo diario reclamado" : "Abrir regalo diario"}
                aria-expanded={dailyGiftOpen}
                onClick={openDailyGift}
                disabled={dailyGiftClaimed}
              >
                <IconGift className="notification-icon" />
                {!dailyGiftClaimed ? <span>!</span> : null}
              </button>
            </div>
          ) : null}

          {user ? (
            <div className="user-profile-badge" title={user.steamId}>
              <img src={user.avatar} className="user-avatar" alt="" aria-hidden="true" />
              <span>
                <strong>{user.name}</strong>
                <small>{user.steamId}</small>
              </span>
              {user.local ? (
                <button type="button" onClick={logoutLocalMode}>Salir</button>
              ) : (
                <a href="/api/auth/steam/logout?next=/">Salir</a>
              )}
            </div>
          ) : null}
        </div>
      </header>
      ) : null}

      <div className="primitive-motion" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {!authChecked ? (
        <main className="steam-gate">
          <section className="steam-gate-panel">
            <span>Validando Steam</span>
            <h1>Preparando Refugio</h1>
            <p>Estamos revisando tu sesion antes de abrir el panel.</p>
          </section>
        </main>
      ) : !user && !pathname?.startsWith("/admin") ? (
        <main className="steam-gate">
          <Link href="/" className="steam-gate-brand" aria-label="Ir al inicio">
            <img
              className="steam-gate-brand-emblem"
              src="/oraculo/rp-server-emblem-round.webp"
              alt=""
              aria-hidden="true"
            />
            <img
              className="steam-gate-brand-wordmark"
              src="/oraculo/refugio-primitivo-wordmark-transparent.webp"
              alt="Refugio Primitivo"
            />
          </Link>
          <section className="steam-gate-panel">
            <img src="/oraculo/rp-server-emblem-round.webp" alt="" aria-hidden="true" />
            <span>Acceso Steam</span>
            <h1>Inicia sesion para entrar</h1>
            <p>El inicio, ranking, misiones, ruleta, garaje y recompensas se desbloquean con tu cuenta de Steam.</p>
            <a href={`/api/auth/steam/login?next=${encodeURIComponent(pathname || "/")}`} className="steam-login-btn">
              Conectar Steam
            </a>
            <button className="steam-local-btn" type="button" onClick={enterLocalMode}>
              Entrar modo local
            </button>
          </section>
        </main>
      ) : (
        <div className="app-container">
          <aside className="app-sidebar" aria-label="Navegacion principal">
          <button
            className="sidebar-toggle"
            type="button"
            onClick={toggleSidebar}
            aria-label={expanded ? "Compactar menu" : "Expandir menu"}
            aria-expanded={expanded}
          >
            <IconChevron className="sidebar-toggle-icon" />
            <span>{expanded ? "Compactar" : "Abrir"}</span>
          </button>

          <nav className="sidebar-nav sidebar-nav-main">
            {primaryNavItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  href={item.href}
                  className={`sidebar-link ${isActive ? "active" : ""}`}
                  key={item.href}
                  title={expanded ? undefined : item.label}
                >
                  <span className="sidebar-icon-wrap" aria-hidden="true">
                    <item.Icon className="sidebar-icon" />
                  </span>
                  <span className="sidebar-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <nav className="sidebar-nav sidebar-nav-bottom" aria-label="Accesos secundarios">
            {secondaryNavItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== "/" && pathname?.startsWith(item.href));
              return (
                <Link
                  href={item.href}
                  className={`sidebar-link ${isActive ? "active" : ""}`}
                  key={item.href}
                  title={expanded ? undefined : item.label}
                >
                  <span className="sidebar-icon-wrap" aria-hidden="true">
                    <item.Icon className="sidebar-icon" />
                  </span>
                  <span className="sidebar-label">{item.label}</span>
                </Link>
              );
            })}
          </nav>
          </aside>

          <main className="app-main">{children}</main>
        </div>
      )}

      {dailyGiftOpen && user ? (
        <div className="daily-gift-modal" role="dialog" aria-modal="true" aria-label="Regalo diario">
          <button className="daily-gift-backdrop" type="button" aria-label="Cerrar regalo" onClick={() => setDailyGiftOpen(false)} />
          <section className="daily-gift-panel">
            <div className="daily-gift-confetti" aria-hidden="true">
              {Array.from({ length: 34 }).map((_, index) => (
                <i
                  key={index}
                  style={
                    {
                      "--gift-left": `${(index * 29) % 100}%`,
                      "--gift-drift": `${((index % 7) - 3) * 18}px`,
                      "--gift-color": ["#d8b76d", "#00f0c8", "#f46d4f", "#f3d889", "#8fd9ff"][index % 5],
                      "--gift-delay": `${(index % 10) * -0.11}s`,
                    } as React.CSSProperties
                  }
                />
              ))}
            </div>
            <img src="/oraculo/refucoin.webp" alt="" aria-hidden="true" />
            <span>Regalo diario</span>
            <h2>Ganaste 2.000 monedas</h2>
            <p>Reclama el premio para sumarlo a tu cuenta Steam.</p>
            <button type="button" onClick={claimDailyGift} disabled={dailyGiftClaimed}>
              {dailyGiftClaimed ? "Reclamado" : "Reclamar"}
            </button>
          </section>
        </div>
      ) : null}
    </div>
  );
}
