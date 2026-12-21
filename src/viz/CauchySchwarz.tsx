import { useState } from 'react';

/**
 * Visualisation orthonormée dans R^2 :
 * produit scalaire <u, v> = ||u|| ||v|| cos(theta), corrélation rho = cos(theta),
 * et norme de la somme ||u + v|| <= ||u|| + ||v|| (effet de diversification).
 */
export function CauchySchwarz() {
  const [nu, setNu] = useState(2.0);
  const [nv, setNv] = useState(1.5);
  const [angleDeg, setAngleDeg] = useState(90);

  const rad = (angleDeg * Math.PI) / 180;
  const ux = nu;
  const uy = 0;
  const vx = nv * Math.cos(rad);
  const vy = nv * Math.sin(rad);
  const sx = ux + vx;
  const sy = uy + vy;

  const ps = ux * vx + uy * vy;
  const rho = Math.cos(rad);
  const normSum = Math.hypot(sx, sy);
  const sumNorms = nu + nv;

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 25;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Norme ‖u‖ : {nu.toFixed(1)}
          <input type="range" min={0.5} max={2.5} step={0.1} value={nu} onChange={(e) => setNu(Number(e.target.value))} />
        </label>
        <label>
          Norme ‖v‖ : {nv.toFixed(1)}
          <input type="range" min={0.5} max={2.5} step={0.1} value={nv} onChange={(e) => setNv(Number(e.target.value))} />
        </label>
        <label>
          Angle θ : {angleDeg}° (ρ = cos θ = {rho.toFixed(2)})
          <input type="range" min={0} max={180} step={5} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Produit scalaire et inégalité triangulaire dans R^2">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />
        {/* Parallélogramme u + v */}
        <line x1={xOf(ux)} y1={yOf(uy)} x2={xOf(sx)} y2={yOf(sy)} stroke="var(--link)" strokeDasharray="4 3" strokeWidth="1.4" />
        <line x1={xOf(vx)} y1={yOf(vy)} x2={xOf(sx)} y2={yOf(sy)} stroke="var(--accent)" strokeDasharray="4 3" strokeWidth="1.4" />
        {/* Vecteur somme u + v */}
        <line x1={cx} y1={cy} x2={xOf(sx)} y2={yOf(sy)} stroke="var(--error)" strokeWidth="2.4" />
        <circle cx={xOf(sx)} cy={yOf(sy)} r={4} fill="var(--error)" />
        {/* Vecteur u */}
        <line x1={cx} y1={cy} x2={xOf(ux)} y2={yOf(uy)} stroke="var(--accent)" strokeWidth="3" />
        <circle cx={xOf(ux)} cy={yOf(uy)} r={4} fill="var(--accent)" />
        {/* Vecteur v */}
        <line x1={cx} y1={cy} x2={xOf(vx)} y2={yOf(vy)} stroke="var(--link)" strokeWidth="3" />
        <circle cx={xOf(vx)} cy={yOf(vy)} r={4} fill="var(--link)" />
        <text x={xOf(ux) + 5} y={yOf(uy) + 14} className="tick">u</text>
        <text x={xOf(vx) + 5} y={yOf(vy) - 6} className="tick">v</text>
        <text x={xOf(sx) + 5} y={yOf(sy) - 6} className="tick">u+v</text>
      </svg>

      <div className="legend">
        <span>⟨u, v⟩ = <strong>{ps.toFixed(2)}</strong> (borne CS : ±{(nu * nv).toFixed(2)})</span>
        <span>‖u + v‖ = <strong>{normSum.toFixed(2)}</strong> ≤ ‖u‖ + ‖v‖ = <strong>{sumNorms.toFixed(2)}</strong></span>
        <span>{angleDeg === 90 ? <strong>Orthogonaux (Pythagore : ‖u+v‖² = ‖u‖² + ‖v‖²)</strong> : angleDeg === 0 || angleDeg === 180 ? <strong>Colinéaires (cas d'égalité de Cauchy-Schwarz)</strong> : `Angle ${angleDeg}°`}</span>
      </div>
    </div>
  );
}
