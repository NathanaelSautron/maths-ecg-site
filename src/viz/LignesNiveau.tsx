import { useState } from 'react';

/**
 * Lignes de niveau de la variance d'un portefeuille à 2 actifs :
 * f(w1, w2) = s1^2 w1^2 + s2^2 w2^2 + 2 rho s1 s2 w1 w2,
 * avec la droite budgétaire w1 + w2 = 1 et le portefeuille de variance minimale.
 */
export function LignesNiveau() {
  const [s1, setS1] = useState(20); // %
  const [s2, setS2] = useState(12); // %
  const [rho, setRho] = useState(0.2);

  const a = (s1 / 100) ** 2;
  const b = (s2 / 100) ** 2;
  const c = rho * (s1 / 100) * (s2 / 100);

  // Portefeuille de variance minimale sous w1 + w2 = 1 :
  // w1* = (s2^2 - cov) / (s1^2 + s2^2 - 2 cov)
  const denom = a + b - 2 * c;
  const w1Min = denom > 1e-12 ? (b - c) / denom : 0.5;
  const w2Min = 1 - w1Min;
  const varMin = a * w1Min * w1Min + b * w2Min * w2Min + 2 * c * w1Min * w2Min;
  const volMin = Math.sqrt(Math.max(0, varMin)) * 100;

  // Repère SVG sur [-0.3, 1.3] x [-0.3, 1.3]
  const W = 420;
  const H = 340;
  const pad = 38;
  const xMin = -0.3;
  const xMax = 1.3;
  const xOf = (x: number) => pad + ((x - xMin) / (xMax - xMin)) * (W - 2 * pad);
  const yOf = (y: number) => H - pad - ((y - xMin) / (xMax - xMin)) * (H - 2 * pad);

  // Génère les ellipses f(w1, w2) = niveau^2 par paramétrage polaire en base propre
  // Matrice symétrique [[a, c], [c, b]]
  const tr = a + b;
  const disc = Math.sqrt(Math.max(0, (a - b) ** 2 + 4 * c * c));
  const lam1 = Math.max(1e-6, (tr + disc) / 2);
  const lam2 = Math.max(1e-6, (tr - disc) / 2);
  const theta = 0.5 * Math.atan2(2 * c, a - b);
  const ct = Math.cos(theta);
  const st = Math.sin(theta);

  const niveauxVol = [0.06, 0.1, 0.14, 0.18, 0.22];
  const ellipsePath = (vol: number) => {
    const r1 = vol / Math.sqrt(lam1);
    const r2 = vol / Math.sqrt(lam2);
    const pts: string[] = [];
    for (let k = 0; k <= 72; k++) {
      const t = (2 * Math.PI * k) / 72;
      const u = r1 * Math.cos(t);
      const v = r2 * Math.sin(t);
      const w1 = ct * u - st * v;
      const w2 = st * u + ct * v;
      pts.push(`${xOf(w1).toFixed(1)},${yOf(w2).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Volatilité actif 1 (σ₁) : {s1} %
          <input type="range" min={8} max={35} step={1} value={s1} onChange={(e) => setS1(Number(e.target.value))} />
        </label>
        <label>
          Volatilité actif 2 (σ₂) : {s2} %
          <input type="range" min={8} max={35} step={1} value={s2} onChange={(e) => setS2(Number(e.target.value))} />
        </label>
        <label>
          Corrélation ρ : {rho.toFixed(2)}
          <input type="range" min={-0.8} max={0.8} step={0.1} value={rho} onChange={(e) => setRho(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Lignes de niveau de la variance d'un portefeuille à 2 actifs">
        <defs>
          <clipPath id="clip-niv">
            <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
          </clipPath>
        </defs>
        <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} fill="none" className="axis" />
        <line x1={xOf(0)} y1={pad} x2={xOf(0)} y2={H - pad} className="axis" strokeDasharray="3 3" />
        <line x1={pad} y1={yOf(0)} x2={W - pad} y2={yOf(0)} className="axis" strokeDasharray="3 3" />
        <g clipPath="url(#clip-niv)">
          {niveauxVol.map((v, i) => (
            <polyline key={i} fill="none" stroke="var(--accent)" strokeOpacity={0.35 + i * 0.12} strokeWidth="1.5" points={ellipsePath(v)} />
          ))}
          {/* Droite budgétaire w1 + w2 = 1 */}
          <line x1={xOf(-0.2)} y1={yOf(1.2)} x2={xOf(1.2)} y2={yOf(-0.2)} stroke="var(--gold)" strokeWidth="2" />
          {/* Point de variance minimale */}
          <circle cx={xOf(w1Min)} cy={yOf(w2Min)} r={5} fill="var(--error)">
            <title>Variance minimale : w = ({w1Min.toFixed(2)}, {w2Min.toFixed(2)}), σ = {volMin.toFixed(2)} %</title>
          </circle>
        </g>
        <text x={W - pad} y={H - 12} textAnchor="end" className="tick">w₁</text>
        <text x={pad - 8} y={pad + 6} textAnchor="end" className="tick">w₂</text>
        <text x={xOf(1)} y={H - pad + 14} textAnchor="middle" className="tick">1</text>
        <text x={pad - 8} y={yOf(1) + 4} textAnchor="end" className="tick">1</text>
      </svg>
      <div className="legend">
        <span>Ellipses : lignes d’iso-volatilité (6 %, 10 %, 14 %, 18 %, 22 %)</span>
        <span>Droite or : contrainte w₁ + w₂ = 1</span>
        <span>Point rouge (variance min) : w* = ({w1Min.toFixed(2)}, {w2Min.toFixed(2)}), σ* = <strong>{volMin.toFixed(2)} %</strong></span>
      </div>
    </div>
  );
}
