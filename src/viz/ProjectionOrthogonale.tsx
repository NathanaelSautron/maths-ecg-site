import { useState } from 'react';

/**
 * Visualisation orthonormée dans R^2 :
 * droite F = Vect(u) d'angle alpha, supplémentaire orthogonal F^perp,
 * projeté orthogonal p_F(x), vecteur résidu x - p_F(x) et théorème de Pythagore.
 */
export function ProjectionOrthogonale() {
  const [alphaDeg, setAlphaDeg] = useState(30);
  const [x1, setX1] = useState(1.2);
  const [x2, setX2] = useState(2.2);

  const rad = (alphaDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);

  // p_F(x) = <x, u> u car ||u|| = 1
  const coeff = x1 * ux + x2 * uy;
  const px = coeff * ux;
  const py = coeff * uy;

  // Résidu r = x - p_F(x) dans F^perp
  const rx = x1 - px;
  const ry = x2 - py;

  const normX = Math.hypot(x1, x2);
  const normP = Math.hypot(px, py);
  const distF = Math.hypot(rx, ry);

  const W = 320;
  const H = 320;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 36;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  // Droites F et F^perp
  const L = 4.35;
  const f1x = xOf(-L * ux);
  const f1y = yOf(-L * uy);
  const f2x = xOf(L * ux);
  const f2y = yOf(L * uy);

  const n1x = xOf(L * uy);
  const n1y = yOf(-L * ux);
  const n2x = xOf(-L * uy);
  const n2y = yOf(L * ux);

  // Petit carré d'angle droit en p_F(x) si le résidu est non négligeable
  const showRightAngle = distF > 0.25;
  const sq = 0.25;
  const signR = distF > 1e-9 ? 1 / distF : 0;
  const rux = rx * signR;
  const ruy = ry * signR;
  const signU = coeff >= 0 ? -1 : 1;
  const a1x = px + signU * sq * ux;
  const a1y = py + signU * sq * uy;
  const a2x = a1x + sq * rux;
  const a2y = a1y + sq * ruy;
  const a3x = px + sq * rux;
  const a3y = py + sq * ruy;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Angle de la droite F : {alphaDeg}°
          <input type="range" min={0} max={175} step={5} value={alphaDeg} onChange={(e) => setAlphaDeg(Number(e.target.value))} />
        </label>
        <label>
          x₁ : {x1.toFixed(1)}
          <input type="range" min={-3} max={3} step={0.2} value={x1} onChange={(e) => setX1(Number(e.target.value))} />
        </label>
        <label>
          x₂ : {x2.toFixed(1)}
          <input type="range" min={-3} max={3} step={0.2} value={x2} onChange={(e) => setX2(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ maxWidth: 340, margin: '0 auto' }} role="img" aria-label="Projection orthogonale d'un vecteur sur une droite de R^2">
        <line x1={16} y1={cy} x2={W - 16} y2={cy} className="axis" />
        <line x1={cx} y1={16} x2={cx} y2={H - 16} className="axis" />
        {/* Droite F^perp */}
        <line x1={n1x} y1={n1y} x2={n2x} y2={n2y} stroke="var(--muted)" strokeDasharray="4 4" strokeWidth="1.2" />
        {/* Droite F */}
        <line x1={f1x} y1={f1y} x2={f2x} y2={f2y} stroke="var(--accent)" strokeWidth="2" opacity="0.7" />
        {/* Symbole d'angle droit */}
        {showRightAngle && (
          <polyline
            points={`${xOf(a1x)},${yOf(a1y)} ${xOf(a2x)},${yOf(a2y)} ${xOf(a3x)},${yOf(a3y)}`}
            fill="none"
            stroke="var(--error)"
            strokeWidth="1.3"
          />
        )}
        {/* Segment résidu x - p_F(x) */}
        <line x1={xOf(px)} y1={yOf(py)} x2={xOf(x1)} y2={yOf(x2)} stroke="var(--error)" strokeDasharray="5 3" strokeWidth="2" />
        {/* Projeté p_F(x) */}
        <line x1={cx} y1={cy} x2={xOf(px)} y2={yOf(py)} stroke="var(--accent)" strokeWidth="3.2" />
        <circle cx={xOf(px)} cy={yOf(py)} r={4.5} fill="var(--accent)" />
        {/* Vecteur x */}
        <line x1={cx} y1={cy} x2={xOf(x1)} y2={yOf(x2)} stroke="var(--link)" strokeWidth="2.8" />
        <circle cx={xOf(x1)} cy={yOf(x2)} r={4.5} fill="var(--link)" />
        <text x={xOf(x1) + 6} y={yOf(x2) - 6} className="tick">x</text>
        <text
          x={px > 2.2 ? xOf(px) - 6 : xOf(px) + 6}
          y={yOf(py) + 14}
          textAnchor={px > 2.2 ? 'end' : 'start'}
          className="tick"
        >
          p_F(x)
        </text>
      </svg>

      <div className="legend">
        <span>p_F(x) = ({px.toFixed(2)}, {py.toFixed(2)})</span>
        <span>d(x, F) = ‖x − p_F(x)‖ = <strong>{distF.toFixed(2)}</strong></span>
        <span>Pythagore : ‖p_F(x)‖² + d(x, F)² = {(normP * normP + distF * distF).toFixed(2)} = ‖x‖² = {(normX * normX).toFixed(2)}</span>
      </div>
    </div>
  );
}
