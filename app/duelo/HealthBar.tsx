type Props = {
  label: string;
  current: number;
  max: number;
  side?: "player" | "enemy";
};

export default function HealthBar({ label, current, max, side = "player" }: Props) {
  const percent = Math.max(0, Math.min(100, Math.round((current / max) * 100)));

  return (
    <div className={`duel-health ${percent <= 25 ? "is-low" : ""}`} data-side={side}>
      <div className="duel-health-top">
        <span>{label}</span>
        <strong>
          {current} / {max}
        </strong>
      </div>
      <div className="duel-health-track" aria-label={`Vida de ${label}: ${percent}%`}>
        <span style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
