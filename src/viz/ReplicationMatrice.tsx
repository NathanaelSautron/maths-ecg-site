import { useState } from 'react';

/**
 * Réplication d'un payoff (Yu, Yd) dans un marché à 2 états avec une obligation sans risque
 * (payoff 1+r dans les 2 états) et une action (payoffs Su, Sd).
 * Système matriciel AX = Y avec A = [[1+r, Su], [1+r, Sd]], X = [alpha, beta].
 */
export function ReplicationMatrice() {
  const [su, setSu] = useState(120);
  const [sd, setSd] = useState(80);
  const [strike, setStrike] = useState(100);
  const r = 0.05;
  const s0 = 100;

  const yu = Math.max(0, su - strike);
  const yd = Math.max(0, sd - strike);
  const det = (1 + r) * (sd - su);
  const inversible = Math.abs(det) > 1e-9;

  // A = [[1+r, su], [1+r, sd]] -> det = (1+r)(sd - su)
  // beta = (yu - yd) / (su - sd)
  // alpha = (yu - beta * su) / (1 + r)
  const beta = inversible ? (yu - yd) / (su - sd) : 0;
  const alpha = inversible ? (yu - beta * su) / (1 + r) : 0;
  const prix0 = alpha + beta * s0;

  const W = 620;
  const H = 190;
  const bars = [
    { label: 'Hausse : Action', val: su, col: 'var(--muted)' },
    { label: 'Hausse : Call Yu', val: yu, col: 'var(--accent)' },
    { label: 'Baisse : Action', val: sd, col: 'var(--muted)' },
    { label: 'Baisse : Call Yd', val: yd, col: 'var(--accent)' },
  ];
  const maxV = Math.max(10, ...bars.map((b) => b.val));

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Action en hausse Sᵤ = {su} €
          <input type="range" min={90} max={150} step={5} value={su} onChange={(e) => setSu(Number(e.target.value))} />
        </label>
        <label>
          Action en baisse S_d = {sd} €
          <input type="range" min={50} max={110} step={5} value={sd} onChange={(e) => setSd(Number(e.target.value))} />
        </label>
        <label>
          Prix d’exercice K = {strike} €
          <input type="range" min={70} max={130} step={5} value={strike} onChange={(e) => setStrike(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Payoffs de l'action et du call dans les deux états">
        <line x1="40" y1="150" x2="600" y2="150" className="axis" />
        {bars.map((b, i) => {
          const x = 60 + i * 135;
          const h = (b.val / maxV) * 115;
          return (
            <g key={b.label}>
              <rect x={x} y={150 - h} width={72} height={h} rx={4} fill={b.col} opacity={0.82} />
              <text x={x + 36} y={144 - h} textAnchor="middle" className="tick">
                {b.val} €
              </text>
              <text x={x + 36} y={168} textAnchor="middle" className="tick">
                {b.label}
              </text>
            </g>
          );
        })}
      </svg>

      {!inversible ? (
        <div className="callout err">
          <p>
            <strong>det(A) = 0 (Sᵤ = S_d) :</strong> les deux colonnes sont colinéaires, la matrice n’est pas inversible — on ne peut pas répliquer
            un payoff quelconque.
          </p>
        </div>
      ) : (
        <div className="legend">
          <span>
            <strong>det(A) =</strong> {det.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ≠ 0
          </span>
          <span>
            <strong>Portefeuille réplicant :</strong> β = {beta.toLocaleString('fr-FR', { maximumFractionDigits: 3 })} action, α ={' '}
            {alpha.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} € sans risque (r = 5 %)
          </span>
          <span>
            <strong>Coût initial (prix) :</strong> {prix0.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} €
          </span>
        </div>
      )}
    </div>
  );
}
