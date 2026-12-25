import { useMemo, useState } from 'react';

export function VecteurGaussien() {
  const [rho, setRho] = useState(0.6);
  const [s2, setS2] = useState(1.0);
  const s1 = 1.0;

  const W = 380;
  const H = 230;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 34; // 1 unité = 34 px -> [-3, 3] rentre largement dans [20, 360] x [13, 217]

  const toX = (x: number) => cx + x * scale;
  const toY = (y: number) => cy - y * scale;

  /**
   * Paramétrisation exacte de l'ellipse x^T Sigma^{-1} x = c^2 via Cholesky L de Sigma :
   * L = [[s1, 0], [rho*s2, s2*sqrt(1-rho^2)]], donc x(t) = c * L * [cos t, sin t]^T.
   */
  const makeEllipsePath = (c: number) => {
    const k = Math.sqrt(Math.max(1e-6, 1 - rho * rho));
    const pts: string[] = [];
    for (let i = 0; i <= 96; i++) {
      const t = (i / 96) * 2 * Math.PI;
      const u = Math.cos(t);
      const v = Math.sin(t);
      const x = c * s1 * u;
      const y = c * (rho * s2 * u + s2 * k * v);
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    return `${pts.join(' ')} Z`;
  };

  const path1 = useMemo(() => makeEllipsePath(1), [rho, s2]);
  const path2 = useMemo(() => makeEllipsePath(2), [rho, s2]);

  const eig = useMemo(() => {
    const a = s1 * s1;
    const d = s2 * s2;
    const b = rho * s1 * s2;
    const tr = a + d;
    const disc = Math.sqrt((a - d) * (a - d) + 4 * b * b);
    return { l1: 0.5 * (tr + disc), l2: 0.5 * (tr - disc), det: a * d - b * b };
  }, [rho, s2]);

  const regSlope = (rho * s2) / s1;
  const xSpan = 3.2;

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Ellipses d’iso-densité de N(0, Σ) et droite E[X₂ | X₁ = x]</strong>
      </div>

      <label className="viz-slider">
        <span>Corrélation ρ = {rho.toFixed(2)}</span>
        <input
          type="range"
          min={-0.9}
          max={0.9}
          step={0.05}
          value={rho}
          onChange={(e) => setRho(Number(e.target.value))}
        />
      </label>

      <label className="viz-slider">
        <span>Écart-type σ₂ = {s2.toFixed(2)} (avec σ₁ = 1,00)</span>
        <input
          type="range"
          min={0.5}
          max={1.4}
          step={0.05}
          value={s2}
          onChange={(e) => setS2(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Ellipses d iso-densite d un vecteur gaussien en 2D et droite de regression conditionnelle">
        <defs>
          <clipPath id="vg-clip">
            <rect x={16} y={10} width={W - 32} height={H - 20} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={16} y1={cy} x2={W - 16} y2={cy} stroke="currentColor" strokeOpacity={0.3} />
        <line x1={cx} y1={10} x2={cx} y2={H - 10} stroke="currentColor" strokeOpacity={0.3} />
        <text x={W - 22} y={cy - 6} fontSize={10} textAnchor="end" fill="currentColor" fillOpacity={0.7}>
          x₁
        </text>
        <text x={cx + 8} y={20} fontSize={10} fill="currentColor" fillOpacity={0.7}>
          x₂
        </text>

        <g clipPath="url(#vg-clip)">
          {/* Ellipse 2 sigma (86.5 % de masse en 2D) */}
          <path d={path2} fill="var(--accent)" fillOpacity={0.12} stroke="var(--accent)" strokeWidth={1.5} strokeDasharray="4 3" />
          {/* Ellipse 1 sigma (39.3 % de masse en 2D) */}
          <path d={path1} fill="var(--accent)" fillOpacity={0.22} stroke="var(--accent)" strokeWidth={2.1} />

          {/* Droite d'espérance conditionnelle E[X2 | X1 = x] */}
          <line
            x1={toX(-xSpan)}
            y1={toY(-xSpan * regSlope)}
            x2={toX(xSpan)}
            y2={toY(xSpan * regSlope)}
            stroke="var(--ok, #16a34a)"
            strokeWidth={1.8}
          />
        </g>

        {/* Légende */}
        <g transform="translate(22, 22)">
          <line x1={0} y1={0} x2={14} y2={0} stroke="var(--accent)" strokeWidth={2} />
          <text x={18} y={3} fontSize={9.5} fill="currentColor">
            Ellipses c = 1 (39,3 %) et c = 2 (86,5 %)
          </text>
          <line x1={0} y1={14} x2={14} y2={14} stroke="var(--ok, #16a34a)" strokeWidth={1.8} />
          <text x={18} y={17} fontSize={9.5} fill="currentColor">
            E[X₂ | X₁ = x] = {regSlope.toFixed(2)}·x
          </text>
        </g>
      </svg>

      <div className="viz-meta">
        <span>det(Σ) = {eig.det.toFixed(2)} · λ₁ = {eig.l1.toFixed(2)}, λ₂ = {eig.l2.toFixed(2)}</span>
        <span>Var(X₂ | X₁) = {(s2 * s2 * (1 - rho * rho)).toFixed(2)} ({Math.round(100 * (1 - rho * rho))} % de σ₂²)</span>
      </div>
    </div>
  );
}
