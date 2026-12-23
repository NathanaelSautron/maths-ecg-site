import { useState } from 'react';

/**
 * Visualisation des lignes de niveau de la partie quadratique du DL2
 * q(h1, h2) = 0.5 * (r h1^2 + 2 s h1 h2 + t h2^2) autour d'un point critique :
 * montre immédiatement min local (ellipses > 0), max local (ellipses < 0),
 * point-selle (hyperboles de signes opposés) ou cas douteux (det H = 0).
 */
export function HessienneExtrema() {
  const [r, setR] = useState(2.0);
  const [t, setT] = useState(-1.6);
  const [s, setS] = useState(0.6);

  const tr = r + t;
  const det = r * t - s * s;
  const disc = Math.sqrt((r - t) * (r - t) + 4 * s * s);
  const l1 = 0.5 * (tr + disc);
  const l2 = 0.5 * (tr - disc);

  const theta = Math.abs(s) < 1e-9 && Math.abs(r - t) < 1e-9 ? 0 : 0.5 * Math.atan2(2 * s, r - t);
  const v1x = Math.cos(theta);
  const v1y = Math.sin(theta);
  const v2x = -v1y;
  const v2y = v1x;

  const eps = 1e-6;
  const isMin = l2 > eps;
  const isMax = l1 < -eps;
  const isSelle = l1 > eps && l2 < -eps;

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 52;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  // Construction de courbes de niveau dans la base propre (y1, y2) :
  // 0.5 * (l1 y1^2 + l2 y2^2) = c
  const paths: { d: string; color: string }[] = [];

  if (isMin || isMax) {
    const a1 = Math.abs(l1);
    const a2 = Math.abs(l2);
    const color = isMin ? 'var(--accent)' : 'var(--error)';
    for (const c of [0.4, 1.2, 2.4]) {
      const r1 = Math.min(Math.sqrt((2 * c) / a1), 2.7);
      const r2 = Math.min(Math.sqrt((2 * c) / a2), 2.7);
      const pts: string[] = [];
      for (let i = 0; i <= 72; i++) {
        const u = (2 * Math.PI * i) / 72;
        const y1 = r1 * Math.cos(u);
        const y2 = r2 * Math.sin(u);
        const px = y1 * v1x + y2 * v2x;
        const py = y1 * v1y + y2 * v2y;
        pts.push(`${i === 0 ? 'M' : 'L'} ${xOf(px).toFixed(1)} ${yOf(py).toFixed(1)}`);
      }
      paths.push({ d: pts.join(' ') + ' Z', color });
    }
  } else if (isSelle) {
    const a1 = l1;
    const a2 = -l2;
    // Hyperboles c > 0 (var(--accent)) et c < 0 (var(--error))
    for (const c of [0.4, 1.2]) {
      // c > 0 : y1 = +- sqrt((2c + a2 y2^2) / a1)
      for (const sgn of [-1, 1]) {
        const pts: string[] = [];
        for (let i = -24; i <= 24; i++) {
          const y2 = (i / 24) * 2.1;
          const y1 = sgn * Math.sqrt((2 * c + a2 * y2 * y2) / a1);
          if (Math.hypot(y1, y2) > 2.8) continue;
          const px = y1 * v1x + y2 * v2x;
          const py = y1 * v1y + y2 * v2y;
          pts.push(`${pts.length === 0 ? 'M' : 'L'} ${xOf(px).toFixed(1)} ${yOf(py).toFixed(1)}`);
        }
        if (pts.length > 1) paths.push({ d: pts.join(' '), color: 'var(--accent)' });
      }
      // c < 0 : y2 = +- sqrt((2c + a1 y1^2) / a2)
      for (const sgn of [-1, 1]) {
        const pts: string[] = [];
        for (let i = -24; i <= 24; i++) {
          const y1 = (i / 24) * 2.1;
          const y2 = sgn * Math.sqrt((2 * c + a1 * y1 * y1) / a2);
          if (Math.hypot(y1, y2) > 2.8) continue;
          const px = y1 * v1x + y2 * v2x;
          const py = y1 * v1y + y2 * v2y;
          pts.push(`${pts.length === 0 ? 'M' : 'L'} ${xOf(px).toFixed(1)} ${yOf(py).toFixed(1)}`);
        }
        if (pts.length > 1) paths.push({ d: pts.join(' '), color: 'var(--error)' });
      }
    }
  }

  const verdict = isMin
    ? 'Minimum local strict (λ₁ > 0, λ₂ > 0)'
    : isMax
      ? 'Maximum local strict (λ₁ < 0, λ₂ < 0)'
      : isSelle
        ? 'Point-selle (λ₁ > 0 > λ₂, det H < 0)'
        : 'Cas douteux (det H = 0 : l’ordre 2 ne permet pas de conclure)';

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          r = ∂²₁₁f : {r.toFixed(1)}
          <input type="range" min={-3} max={3} step={0.2} value={r} onChange={(e) => setR(Number(e.target.value))} />
        </label>
        <label>
          t = ∂²₂₂f : {t.toFixed(1)}
          <input type="range" min={-3} max={3} step={0.2} value={t} onChange={(e) => setT(Number(e.target.value))} />
        </label>
        <label>
          s = ∂²₁₂f : {s.toFixed(1)}
          <input type="range" min={-2.4} max={2.4} step={0.2} value={s} onChange={(e) => setS(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Lignes de niveau locales autour d'un point critique selon la matrice hessienne">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />
        {paths.map((p, idx) => (
          <path key={idx} d={p.d} fill="none" stroke={p.color} strokeWidth="1.8" opacity="0.85" />
        ))}
        <circle cx={cx} cy={cy} r={4.5} fill="var(--link)" />
      </svg>

      <div className="legend">
        <span>Sp(H) = &#123;<strong>{l1.toFixed(2)}</strong>, <strong>{l2.toFixed(2)}</strong>&#125; · det(H) = rt − s² = <strong>{det.toFixed(2)}</strong></span>
        <span><strong>{verdict}</strong></span>
      </div>
    </div>
  );
}
