import { useState } from 'react';

/**
 * Visualisation orthonormée dans R^2 :
 * lignes de niveau de f(x, y) = 0.5 * (a x^2 + b y^2),
 * vecteur gradient nabla f(x0, y0) = (a x0, b y0) orthogonal à la tangente
 * à la ligne de niveau en (x0, y0) et pointant vers la plus forte croissance.
 */
export function GradientNiveau() {
  const [a, setA] = useState(1.0);
  const [b, setB] = useState(2.2);
  const [x0, setX0] = useState(1.2);
  const [y0, setY0] = useState(0.8);

  const f0 = 0.5 * (a * x0 * x0 + b * y0 * y0);
  const gx = a * x0;
  const gy = b * y0;
  const gNorm = Math.hypot(gx, gy);

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 50;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  // Lignes de niveau de référence c = 0.5, 1.5, 3.0
  const levels = [0.5, 1.5, 3.0];

  // Vecteur gradient affiché (borné en longueur pour rester dans le cadre)
  const dispLen = gNorm > 1e-6 ? Math.min(gNorm * 0.45, 1.15) : 0;
  const gdx = gNorm > 1e-6 ? (gx / gNorm) * dispLen : 0;
  const gdy = gNorm > 1e-6 ? (gy / gNorm) * dispLen : 0;

  // Direction tangente unitaire (-gy, gx) / gNorm
  const tx = gNorm > 1e-6 ? -gy / gNorm : 0;
  const ty = gNorm > 1e-6 ? gx / gNorm : 0;
  const tLen = 1.0;

  // Position du label du gradient en évitant le bord
  const gxEnd = x0 + gdx;
  const gyEnd = y0 + gdy;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          a (courbure en x) : {a.toFixed(1)}
          <input type="range" min={0.5} max={3.0} step={0.1} value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label>
          b (courbure en y) : {b.toFixed(1)}
          <input type="range" min={0.5} max={3.0} step={0.1} value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
        <label>
          x₀ : {x0.toFixed(1)}
          <input type="range" min={-1.8} max={1.8} step={0.2} value={x0} onChange={(e) => setX0(Number(e.target.value))} />
        </label>
        <label>
          y₀ : {y0.toFixed(1)}
          <input type="range" min={-1.8} max={1.8} step={0.2} value={y0} onChange={(e) => setY0(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Lignes de niveau et gradient orthogonal en un point de R^2">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />

        {/* Lignes de niveau de référence */}
        {levels.map((c) => {
          const rx = Math.sqrt((2 * c) / a) * scale;
          const ry = Math.sqrt((2 * c) / b) * scale;
          return (
            <ellipse
              key={c}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill="none"
              stroke="var(--muted)"
              strokeDasharray="3 3"
              strokeWidth="1"
              opacity="0.55"
            />
          );
        })}

        {/* Ligne de niveau passant par (x0, y0) */}
        {f0 > 1e-6 && (
          <ellipse
            cx={cx}
            cy={cy}
            rx={Math.sqrt((2 * f0) / a) * scale}
            ry={Math.sqrt((2 * f0) / b) * scale}
            fill="none"
            stroke="var(--link)"
            strokeWidth="2"
          />
        )}

        {/* Tangente à la ligne de niveau en (x0, y0) */}
        {gNorm > 1e-6 && (
          <line
            x1={xOf(x0 - tLen * tx)}
            y1={yOf(y0 - tLen * ty)}
            x2={xOf(x0 + tLen * tx)}
            y2={yOf(y0 + tLen * ty)}
            stroke="var(--link)"
            strokeDasharray="5 3"
            strokeWidth="1.5"
          />
        )}

        {/* Vecteur gradient en (x0, y0) */}
        {gNorm > 1e-6 && (
          <>
            <line
              x1={xOf(x0)}
              y1={yOf(y0)}
              x2={xOf(gxEnd)}
              y2={yOf(gyEnd)}
              stroke="var(--error)"
              strokeWidth="2.8"
            />
            <circle cx={xOf(gxEnd)} cy={yOf(gyEnd)} r={3.5} fill="var(--error)" />
            <text
              x={gxEnd > 2.2 ? xOf(gxEnd) - 8 : xOf(gxEnd) + 6}
              y={gyEnd > 2.2 ? yOf(gyEnd) + 14 : yOf(gyEnd) - 6}
              textAnchor={gxEnd > 2.2 ? 'end' : 'start'}
              className="tick"
            >
              ∇f
            </text>
          </>
        )}

        {/* Point M = (x0, y0) */}
        <circle cx={xOf(x0)} cy={yOf(y0)} r={4.5} fill="var(--accent)" />
      </svg>

      <div className="legend">
        <span>f(x₀, y₀) = <strong>{f0.toFixed(2)}</strong></span>
        <span>∇f(x₀, y₀) = (<strong>{gx.toFixed(2)}</strong>, <strong>{gy.toFixed(2)}</strong>) · ‖∇f‖ = {gNorm.toFixed(2)}</span>
        <span>{gNorm > 1e-6 ? '∇f est orthogonal à la tangente et pointe vers les niveaux croissants' : 'Point critique : ∇f(0, 0) = (0, 0)'}</span>
      </div>
    </div>
  );
}
