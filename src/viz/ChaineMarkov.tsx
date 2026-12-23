import { useState } from 'react';

/**
 * Visualisation d'une chaîne de Markov à 2 états (Calme C / Crise K) :
 * P = [[1 - a, a], [b, 1 - b]].
 * Affiche l'évolution de p_n = P(X_n = C) pour n = 0..20, la loi stationnaire pi_C = b / (a + b)
 * et la seconde valeur propre lambda_2 = 1 - a - b qui gouverne la vitesse de convergence.
 */
export function ChaineMarkov() {
  const [a, setA] = useState(0.15); // P(C -> K)
  const [b, setB] = useState(0.35); // P(K -> C)
  const [p0, setP0] = useState(1.0); // P(X_0 = C)

  const piC = b / (a + b);
  const lam2 = 1 - a - b;
  const N = 20;

  const probs: number[] = [];
  let p = p0;
  for (let n = 0; n <= N; n++) {
    probs.push(p);
    p = p * (1 - a) + (1 - p) * b;
  }

  const W = 380;
  const H = 220;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xOf = (n: number) => padL + (n / N) * plotW;
  const yOf = (val: number) => padT + (1 - val) * plotH;

  const path = probs
    .map((val, n) => `${n === 0 ? 'M' : 'L'} ${xOf(n).toFixed(1)} ${yOf(val).toFixed(1)}`)
    .join(' ');

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          a = P(Calme → Crise) : {a.toFixed(2)}
          <input type="range" min={0.05} max={0.6} step={0.05} value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label>
          b = P(Crise → Calme) : {b.toFixed(2)}
          <input type="range" min={0.05} max={0.6} step={0.05} value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
        <label>
          Initial p₀ = P(X₀ = Calme) : {p0.toFixed(1)}
          <input type="range" min={0} max={1} step={0.1} value={p0} onChange={(e) => setP0(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 420, margin: '0 auto' }} role="img" aria-label="Convergence d'une chaîne de Markov à deux états vers sa distribution stationnaire">
        <line x1={padL} y1={yOf(0)} x2={W - padR} y2={yOf(0)} className="axis" />
        <line x1={padL} y1={padT} x2={padL} y2={yOf(0)} className="axis" />
        {/* Droite stationnaire pi_C */}
        <line
          x1={padL}
          y1={yOf(piC)}
          x2={W - padR}
          y2={yOf(piC)}
          stroke="var(--error)"
          strokeDasharray="5 4"
          strokeWidth="1.8"
        />
        {/* Courbe p_n */}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth="2.2" />
        {probs.map((val, n) => (
          <circle key={n} cx={xOf(n)} cy={yOf(val)} r={2.8} fill="var(--accent)" />
        ))}
        <text x={padL - 6} y={yOf(1) + 4} textAnchor="end" className="tick">1</text>
        <text x={padL - 6} y={yOf(0.5) + 4} textAnchor="end" className="tick">0.5</text>
        <text x={padL - 6} y={yOf(0) + 4} textAnchor="end" className="tick">0</text>
        {[0, 5, 10, 15, 20].map((k) => (
          <text key={k} x={xOf(k)} y={H - 8} textAnchor="middle" className="tick">{k}</text>
        ))}
      </svg>

      <div className="legend">
        <span>Loi stationnaire : π = (<strong>{(piC * 100).toFixed(1)} %</strong> Calme, <strong>{((1 - piC) * 100).toFixed(1)} %</strong> Crise)</span>
        <span>Valeur propre λ₂ = 1 − a − b = <strong>{lam2.toFixed(2)}</strong> (erreur ∝ |λ₂|ⁿ)</span>
      </div>
    </div>
  );
}
