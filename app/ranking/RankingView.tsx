import Link from "next/link";
import type { ReactElement } from "react";

type BoardId = "kills" | "muertes" | "tiempojugado" | "supervivencia";

type IconProps = {
  className?: string;
};

type RankingLeader = {
  name: string;
  score: string;
  dino?: string;
  isViewer?: boolean;
};

const IconKills = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6.2 3.2 5.8 5.8 5.8-5.8 3 3-5.8 5.8 5.8 5.8-3 3-5.8-5.8-5.8 5.8-3-3 5.8-5.8-5.8-5.8 3-3Z" />
  </svg>
);

const IconHours = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm1.2 4v4.3l3.4 2-.9 1.7-4.7-2.8V7h2.2Z" />
  </svg>
);

const IconSurvival = ({ className }: IconProps) => (
  <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.8c4.6 3.1 7 6.2 7 9.4 0 4.4-3.1 8.2-7 8.2s-7-3.8-7-8.2c0-3.2 2.4-6.3 7-9.4Zm0 4.2c-2.6 2.1-4 3.9-4 5.5 0 2.7 1.8 5 4 5s4-2.3 4-5c0-1.6-1.4-3.4-4-5.5Zm1 3.2v6h-2v-6h2Z" />
  </svg>
);

const playerNames = [
  "Raptor_Arg",
  "NieblaSur",
  "Ceniza",
  "Tirano",
  "Delta",
  "Mordida",
  "Faro",
  "Valle",
  "Norte",
  "Sombra",
  "Garra",
  "Bruma",
  "Colmillo",
  "Hueso",
  "Tundra",
  "Aullido",
  "Pantano",
  "Quilla",
  "Sauce",
  "Eco",
  "Furia",
  "Risco",
  "Daga",
  "Nido",
  "ApexSur",
  "Rastro",
  "Piedra",
  "Fauce",
  "Raiz",
  "Trueno",
  "Selva",
  "Cicatriz",
  "Espina",
  "Cobre",
  "Lanza",
  "Barranco",
  "Grieta",
  "Cazador",
  "Lluvia",
  "Fang",
  "Veloz",
  "Arenisca",
  "Marea",
  "Nox",
  "Caiman",
  "Pampa",
  "Surco",
  "Brasa",
  "Titan",
  "Cuenca",
];

function makeLeaders(unit: string, start: number, step: number): RankingLeader[] {
  return playerNames.map((name, index) => {
    const score = `${Math.max(start - index * step, 1)} ${unit}`;
    if (index === 17) {
      return {
        name: "Steam Local",
        score,
        isViewer: true,
      };
    }

    return {
      name,
      score,
    };
  });
}

const survivalDinos = [
  "Tyrannosaurus",
  "Deinosuchus",
  "Triceratops",
  "Stegosaurus",
  "Kentrosaurus",
  "Carnotaurus",
  "Omniraptor",
  "Ceratosaurus",
  "Maiasaura",
  "Pteranodon",
  "Tenontosaurus",
];

function makeSurvivalLeaders(): RankingLeader[] {
  return playerNames.map((name, index) => {
    const hours = Math.max(342 - index * 6, 24);
    const minutes = (55 - index * 7 + 60) % 60;
    const score = `${hours}h ${String(minutes).padStart(2, "0")}m`;
    const dino = survivalDinos[index % survivalDinos.length];

    if (index === 17) {
      return {
        name: "Steam Local",
        score,
        dino,
        isViewer: true,
      };
    }

    return {
      name,
      score,
      dino,
    };
  });
}

const rankingBoards = {
  kills: {
    title: "Kills",
    label: "Kills",
    subtitle: "Jugadores con mas bajas confirmadas.",
    image: "/oraculo/ranking-jungle-arena.png",
    Icon: IconKills,
    leaders: makeLeaders("kills", 512, 8),
  },
  muertes: {
    title: "Muertes",
    label: "Muertes",
    subtitle: "Jugadores con mas muertes registradas.",
    image: "/oraculo/ranking-jungle-arena.png",
    Icon: IconKills,
    leaders: makeLeaders("muertes", 96, 2),
  },
  tiempojugado: {
    title: "Tiempo jugado",
    label: "Tiempo jugado",
    subtitle: "Jugadores con mas horas acumuladas.",
    image: "/oraculo/ranking-jungle-arena.png",
    Icon: IconHours,
    leaders: makeLeaders("h", 1280, 17),
  },
  supervivencia: {
    title: "Supervivencia total",
    label: "Supervivencia",
    subtitle: "Mayor tiempo total vivo con el dinosaurio jugado.",
    image: "/oraculo/ranking-jungle-arena.png",
    Icon: IconSurvival,
    leaders: makeSurvivalLeaders(),
  },
} satisfies Record<BoardId, {
  title: string;
  label: string;
  subtitle: string;
  image: string;
  Icon: (props: IconProps) => ReactElement;
  leaders: RankingLeader[];
}>;

export const rankingBoardIds = Object.keys(rankingBoards) as BoardId[];

export function isRankingBoardId(value: string): value is BoardId {
  return value in rankingBoards;
}

export default function RankingView({ boardId }: { boardId: BoardId }) {
  const board = rankingBoards[boardId];

  return (
    <main className="home-v5 ranking-page">
      <section className="ranking-hero">
        <div>
          <span className="home-v5-kicker">Competencia del refugio</span>
          <h1>Ranking</h1>
          <p>{board.subtitle}</p>
        </div>
      </section>

      <nav className="ranking-tabs" aria-label="Tipos de ranking">
        {rankingBoardIds.map((id) => (
          <Link className={id === boardId ? "is-active" : ""} href={`/ranking/${id}`} key={id}>
            {rankingBoards[id].label}
          </Link>
        ))}
      </nav>

      <section className="home-v5-section ranking-section" aria-label={`Ranking de ${board.title}`}>
        <article className="ranking-board-single">
          <img className="home-v5-fame-bg" src={board.image} alt="" aria-hidden="true" />
          <div className="home-v5-fame-title">
            <span>
              <board.Icon className="home-v5-fame-icon" />
            </span>
            <h2>{board.title}</h2>
          </div>
          <ol>
            {board.leaders.map((leader) => (
              <li className={leader.isViewer ? "is-viewer" : ""} key={leader.name}>
                <span>
                  {leader.name}
                  {leader.dino ? <small>{leader.dino}</small> : null}
                  {leader.isViewer ? <em>Tu perfil</em> : null}
                </span>
                <strong>{leader.score}</strong>
              </li>
            ))}
          </ol>
        </article>
      </section>
    </main>
  );
}
