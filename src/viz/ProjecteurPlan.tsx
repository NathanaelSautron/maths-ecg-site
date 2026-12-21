import { useState } from 'react';

/**
 * Visualisation interactive d'une décomposition en somme directe R^2 = F ⊕ G
 * et du projecteur p sur F = Vect(u) parallèlement à G = Vect(v).
 */
export function ProjecteurPlan() {
  const [angleF, setAngleF] = useState(45); // degrés (45° -> droite y = x)
  const [angleG, setAngleG] = useState(135); // degrés (135° -> droite y = -x)
  const [xx, setXx] = useState(3);
  const [xy, setXy] = useState(1);

  const radF = (angleF * Math.PI) / 180;
  const radG = (angleG * Math.PI) / 180;
  const ux = Math.cos(radF);
  const uy = Math.sin(radF);
  const vx = Math.cos(radG);
  const vy = Math.sin(radG);

  // Décomposition x = alpha u + beta v
  const det = ux * vy - uy * vx;
  const directe = Math.abs(det) > 0.08;
  const alpha = directe ? (xx * vy - xy * vx) / det : 0;
  const beta = directe ? (ux * xy - uy * xx) / det : 0;
  const pfx = alpha * ux;
  const pfy = alpha * uy;
  const pgx = beta * vx;
  const pgy = beta * vy;

  const W = 420;
  const H = 300;
  const pad = 28;
  const minC = -4;
  const maxC = 4;
  const xOf = (x: number) => pad + ((x - minC) / (maxC - minC)) * (W - 2 * pad);
  const yOf = (y: number) => H - pad - ((y - minC) / (maxC - minC)) * (H - 2 * pad);

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Direction de F (Im p) : {angleF}°
          <input type="range" min={0} max={170} step={5} value={angleF} onChange={(e) => setAngleF(Number(e.target.value))} />
        </label>
        <label>
          Direction de G (ker p) : {angleG}°
          <input type="range" min={0} max={170} step={5} value={angleG} onChange={(e) => setAngleG(Number(e.target.value))} />
        </label>
        <label>
          Vecteur x — composante x₁ : {xx}
          <input type="range" min={-3} max={3} step={0.5} value={xx} onChange={(e) => setXx(Number(e.target.value))} />
        </label>
        <label>
          Vecteur x — composante x₂ : {xy}
          <input type="range" min={-3} max={3} step={0.5} value={xy} onChange={(e) => setXy(Number(e.target.value))} />
        </label>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Projection sur F parallèlement à G dans R^2">
        <defs>
          <clipPath id="clip-proj">
            <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} />
          </clipPath>
        </defs>
        <rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} fill="none" className="axis" />
        <line x1={xOf(0)} y1={pad} x2={xOf(0)} y2={H - pad} className="axis" />
        <line x1={pad} y1={yOf(0)} x2={W - pad} y2={yOf(0)} className="axis" />
        <g clipPath="url(#clip-proj)">
          {/* Droites F et G */}
          <line x1={xOf(-6 * ux)} y1={yOf(-6 * uy)} x2={xOf(6 * ux)} y2={yOf(6 * uy)} stroke="var(--accent)" strokeOpacity="0.45" strokeWidth="1.8" />
          <line x1={xOf(-6 * vx)} y1={yOf(-6 * vy)} x2={xOf(6 * vx)} y2={yOf(6 * vy)} stroke="var(--link)" strokeOpacity="0.45" strokeWidth="1.8" />

          {directe && (
            <>
              {/* Parallèle à G passant par x vers p(x) */}
              <line x1={xOf(xx)} y1={yOf(xy)} x2={xOf(pfx)} y2={yOf(pfy)} stroke="var(--link)" strokeDasharray="4 3" strokeWidth="1.5" />
              {/* Parallèle à F passant par x vers x - p(x) */}
              <line x1={xOf(xx)} y1={yOf(xy)} x2={xOf(pgx)} y2={yOf(pgy)} stroke="var(--accent)" strokeDasharray="4 3" strokeWidth="1.5" />
              {/* p(x) sur F */}
              <line x1={xOf(0)} y1={yOf(0)} x2={xOf(pfx)} y2={yOf(pfy)} stroke="var(--accent)" strokeWidth="3" />
              <circle cx={xOf(pfx)} cy={yOf(pfy)} r={4.5} fill="var(--accent)" />
              {/* x - p(x) sur G */}
              <line x1={xOf(0)} y1={yOf(0)} x2={xOf(pgx)} y2={yOf(pgy)} stroke="var(--link)" strokeWidth="2.4" />
              <circle cx={xOf(pgx)} cy={yOf(pgy)} r={4} fill="var(--link)" />
            </>
          )}

          {/* Vecteur x */}
          <line x1={xOf(0)} y1={yOf(0)} x2={xOf(xx)} y2={yOf(xy)} stroke="var(--error)" strokeWidth="2.4" />
          <circle cx={xOf(xx)} cy={yOf(xy)} r={4.5} fill="var(--error)" />
        </g>
        <text x={xOf(xx) + 6} y={yOf(xy) - 6} className="tick">x=({xx},{xy})</text>
        {directe && <text x={xOf(pfx) + 6} y={yOf(pfy) + 12} className="tick">p(x)</text>}
      </svg>

      <div className="legend">
        <span>
          Statut :{' '}
          <strong>
            {directe ? 'F ⊕ G = ℝ² (supplémentaires, projecteur bien défini)' : 'F = G (pas en somme directe !)'}
          </strong>
        </span>
        {directe && (
          <>
            <span>p(x) ∈ F : <strong>({pfx.toFixed(2)}, {pfy.toFixed(2)})</strong></span>
            <span>x − p(x) ∈ G : <strong>({pgx.toFixed(2)}, {pgy.toFixed(2)})</strong></span>
          </>
        )}
      </div>
    </div>
  );
}
