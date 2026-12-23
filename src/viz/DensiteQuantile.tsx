import { useState } from 'react';

type LoiId = 'normale' | 'exponentielle' | 'gamma';

function erfApprox(x: number): number {
  const s = x < 0 ? -1 : 1;
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const poly =
    t *
    (0.254829592 +
      t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return s * (1 - poly * Math.exp(-a * a));
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erfApprox(z / Math.SQRT2));
}

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

/**
 * Visualisation interactive d'une densité continue f_X et de sa fonction de répartition F_X(x0) = P(X <= x0) :
 * permet d'explorer les lois Normale N(0, sigma^2), Exponentielle E(lambda) et Gamma(nu entier).
 */
export function DensiteQuantile() {
  const [loi, setLoi] = useState<LoiId>('normale');
  const [param, setParam] = useState(1.0); // sigma (normale), lambda (exp), nu entier (gamma)
  const [x0, setX0] = useState(0.5);

  const nu = Math.max(1, Math.min(5, Math.round(param)));

  let xMin = -4;
  let xMax = 4;
  let yMax = 0.6;
  let pdf: (x: number) => number;
  let cdf: (x: number) => number;
  let mean = 0;
  let std = 1;

  if (loi === 'normale') {
    const sigma = Math.max(0.4, param);
    xMin = -4;
    xMax = 4;
    yMax = Math.max(0.5, 1 / (sigma * Math.sqrt(2 * Math.PI)) * 1.15);
    pdf = (x) => Math.exp(-0.5 * (x / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));
    cdf = (x) => normalCdf(x / sigma);
    mean = 0;
    std = sigma;
  } else if (loi === 'exponentielle') {
    const lam = Math.max(0.3, param);
    xMin = 0;
    xMax = 8;
    yMax = Math.max(0.6, lam * 1.15);
    pdf = (x) => (x < 0 ? 0 : lam * Math.exp(-lam * x));
    cdf = (x) => (x < 0 ? 0 : 1 - Math.exp(-lam * x));
    mean = 1 / lam;
    std = 1 / lam;
  } else {
    // Gamma(nu) pour nu entier dans {1, 2, 3, 4, 5}
    xMin = 0;
    xMax = 12;
    const fact = factorial(nu - 1);
    const mode = Math.max(0, nu - 1);
    const peak = nu === 1 ? 1 : (Math.pow(mode, nu - 1) * Math.exp(-mode)) / fact;
    yMax = Math.max(0.4, peak * 1.2);
    pdf = (x) => (x <= 0 ? (nu === 1 && x === 0 ? 1 : 0) : (Math.pow(x, nu - 1) * Math.exp(-x)) / fact);
    // Pour nu entier : F(x) = 1 - e^{-x} sum_{k=0}^{nu-1} x^k / k!
    cdf = (x) => {
      if (x <= 0) return 0;
      let s = 0;
      let term = 1;
      for (let k = 0; k < nu; k++) {
        if (k > 0) term *= x / k;
        s += term;
      }
      return Math.max(0, Math.min(1, 1 - Math.exp(-x) * s));
    };
    mean = nu;
    std = Math.sqrt(nu);
  }

  const clampedX0 = Math.max(xMin, Math.min(xMax, x0));
  const probLeft = cdf(clampedX0);
  const probRight = 1 - probLeft;

  const W = 380;
  const H = 220;
  const padL = 32;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xOf = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const yOf = (y: number) => padT + (1 - Math.min(y, yMax) / yMax) * plotH;

  const N = 120;
  const curvePts: string[] = [];
  const areaPts: string[] = [`M ${xOf(xMin).toFixed(1)} ${yOf(0).toFixed(1)}`];

  for (let i = 0; i <= N; i++) {
    const x = xMin + ((xMax - xMin) * i) / N;
    const y = pdf(x);
    curvePts.push(`${i === 0 ? 'M' : 'L'} ${xOf(x).toFixed(1)} ${yOf(y).toFixed(1)}`);
    if (x <= clampedX0) {
      areaPts.push(`L ${xOf(x).toFixed(1)} ${yOf(y).toFixed(1)}`);
    }
  }
  areaPts.push(`L ${xOf(clampedX0).toFixed(1)} ${yOf(pdf(clampedX0)).toFixed(1)}`);
  areaPts.push(`L ${xOf(clampedX0).toFixed(1)} ${yOf(0).toFixed(1)} Z`);

  const handleLoiChange = (next: LoiId) => {
    setLoi(next);
    if (next === 'normale') {
      setParam(1.0);
      setX0(-1.65);
    } else if (next === 'exponentielle') {
      setParam(0.8);
      setX0(1.5);
    } else {
      setParam(3);
      setX0(3.0);
    }
  };

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Loi à densité :
          <select value={loi} onChange={(e) => handleLoiChange(e.target.value as LoiId)}>
            <option value="normale">Normale N(0, σ²)</option>
            <option value="exponentielle">Exponentielle E(λ)</option>
            <option value="gamma">Gamma γ(ν)</option>
          </select>
        </label>
        {loi === 'normale' && (
          <label>
            Écart-type σ : {param.toFixed(1)}
            <input type="range" min={0.5} max={2.0} step={0.1} value={param} onChange={(e) => setParam(Number(e.target.value))} />
          </label>
        )}
        {loi === 'exponentielle' && (
          <label>
            Intensité λ : {param.toFixed(1)}
            <input type="range" min={0.3} max={2.0} step={0.1} value={param} onChange={(e) => setParam(Number(e.target.value))} />
          </label>
        )}
        {loi === 'gamma' && (
          <label>
            Paramètre ν : {nu}
            <input type="range" min={1} max={5} step={1} value={nu} onChange={(e) => setParam(Number(e.target.value))} />
          </label>
        )}
        <label>
          Seuil x₀ : {clampedX0.toFixed(2)}
          <input
            type="range"
            min={xMin}
            max={xMax}
            step={loi === 'normale' ? 0.05 : 0.1}
            value={clampedX0}
            onChange={(e) => setX0(Number(e.target.value))}
          />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 420, margin: '0 auto' }} role="img" aria-label="Densité de probabilité et aire F_X(x0)">
        <line x1={padL} y1={yOf(0)} x2={W - padR} y2={yOf(0)} className="axis" />
        <line x1={padL} y1={padT} x2={padL} y2={yOf(0)} className="axis" />
        {/* Aire P(X <= x0) */}
        <path d={areaPts.join(' ')} fill="var(--accent)" fillOpacity="0.25" />
        {/* Courbe de densité */}
        <path d={curvePts.join(' ')} fill="none" stroke="var(--accent)" strokeWidth="2.2" />
        {/* Barre verticale en x0 */}
        <line x1={xOf(clampedX0)} y1={yOf(0)} x2={xOf(clampedX0)} y2={yOf(pdf(clampedX0))} stroke="var(--error)" strokeWidth="2" strokeDasharray="4 3" />
        <circle cx={xOf(clampedX0)} cy={yOf(0)} r={3.5} fill="var(--error)" />
        <text x={xOf(xMin)} y={H - 8} className="tick">{xMin}</text>
        <text x={xOf(xMax)} y={H - 8} textAnchor="end" className="tick">{xMax}</text>
        {xOf(clampedX0) > padL + 22 && xOf(clampedX0) < W - padR - 22 && (
          <text x={xOf(clampedX0)} y={H - 8} textAnchor="middle" className="tick">x₀</text>
        )}
      </svg>

      <div className="legend">
        <span>F_X(x₀) = P(X ≤ x₀) = <strong>{(probLeft * 100).toFixed(1)} %</strong> · P(X &gt; x₀) = <strong>{(probRight * 100).toFixed(1)} %</strong></span>
        <span>E(X) = {mean.toFixed(2)} · σ(X) = {std.toFixed(2)}</span>
      </div>
    </div>
  );
}
