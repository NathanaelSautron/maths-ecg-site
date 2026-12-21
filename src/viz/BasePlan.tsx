import { useState } from 'react';

/**
 * Visualisation interactive d'une famille de deux vecteurs (u1, u2) dans R^2 :
 * déterminant, liberté / liaison, et décomposition d'un vecteur cible y = alpha u1 + beta u2.
 */
export function BasePlan() {
  const [u1x, setU1x] = useState(2);
  const [u1y, setU1y] = useState(1);
  const [u2x, setU2x] = useState(1);
  const [u2y, setU2y] = useState(3);

  // Vecteur cible fixe y = (4, 5)
  const yx = 4;
  const yy = 5;

  const det = u1x * u2y - u1y * u2x;
  const libre = Math.abs(det) > 1e-9;
  const alpha = libre ? (yx * u2y - yy * u2x) / det : 0;
  const beta = libre ? (u1x * yy - u1y * yx) / det : 0;

  const W = 420;
  const H = 300;
  const pad = 34;
  const minC = -2;
  const maxC = 6;
  const xOf = (x: number) => pad + ((x - minC) / (maxC - minC)) * (W - 2 * pad);
  const yOf = (y: number) => H - pad - ((y - minC) / (maxC - minC)) * (H - 2 * pad);

  const ax = alpha * u1x;
  const ay = alpha * u1y;
  const bx = beta * u2x;
  const by = beta * u2y;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          u₁ = ({u1x}, {u1y}) — x₁
          <input type="range" min={-2} max={4} step={1} value={u1x} onChange={(e) => setU1x(Number(e.target.value))} />
        </label>
        <label>
          u₁ — y₁
          <input type="range" min={-2} max={4} step={1} value={u1y} onChange={(e) => setU1y(Number(e.target.value))} />
        </label>
        <label>
          u₂ = ({u2x}, {u2y}) — x₂
          <input type="range" min={-2} max={4} step={1} value={u2x} onChange={(e) => setU2x(Number(e.target.value))} />
        </label>
        <label>
          u₂ — y₂
          <input type="range" min={-2} max={4} step={1} value={u2y} onChange={(e) => setU2y(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Base et coordonnées dans R^2">
        <defs>
          <clipPath id="clip-base">
            <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
          </clipPath>
        </defs>
        <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} fill="none" className="axis" />
        <line x1={xOf(0)} y1={pad} x2={xOf(0)} y2={H - pad} className="axis" />
        <line x1={pad} y1={yOf(0)} x2={W - pad} y2={yOf(0)} className="axis" />
        <g clipPath="url(#clip-base)">
          {/* Parallélogramme de décomposition si base */}
          {libre && (
            <>
              <line x1={xOf(0)} y1={yOf(0)} x2={xOf(ax)} y2={yOf(ay)} stroke="var(--accent)" strokeDasharray="4 3" strokeWidth="1.5" />
              <line x1={xOf(ax)} y1={yOf(ay)} x2={xOf(yx)} y2={yOf(yy)} stroke="var(--link)" strokeDasharray="4 3" strokeWidth="1.5" />
              <line x1={xOf(0)} y1={yOf(0)} x2={xOf(bx)} y2={yOf(by)} stroke="var(--link)" strokeDasharray="4 3" strokeWidth="1.5" />
              <line x1={xOf(bx)} y1={yOf(by)} x2={xOf(yx)} y2={yOf(yy)} stroke="var(--accent)" strokeDasharray="4 3" strokeWidth="1.5" />
            </>
          )}
          {/* Vecteur u1 */}
          <line x1={xOf(0)} y1={yOf(0)} x2={xOf(u1x)} y2={yOf(u1y)} stroke="var(--accent)" strokeWidth="2.8" />
          <circle cx={xOf(u1x)} cy={yOf(u1y)} r={4} fill="var(--accent)" />
          {/* Vecteur u2 */}
          <line x1={xOf(0)} y1={yOf(0)} x2={xOf(u2x)} y2={yOf(u2y)} stroke="var(--link)" strokeWidth="2.8" />
          <circle cx={xOf(u2x)} cy={yOf(u2y)} r={4} fill="var(--link)" />
          {/* Cible y */}
          <line x1={xOf(0)} y1={yOf(0)} x2={xOf(yx)} y2={yOf(yy)} stroke="var(--error)" strokeWidth="2.2" />
          <circle cx={xOf(yx)} cy={yOf(yy)} r={4.5} fill="var(--error)" />
        </g>
        <text x={xOf(u1x) + 6} y={yOf(u1y) - 6} className="tick">u₁</text>
        <text x={xOf(u2x) + 6} y={yOf(u2y) - 6} className="tick">u₂</text>
        <text x={xOf(yx) + 6} y={yOf(yy) - 6} className="tick">y = (4, 5)</text>
      </svg>

      <div className="legend">
        <span>det(u₁, u₂) = <strong>{det}</strong></span>
        <span>
          Statut :{' '}
          <strong>
            {libre ? 'Famille libre → base de ℝ² (marché complet)' : 'Famille liée → pas une base (marché incomplet)'}
          </strong>
        </span>
        {libre && (
          <span>
            Coordonnées de y = (4, 5) : <strong>α = {alpha.toFixed(2)}</strong>, <strong>β = {beta.toFixed(2)}</strong>
          </span>
        )}
      </div>
    </div>
  );
}
