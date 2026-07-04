import Link from "next/link";

export default function GamesPage() {
  return (
    <main className="games-page">
      <section className="games-hero games-maintenance">
        <div>
          <span className="home-v5-kicker">Modulo en desarrollo</span>
          <h1>Games</h1>
          <p>
            Esta seccion esta en mantenimiento. Los juegos del refugio se van a mostrar cuando esten listos para usarse
            sin pruebas abiertas.
          </p>
          <div className="games-maintenance-actions">
            <Link href="/">Volver al inicio</Link>
            <Link href="/ranking">Ver ranking</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
