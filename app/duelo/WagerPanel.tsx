"use client";

type Props = {
  stake: number;
  playerCoins: number;
  enemyCoins: number;
  message: string | null;
  disabled?: boolean;
  onStakeChange: (stake: number) => void;
};

export default function WagerPanel({
  stake,
  playerCoins,
  enemyCoins,
  message,
  disabled,
  onStakeChange,
}: Props) {
  const pot = stake * 2;
  const canPay = playerCoins >= stake && enemyCoins >= stake;

  return (
    <section className="duel-wager glass-panel">
      <div className="duel-section-title">
        <div>
          <span className="kicker">Paso 3</span>
          <h2>Apuesta igualada</h2>
          <p>Quien publica y quien acepta ponen la misma cantidad. El ganador cobra todo el bote.</p>
        </div>
      </div>

      <div className="duel-wager-grid">
        <div>
          <span>Tu cuenta</span>
          <strong>{playerCoins}</strong>
          <small>Monedas disponibles</small>
        </div>
        <label>
          Apuesta por jugador
          <input
            className="form-control"
            type="number"
            min="10"
            step="10"
            value={stake}
            onChange={(event) => onStakeChange(Number(event.target.value))}
            disabled={disabled}
          />
        </label>
        <div>
          <span>Retador</span>
          <strong>{enemyCoins}</strong>
          <small>Monedas disponibles</small>
        </div>
        <div className={`duel-pot ${canPay ? "" : "is-blocked"}`}>
          <span>Bote total</span>
          <strong>{pot}</strong>
          <small>{canPay ? "Listo para iniciar" : "Saldo insuficiente"}</small>
        </div>
      </div>

      {message ? <p className="duel-wager-message">{message}</p> : null}
    </section>
  );
}
