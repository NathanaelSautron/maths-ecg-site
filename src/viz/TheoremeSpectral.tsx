import { useState } from 'react';

/**
 * Visualisation orthonormée dans R^2 du théorème spectral :
 * pour A = [[a, b], [b, c]] symétrique réelle, affiche les deux axes propres
 * orthogonaux (v1, v2), les valeurs propres réelles (lambda1 >= lambda2) et,
 * lorsque A est définie positive, l'ellipse d'iso-risque x^T A x = 1.
 */
export function TheoremeSpectral() {
  const [a, setA] = useState(2.5);
  const [c, setC] = useState(1.0);
  const [b, setB] = useState(0.8);

  const tr = a + c;
  const det = a * c - b * b;
  const disc = Math.sqrt((a - c) * (a - c) + 4 * b * b);
  const l1 = 0.5 * (tr + disc);
  const l2 = 0.5 * (tr - disc);

  // Angle du premier axe propre v1 (associé à l1)
  const theta = Math.abs(b) < 1e-9 && Math.abs(a - c) < 1e-9 ? 0 : 0.5 * Math.atan2(2 * b, a - c);
  const v1x = Math.cos(theta);
  const v1y = Math.sin(theta);
  const v2x = -v1y;
  const v2y = v1x;

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 52;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  const isDefPos = l2 > 1e-6;
  const isPos = l2 >= -1e-6 && l1 > 1e-6;
  const isDefNeg = l1 < -1e-6;
  const isNeg = l1 <= 1e-6 && l2 < -1e-6;

  // Ellipse x^T A x = 1 lorsque A est définie positive (demi-axes 1/sqrt(l1), 1/sqrt(l2))
  let ellipsePath = '';
  if (isDefPos) {
    const r1 = Math.min(1 / Math.sqrt(l1), 2.8);
    const r2 = Math.min(1 / Math.sqrt(l2), 2.8);
    const pts: string[] = [];
    const steps = 96;
    for (let i = 0; i <= steps; i++) {
      const t = (2 * Math.PI * i) / steps;
      const y1 = r1 * Math.cos(t);
      const y2 = r2 * Math.sin(t);
      const px = y1 * v1x + y2 * v2x;
      const py = y1 * v1y + y2 * v2y;
      pts.push(`${i === 0 ? 'M' : 'L'} ${xOf(px).toFixed(1)} ${yOf(py).toFixed(1)}`);
    }
    ellipsePath = pts.join(' ') + ' Z';
  }

  const statut = isDefPos
    ? 'Définie positive (S₂⁺⁺ : ellipse d’iso-risque xᵀAx = 1)'
    : isPos
      ? 'Positive non définie (λ₂ = 0)'
      : isDefNeg
        ? 'Définie négative (λ₁ < 0, λ₂ < 0)'
        : isNeg
          ? 'Négative non définie (λ₁ = 0)'
          : l1 > 1e-6 && l2 < -1e-6
            ? 'Indéfinie (valeurs propres de signes contraires)'
            : 'Matrice nulle';

  const L = 2.6;
  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          a (A₁₁) : {a.toFixed(1)}
          <input type="range" min={-2} max={4} step={0.2} value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label>
          c (A₂₂) : {c.toFixed(1)}
          <input type="range" min={-2} max={4} step={0.2} value={c} onChange={(e) => setC(Number(e.target.value))} />
        </label>
        <label>
          b (A₁₂ = A₂₁) : {b.toFixed(1)}
          <input type="range" min={-2} max={2} step={0.2} value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Axes propres orthogonaux et ellipse d'une matrice symétrique 2x2">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />
        {/* Droites propres orthogonales */}
        <line x1={xOf(-L * v1x)} y1={yOf(-L * v1y)} x2={xOf(L * v1x)} y2={yOf(L * v1y)} stroke="var(--accent)" strokeDasharray="4 4" strokeWidth="1.3" opacity="0.6" />
        <line x1={xOf(-L * v2x)} y1={yOf(-L * v2y)} x2={xOf(L * v2x)} y2={yOf(L * v2y)} stroke="var(--link)" strokeDasharray="4 4" strokeWidth="1.3" opacity="0.6" />
        {/* Ellipse x^T A x = 1 si définie positive */}
        {ellipsePath && <path d={ellipsePath} fill="var(--accent)" fillOpacity="0.12" stroke="var(--accent)" strokeWidth="2" />}
        {/* Vecteurs propres unitaires v1 et v2 */}
        <line x1={cx} y1={cy} x2={xOf(v1x)} y2={yOf(v1y)} stroke="var(--accent)" strokeWidth="3" />
        <circle cx={xOf(v1x)} cy={yOf(v1y)} r={4} fill="var(--accent)" />
        <line x1={cx} y1={cy} x2={xOf(v2x)} y2={yOf(v2y)} stroke="var(--link)" strokeWidth="3" />
        <circle cx={xOf(v2x)} cy={yOf(v2y)} r={4} fill="var(--link)" />
        <text x={xOf(v1x * 1.25)} y={yOf(v1y * 1.25)} textAnchor="middle" className="tick">v₁</text>
        <text x={xOf(v2x * 1.25)} y={yOf(v2y * 1.25)} textAnchor="middle" className="tick">v₂</text>
      </svg>

      <div className="legend">
        <span>Sp(A) = &#123;<strong>{l1.toFixed(2)}</strong>, <strong>{l2.toFixed(2)}</strong>&#125; · tr = {tr.toFixed(2)} · det = {det.toFixed(2)}</span>
        <span>⟨v₁, v₂⟩ = {(v1x * v2x + v1y * v2y).toFixed(2)} (axes propres orthogonaux)</span>
        <span><strong>{statut}</strong></span>
      </div>
    </div>
  );
}
