import { useState } from 'react';

/**
 * Visualisation interactive des directions propres dans R^2 :
 * on fait tourner un vecteur unitaire u(theta) et on affiche A u(theta).
 * Quand u(theta) est colinéaire à A u(theta), c'est un vecteur propre !
 */
export function DirectionsPropres() {
  const [thetaDeg, setThetaDeg] = useState(45);
  const [preset, setPreset] = useState<'sym' | 'tri' | 'rot'>('sym');

  const matrices: Record<typeof preset, { label: string; a: number; b: number; c: number; d: number }> = {
    sym: { label: 'Diagonalisable : [[2, 1], [1, 2]] (Sp = {1, 3})', a: 2, b: 1, c: 1, d: 2 },
    tri: { label: 'Non diagonalisable : [[1, 1], [0, 1]] (Sp = {1})', a: 1, b: 1, c: 0, d: 1 },
    rot: { label: 'Rotation 90° : [[0, -1], [1, 0]] (Sp réel = ∅)', a: 0, b: -1, c: 1, d: 0 },
  };
  const { a, b, c, d } = matrices[preset];

  const rad = (thetaDeg * Math.PI) / 180;
  const ux = Math.cos(rad);
  const uy = Math.sin(rad);
  const vx = a * ux + b * uy;
  const vy = c * ux + d * uy;

  // Mesure de colinéarité : det(u, Au) = ux * vy - uy * vx
  const cross = ux * vy - uy * vx;
  const dot = ux * vx + uy * vy;
  const estPropre = Math.abs(cross) < 1e-3;

  const W = 400;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2;
  const scale = 38;
  const xOf = (x: number) => cx + x * scale;
  const yOf = (y: number) => cy - y * scale;

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Matrice A (2 × 2)
          <select value={preset} onChange={(e) => setPreset(e.target.value as typeof preset)}>
            <option value="sym">{matrices.sym.label}</option>
            <option value="tri">{matrices.tri.label}</option>
            <option value="rot">{matrices.rot.label}</option>
          </select>
        </label>
        <label>
          Angle θ du vecteur unitaire u : {thetaDeg}°
          <input type="range" min={0} max={355} step={5} value={thetaDeg} onChange={(e) => setThetaDeg(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Recherche visuelle de directions propres dans R^2">
        <line x1={20} y1={cy} x2={W - 20} y2={cy} className="axis" />
        <line x1={cx} y1={20} x2={cx} y2={H - 20} className="axis" />
        {/* Cercle unité */}
        <circle cx={cx} cy={cy} r={scale} fill="none" className="axis" strokeDasharray="3 3" />
        {/* Droite support de u si propre */}
        {estPropre && (
          <line
            x1={xOf(-3.5 * ux)}
            y1={yOf(-3.5 * uy)}
            x2={xOf(3.5 * ux)}
            y2={yOf(3.5 * uy)}
            stroke="var(--success)"
            strokeOpacity="0.4"
            strokeWidth="4"
          />
        )}
        {/* Image Au */}
        <line x1={cx} y1={cy} x2={xOf(vx)} y2={yOf(vy)} stroke={estPropre ? 'var(--success)' : 'var(--error)'} strokeWidth="2.8" />
        <circle cx={xOf(vx)} cy={yOf(vy)} r={4.5} fill={estPropre ? 'var(--success)' : 'var(--error)'} />
        {/* Vecteur u */}
        <line x1={cx} y1={cy} x2={xOf(ux)} y2={yOf(uy)} stroke="var(--accent)" strokeWidth="2.8" />
        <circle cx={xOf(ux)} cy={yOf(uy)} r={4} fill="var(--accent)" />
        <text x={xOf(ux) + 7} y={yOf(uy) - 6} className="tick">u</text>
        <text x={xOf(vx) + 7} y={yOf(vy) + 12} className="tick">Au</text>
      </svg>

      <div className="legend">
        <span>det(u, Au) = <strong>{cross.toFixed(2)}</strong></span>
        <span>
          {estPropre ? (
            <strong>Direction propre détectée ! Au ≈ {dot.toFixed(2)} u</strong>
          ) : (
            <span>u et Au ne sont pas colinéaires (fais tourner θ)</span>
          )}
        </span>
      </div>
    </div>
  );
}
