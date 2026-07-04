import PatreonDiscordGate from "../PatreonDiscordGate";

type PatronPlan = {
  id: string;
  title: string;
  price: string;
  image: string;
  badge: string;
  garageSlots: number;
  benefits: string[];
};

const patronPlans: PatronPlan[] = [
  {
    id: "superviviente",
    title: "Superviviente",
    price: "5$/mes",
    image: "/oraculo/patreon-superviviente.png",
    badge: "Entrada",
    garageSlots: 5,
    benefits: ["25.000 RefuCoins/mes", "Rol exclusivo Discord", "5 slots de garaje", "2 tiradas en la ruleta", "Skins del rango"],
  },
  {
    id: "prime",
    title: "Prime",
    price: "10$/mes",
    image: "/oraculo/patreon-prime.png",
    badge: "Popular",
    garageSlots: 10,
    benefits: ["50.000 RefuCoins/mes", "Rol exclusivo Discord", "10 slots de garaje", "5 tiradas ruleta", "Acceso VIP sin colas", "Skins Prime y Superviviente"],
  },
  {
    id: "ancestral",
    title: "Ancestral",
    price: "15$/mes",
    image: "/oraculo/patreon-ancestral.png",
    badge: "Maximo",
    garageSlots: 20,
    benefits: ["75.000 RefuCoins/mes", "Rango exclusivo Discord", "20 slots de garaje", "10 tiradas ruleta", "Acceso VIP sin colas", "Skin personalizada exclusiva"],
  },
];

export default function PatreonPage() {
  return (
    <main className="home-v5 patron-page">
      <section className="patron-hero">
        <div>
          <span className="home-v5-kicker">Apoyo del refugio</span>
          <h1>Patreon</h1>
          <p>Rangos para apoyar el servidor y recibir beneficios mensuales dentro de Refugio Primitivo.</p>
        </div>
      </section>

      <section className="home-v5-section patron-section" aria-label="Rangos Patreon">
        <div className="patron-tier-grid">
          {patronPlans.map((plan) => (
            <article className={`patron-tier-card ${plan.title === "Prime" ? "is-featured" : ""}`} key={plan.title}>
              <img src={plan.image} alt="" aria-hidden="true" />
              <div>
                <span>{plan.badge}</span>
                <h2>{plan.title}</h2>
                <strong>{plan.price}</strong>
                <ul>
                  {plan.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
                <PatreonDiscordGate tier={plan.title}>Elegir Patreon</PatreonDiscordGate>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
