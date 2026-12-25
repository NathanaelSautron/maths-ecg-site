import { useMemo, useState } from 'react';

/** 48 couples (z1, z2) déterministes issus de N(0, I2) via Mulberry32 + Box-Muller. */
const BASE_Z: Array<[number, number]> = (() => {
  let a = 424242 >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const out: Array<[number, number]> = [];
  for (let i = 0; i < 48; i++) {
    const u1 = Math.max(1e-12, rand());
    const u2 = rand();
    const r = Math.sqrt(-2 * Math.log(u1));
    const th = 2 * Math.PI * u2;
    out.push([r * Math.cos(th), r * Math.sin(th)]);
  }
  return out;
})();

export function AcpAxes() {
  const [rho, setRho] = useState(0.8);
  const [showProj, setShowProj] = useState(true);

  const s1 = 1.3;
  const s2 = 0.95;

  const { pts, v1, v2, l1, l2, pct1 } = useMemo(() => {
    const k = Math.sqrt(Math.max(1e-6, 1 - rho * rho));
    const raw = BASE_Z.map(([z1, z2]) => ({
      x: s1 * z1,
      y: rho * s2 * z1 + s2 * k * z2,
    }));
    // Centrage empirique exact
    const mx = raw.reduce((s, p) => s + p.x, 0) / raw.length;
    const my = raw.reduce((s, p) => s + p.y, 0) / raw.length;
    const centered = raw.map((p) => ({ x: p.x - mx, y: p.y - my }));

    // Matrice de covariance empirique [[a, b], [b, d]]
    const n = centered.length;
    const a = centered.reduce((s, p) => s + p.x * p.x, 0) / n;
    const d = centered.reduce((s, p) => s + p.y * p.y, 0) / n;
    const b = centered.reduce((s, p) => s + p.x * p.y, 0) / n;
    const tr = a + d;
    const disc = Math.sqrt((a - d) * (a - d) + 4 * b * b);
    const eig1 = 0.5 * (tr + disc);
    const eig2 = Math.max(0, 0.5 * (tr - disc));

    // Vecteur propre unitaire associé à eig1
    let vx = 1;
    let vy = 0;
    if (Math.abs(b) > 1e-9) {
      vx = eig1 - d;
      vy = b;
    } else if (d > a) {
      vx = 0;
      vy = 1;
    }
    const norm = Math.hypot(vx, vy) || 1;
    const u1 = { x: vx / norm, y: vy / norm };
    const u2 = { x: -u1.y, y: u1.x };
    const share1 = tr > 0 ? (100 * eig1) / tr : 50;

    return { pts: centered, v1: u1, v2: u2, l1: eig1, l2: eig2, pct1: share1 };
  }, [rho]);

  const W = 380;
  const H = 230;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 36;

  const toX = (x: number) => cx + x * scale;
  const toY = (y: number) => cy - y * scale;

  const len1 = Math.sqrt(l1) * 1.8;
  const len2 = Math.sqrt(l2) * 1.8;

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>ACP en 2D : axes principaux v₁, v₂ et projection de rang 1</strong>
        <button
          type="button"
          className={showProj ? 'btn primary' : 'btn'}
          onClick={() => setShowProj((v) => !v)}
        >
          {showProj ? 'Masquer projection PC1' : 'Projeter sur PC1'}
        </button>
      </div>

      <label className="viz-slider">
        <span>Corrélation des données ρ = {rho.toFixed(2)}</span>
        <input
          type="range"
          min={-0.9}
          max={0.9}
          step={0.05}
          value={rho}
          onChange={(e) => setRho(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Nuage de points 2D, axes principaux ACP et projection orthogonale sur le premier axe">
        <defs>
          <clipPath id="acp-clip">
            <rect x={14} y={10} width={W - 28} height={H - 20} />
          </clipPath>
        </defs>

        {/* Axes d'origine */}
        <line x1={14} y1={cy} x2={W - 14} y2={cy} stroke="currentColor" strokeOpacity={0.22} />
        <line x1={cx} y1={10} x2={cx} y2={H - 10} stroke="currentColor" strokeOpacity={0.22} />

        <g clipPath="url(#acp-clip)">
          {/* Droite support de PC1 */}
          <line
            x1={toX(-5 * v1.x)}
            y1={toY(-5 * v1.y)}
            x2={toX(5 * v1.x)}
            y2={toY(5 * v1.y)}
            stroke="var(--accent)"
            strokeOpacity={0.28}
            strokeWidth={1.2}
            strokeDasharray="4 3"
          />

          {/* Segments de projection orthogonale sur PC1 */}
          {showProj &&
            pts.map((p, i) => {
              const proj = p.x * v1.x + p.y * v1.y;
              const px = proj * v1.x;
              const py = proj * v1.y;
              return (
                <line
                  key={`pr-${i}`}
                  x1={toX(p.x)}
                  y1={toY(p.y)}
                  x2={toX(px)}
                  y2={toY(py)}
                  stroke="var(--err, #dc2626)"
                  strokeOpacity={0.35}
                  strokeWidth={1}
                />
              );
            })}

          {/* Nuage de points */}
          {pts.map((p, i) => (
            <circle key={`pt-${i}`} cx={toX(p.x)} cy={toY(p.y)} r={2.6} fill="currentColor" fillOpacity={0.65} />
          ))}

          {/* Vecteurs propres v1 (PC1) et v2 (PC2) */}
          <line x1={cx} y1={cy} x2={toX(len1 * v1.x)} y2={toY(len1 * v1.y)} stroke="var(--accent)" strokeWidth={2.6} />
          <line x1={cx} y1={cy} x2={toX(len2 * v2.x)} y2={toY(len2 * v2.y)} stroke="var(--ok, #16a34a)" strokeWidth={2.2} />
        </g>

        {/* Légende */}
        <g transform="translate(20, 22)">
          <line x1={0} y1={0} x2={14} y2={0} stroke="var(--accent)" strokeWidth={2.4} />
          <text x={18} y={3} fontSize={9.5} fill="currentColor">
            PC1 (λ₁ = {l1.toFixed(2)}, {pct1.toFixed(1)} %)
          </text>
          <line x1={0} y1={14} x2={14} y2={14} stroke="var(--ok, #16a34a)" strokeWidth={2.2} />
          <text x={18} y={17} fontSize={9.5} fill="currentColor">
            PC2 (λ₂ = {l2.toFixed(2)}, {(100 - pct1).toFixed(1)} %)
          </text>
        </g>
      </svg>

      <div className="viz-meta">
        <span>Variance expliquée par PC1 : {pct1.toFixed(1)} %</span>
        <span>Erreur de reconstruction (rang 1) : λ₂ = {l2.toFixed(2)}</span>
      </div>
    </div>
  );
}
