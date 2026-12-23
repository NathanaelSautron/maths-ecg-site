import { useState } from 'react';

/**
 * Visualisation géométrique des multiplicateurs de Lagrange dans R^2 :
 * minimisation de f(x, y) = 0.5 * (a x^2 + b y^2) sous la contrainte x + y = c.
 * À l'optimum M* = (x*, y*), l'ellipse de niveau est tangente à la droite de contrainte
 * et les gradients nabla f(M*) et nabla g(M*) = (1, 1) sont colinéaires.
 */
export function LagrangeContrainte() {
  const [a, setA] = useState(2.4);
  const [b, setB] = useState(0.8);
  const [c, setC] = useState(1.6);

  // Solution exacte : a x* = b y* = lambda*, x* + y* = c
  const xStar = (c * b) / (a + b);
  const yStar = (c * a) / (a + b);
  const lam = (c * a * b) / (a + b);
  const fStar = 0.5 * c * lam;

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 54;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  // Droite x + y = c coupée dans [-2.6, 2.6]
  const xMin = Math.max(-2.6, c - 2.6);
  const xMax = Math.min(2.6, c + 2.6);

  // Direction unitaire de nabla f(M*) = (lam, lam) et nabla g(M*) = (1, 1)
  const invSq2 = 1 / Math.SQRT2;
  const lenG = 0.55;
  const lenF = Math.min(0.45 + lam * 0.28, 1.05);

  const rxOpt = Math.sqrt((2 * fStar) / a) * scale;
  const ryOpt = Math.sqrt((2 * fStar) / b) * scale;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          a (coût x²) : {a.toFixed(1)}
          <input type="range" min={0.5} max={3.0} step={0.1} value={a} onChange={(e) => setA(Number(e.target.value))} />
        </label>
        <label>
          b (coût y²) : {b.toFixed(1)}
          <input type="range" min={0.5} max={3.0} step={0.1} value={b} onChange={(e) => setB(Number(e.target.value))} />
        </label>
        <label>
          Budget c (x + y = c) : {c.toFixed(1)}
          <input type="range" min={0.6} max={2.2} step={0.1} value={c} onChange={(e) => setC(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Tangence de la courbe de niveau et de la contrainte au point de Lagrange">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />

        {/* Courbes de niveau de référence (0.4*f* et 2.0*f*) */}
        {[0.4, 2.0].map((mult) => {
          const val = fStar * mult;
          return (
            <ellipse
              key={mult}
              cx={cx}
              cy={cy}
              rx={Math.sqrt((2 * val) / a) * scale}
              ry={Math.sqrt((2 * val) / b) * scale}
              fill="none"
              stroke="var(--muted)"
              strokeDasharray="3 3"
              strokeWidth="1"
              opacity="0.55"
            />
          );
        })}

        {/* Ellipse optimale tangente à la droite de contrainte */}
        <ellipse
          cx={cx}
          cy={cy}
          rx={rxOpt}
          ry={ryOpt}
          fill="var(--accent)"
          fillOpacity="0.1"
          stroke="var(--accent)"
          strokeWidth="2"
        />

        {/* Droite de contrainte x + y = c */}
        <line
          x1={xOf(xMin)}
          y1={yOf(c - xMin)}
          x2={xOf(xMax)}
          y2={yOf(c - xMax)}
          stroke="var(--link)"
          strokeWidth="2.2"
        />

        {/* Gradients colinéaires en M* */}
        <line
          x1={xOf(xStar)}
          y1={yOf(yStar)}
          x2={xOf(xStar + lenF * invSq2)}
          y2={yOf(yStar + lenF * invSq2)}
          stroke="var(--error)"
          strokeWidth="2.8"
        />
        <line
          x1={xOf(xStar)}
          y1={yOf(yStar)}
          x2={xOf(xStar + lenG * invSq2)}
          y2={yOf(yStar + lenG * invSq2)}
          stroke="var(--link)"
          strokeWidth="4.2"
          opacity="0.55"
        />

        {/* Point optimal M* */}
        <circle cx={xOf(xStar)} cy={yOf(yStar)} r={4.5} fill="var(--error)" />
        <text
          x={xOf(xStar) - 8}
          y={yOf(yStar) + 14}
          textAnchor="end"
          className="tick"
        >
          M*
        </text>
        <text
          x={xOf(xStar + lenF * invSq2) > W - 64 ? xOf(xStar + lenF * invSq2) - 6 : xOf(xStar + lenF * invSq2) + 4}
          y={yOf(yStar + lenF * invSq2) - 4}
          textAnchor={xOf(xStar + lenF * invSq2) > W - 64 ? 'end' : 'start'}
          className="tick"
        >
          ∇f ∥ ∇g
        </text>
      </svg>

      <div className="legend">
        <span>M* = (<strong>{xStar.toFixed(2)}</strong>, <strong>{yStar.toFixed(2)}</strong>) · f(M*) = <strong>{fStar.toFixed(2)}</strong></span>
        <span>Multiplicateur λ* = <strong>{lam.toFixed(2)}</strong> = df*/dc (coût marginal de la contrainte)</span>
      </div>
    </div>
  );
}
