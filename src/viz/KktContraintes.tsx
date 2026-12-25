import { useMemo, useState } from 'react';

/** Projection euclidienne exacte de (a, b) sur le triangle {x >= 0, y >= 0, x + y <= 3}. */
function projectTriangle(a: number, b: number): {
  x: number;
  y: number;
  active: string[];
  muX: number;
  muY: number;
  muSum: number;
} {
  // Cas 1 : déjà à l'intérieur
  if (a >= 0 && b >= 0 && a + b <= 3) {
    return { x: a, y: b, active: ['Aucune (intérieur)'], muX: 0, muY: 0, muSum: 0 };
  }
  // Candidats : 3 sommets + 3 projections sur les arêtes
  const candidates: Array<{ x: number; y: number }> = [
    { x: 0, y: 0 },
    { x: 3, y: 0 },
    { x: 0, y: 3 },
    { x: Math.max(0, Math.min(3, a)), y: 0 },
    { x: 0, y: Math.max(0, Math.min(3, b)) },
  ];
  // Projection sur la droite x + y = 3 : t = (a + b - 3)/2 -> (a - t, b - t)
  const t = (a + b - 3) / 2;
  const px = a - t;
  const py = b - t;
  if (px >= 0 && py >= 0) {
    candidates.push({ x: px, y: py });
  }
  let best = candidates[0];
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = (c.x - a) ** 2 + (c.y - b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  const eps = 1e-6;
  const onX0 = best.x <= eps;
  const onY0 = best.y <= eps;
  const onSum = best.x + best.y >= 3 - eps;
  const active: string[] = [];
  if (onX0) active.push('x ≥ 0');
  if (onY0) active.push('y ≥ 0');
  if (onSum) active.push('x + y ≤ 3');

  // Calcul des multiplicateurs KKT exacts : -(x-a, y-b) = muX*(-1,0) + muY*(0,-1) + muSum*(1,1)
  // i.e. (a - x) = -muX + muSum, (b - y) = -muY + muSum
  let muX = 0;
  let muY = 0;
  let muSum = 0;
  if (onSum && !onX0 && !onY0) {
    muSum = Math.max(0, a - best.x);
  } else if (onSum && onX0) {
    muSum = Math.max(0, b - best.y);
    muX = Math.max(0, muSum - (a - best.x));
  } else if (onSum && onY0) {
    muSum = Math.max(0, a - best.x);
    muY = Math.max(0, muSum - (b - best.y));
  } else {
    if (onX0) muX = Math.max(0, -(a - best.x));
    if (onY0) muY = Math.max(0, -(b - best.y));
  }

  return { x: best.x, y: best.y, active, muX, muY, muSum };
}

export function KktContraintes() {
  const [a, setA] = useState(2.6);
  const [b, setB] = useState(2.0);

  const sol = useMemo(() => projectTriangle(a, b), [a, b]);

  const W = 380;
  const H = 230;
  const padL = 44;
  const padB = 34;
  const scale = 38; // x in [-1, 4.5] -> ~210px, y in [-1, 4] -> ~190px
  const originX = padL + 1.1 * scale;
  const originY = H - padB - 0.7 * scale;

  const toX = (x: number) => originX + x * scale;
  const toY = (y: number) => originY - y * scale;

  const dist = Math.hypot(sol.x - a, sol.y - b);
  // Vecteur -grad f(x*) = (a - x*, b - y*)
  const negGradX = a - sol.x;
  const negGradY = b - sol.y;

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Conditions KKT : min ½‖(x, y) − (a, b)‖² sur &#123;x ≥ 0, y ≥ 0, x + y ≤ 3&#125;</strong>
      </div>

      <label className="viz-slider">
        <span>Cible libre a = {a.toFixed(1)}</span>
        <input type="range" min={-0.8} max={3.8} step={0.2} value={a} onChange={(e) => setA(Number(e.target.value))} />
      </label>

      <label className="viz-slider">
        <span>Cible libre b = {b.toFixed(1)}</span>
        <input type="range" min={-0.8} max={3.8} step={0.2} value={b} onChange={(e) => setB(Number(e.target.value))} />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Domaine admissible triangulaire, courbes de niveau circulaires et optimum KKT">
        <defs>
          <clipPath id="kkt-clip">
            <rect x={16} y={10} width={W - 32} height={H - 20} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={16} y1={originY} x2={W - 16} y2={originY} stroke="currentColor" strokeOpacity={0.3} />
        <line x1={originX} y1={10} x2={originX} y2={H - 10} stroke="currentColor" strokeOpacity={0.3} />
        {[0, 1, 2, 3].map((v) => (
          <g key={v}>
            <text x={toX(v)} y={originY + 14} fontSize={9.5} textAnchor="middle" fill="currentColor" fillOpacity={0.65}>
              {v}
            </text>
            {v > 0 && (
              <text x={originX - 8} y={toY(v) + 3} fontSize={9.5} textAnchor="end" fill="currentColor" fillOpacity={0.65}>
                {v}
              </text>
            )}
          </g>
        ))}

        <g clipPath="url(#kkt-clip)">
          {/* Domaine admissible {x >= 0, y >= 0, x + y <= 3} */}
          <polygon
            points={`${toX(0)},${toY(0)} ${toX(3)},${toY(0)} ${toX(0)},${toY(3)}`}
            fill="var(--accent)"
            fillOpacity={0.14}
            stroke="var(--accent)"
            strokeWidth={1.8}
          />

          {/* Cercles de niveau autour de (a, b) */}
          {dist > 0.05 && (
            <>
              <circle cx={toX(a)} cy={toY(b)} r={dist * scale} fill="none" stroke="var(--ok, #16a34a)" strokeWidth={1.4} strokeDasharray="4 3" />
              <circle cx={toX(a)} cy={toY(b)} r={Math.max(0.4, dist * 0.5) * scale} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={1} />
            </>
          )}

          {/* Vecteur -grad f(x*) = (a - x*, b - y*) */}
          {dist > 0.05 && (
            <line
              x1={toX(sol.x)}
              y1={toY(sol.y)}
              x2={toX(sol.x + negGradX * 0.75)}
              y2={toY(sol.y + negGradY * 0.75)}
              stroke="var(--err, #dc2626)"
              strokeWidth={2}
            />
          )}

          {/* Minimum libre (a, b) */}
          <circle cx={toX(a)} cy={toY(b)} r={4} fill="currentColor" fillOpacity={0.45} />
          {/* Minimum contraint (x*, y*) */}
          <circle cx={toX(sol.x)} cy={toY(sol.y)} r={5} fill="var(--ok, #16a34a)" />
        </g>

        {/* Légende */}
        <g transform={`translate(${W - 154}, 20)`}>
          <circle cx={5} cy={0} r={4} fill="var(--ok, #16a34a)" />
          <text x={14} y={3} fontSize={9.5} fill="currentColor">
            x* = ({sol.x.toFixed(2)}, {sol.y.toFixed(2)})
          </text>
          <circle cx={5} cy={15} r={3.5} fill="currentColor" fillOpacity={0.45} />
          <text x={14} y={18} fontSize={9.5} fill="currentColor">
            Libre ({a.toFixed(1)}, {b.toFixed(1)})
          </text>
          <line x1={0} y1={30} x2={12} y2={30} stroke="var(--err, #dc2626)" strokeWidth={2} />
          <text x={16} y={33} fontSize={9.5} fill="currentColor">
            −∇f(x*) ∈ cône actif
          </text>
        </g>
      </svg>

      <div className="viz-meta">
        <span>Actives : {sol.active.join(', ')}</span>
        <span>μ = ({sol.muX.toFixed(2)}, {sol.muY.toFixed(2)}, {sol.muSum.toFixed(2)}) ≥ 0</span>
      </div>
    </div>
  );
}
