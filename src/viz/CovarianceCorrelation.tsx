import { useMemo, useState } from 'react';

/**
 * Visualisation d'un nuage (X, Y) corrélé dans R^2 :
 * Y = sigmaY * (rho * X + sqrt(1 - rho^2) * Z) avec X, Z ~ N(0, 1) indépendants.
 * Affiche la droite de prévision linéaire E[Y | X = x] = beta * x où beta = Cov(X, Y) / V(X).
 */
export function CovarianceCorrelation() {
  const [rho, setRho] = useState(0.6);
  const [sigmaY, setSigmaY] = useState(1.2);

  // 100 couples (x_i, z_i) gaussiens standard déterministes via Box-Muller sur LCG
  const basePairs = useMemo(() => {
    let seed = 1234567;
    const nextU = () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return (seed + 0.5) / 4294967296;
    };
    const nextN = () => {
      const u1 = Math.max(1e-7, nextU());
      const u2 = nextU();
      return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
    };
    const pts: [number, number][] = [];
    for (let i = 0; i < 100; i++) {
      pts.push([nextN(), nextN()]);
    }
    return pts;
  }, []);

  const s = Math.sqrt(Math.max(0, 1 - rho * rho));
  const cov = rho * sigmaY; // car sigmaX = 1
  const beta = cov; // Cov(X, Y) / V(X) = rho * sigmaY / 1
  const r2 = rho * rho;

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 38;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  // Droite y = beta * x bornée dans [-3.6, 3.6]^2
  const lim = 3.6;
  const xEnd = Math.abs(beta) > 1e-6 ? Math.min(lim, lim / Math.abs(beta)) : lim;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Corrélation ρ(X, Y) : {rho.toFixed(2)}
          <input type="range" min={-0.95} max={0.95} step={0.05} value={rho} onChange={(e) => setRho(Number(e.target.value))} />
        </label>
        <label>
          Écart-type σ_Y (σ_X = 1) : {sigmaY.toFixed(1)}
          <input type="range" min={0.5} max={1.8} step={0.1} value={sigmaY} onChange={(e) => setSigmaY(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Nuage de points corrélés et droite d'espérance conditionnelle E(Y|X)">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />
        {basePairs.map(([x, z], idx) => {
          const y = sigmaY * (rho * x + s * z);
          if (Math.abs(x) > 3.7 || Math.abs(y) > 3.7) return null;
          return <circle key={idx} cx={xOf(x)} cy={yOf(y)} r={2.6} fill="var(--link)" opacity="0.65" />;
        })}
        {/* Droite E[Y | X = x] = beta * x */}
        <line
          x1={xOf(-xEnd)}
          y1={yOf(-beta * xEnd)}
          x2={xOf(xEnd)}
          y2={yOf(beta * xEnd)}
          stroke="var(--error)"
          strokeWidth="2.4"
        />
      </svg>

      <div className="legend">
        <span>Cov(X, Y) = <strong>{cov.toFixed(2)}</strong> · Pente β = Cov/V(X) = <strong>{beta.toFixed(2)}</strong></span>
        <span>Part de variance expliquée R² = ρ² = <strong>{(r2 * 100).toFixed(0)} %</strong></span>
      </div>
    </div>
  );
}
