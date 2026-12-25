import { useMemo, useState } from 'react';

type Mode = 'geom' | 'riemann' | 'alternee';
const N = 30;

export function SerieSommePartielle() {
  const [mode, setMode] = useState<Mode>('geom');
  const [q, setQ] = useState(0.8);
  const [alpha, setAlpha] = useState(2.0);

  const { pts, limit, label, maxVal, minVal } = useMemo(() => {
    const arr: number[] = [];
    let acc = 0;
    if (mode === 'geom') {
      for (let n = 0; n < N; n++) {
        acc += Math.pow(q, n);
        arr.push(acc);
      }
      const lim = 1 / (1 - q);
      return {
        pts: arr,
        limit: lim,
        label: `S_n = Σ_{k=0}^{n-1} ${q.toFixed(2)}^k → ${lim.toFixed(3)}`,
        maxVal: lim * 1.12,
        minVal: 0,
      };
    }
    if (mode === 'riemann') {
      for (let n = 1; n <= N; n++) {
        acc += 1 / Math.pow(n, alpha);
        arr.push(acc);
      }
      // Approximation précise de zeta(alpha) pour alpha > 1 via queue intégrale (Euler-Maclaurin ordre 1)
      let lim: number | null = null;
      if (alpha > 1.001) {
        let s = 0;
        const M = 200;
        for (let k = 1; k <= M; k++) s += 1 / Math.pow(k, alpha);
        s += Math.pow(M, 1 - alpha) / (alpha - 1) - 0.5 * Math.pow(M, -alpha);
        lim = s;
      }
      const top = Math.max(arr[arr.length - 1], lim ?? 0) * 1.12;
      return {
        pts: arr,
        limit: lim,
        label:
          lim !== null
            ? `Σ 1/k^${alpha.toFixed(2)} converge vers ζ(${alpha.toFixed(2)}) ≈ ${lim.toFixed(3)}`
            : `Σ 1/k^${alpha.toFixed(2)} diverge vers +∞ (α ≤ 1)`,
        maxVal: Math.max(2, top),
        minVal: 0,
      };
    }
    // Harmonique alternée
    for (let n = 1; n <= N; n++) {
      acc += (n % 2 === 1 ? 1 : -1) / n;
      arr.push(acc);
    }
    return {
      pts: arr,
      limit: Math.LN2,
      label: `Σ (-1)^{k-1}/k converge vers ln(2) ≈ ${Math.LN2.toFixed(4)} (semi-convergente)`,
      maxVal: 1.12,
      minVal: 0,
    };
  }, [mode, q, alpha]);

  const W = 380;
  const H = 220;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const xS = (i: number) => padL + (i / (N - 1)) * (W - padL - padR);
  const yS = (v: number) => padT + (1 - (v - minVal) / (maxVal - minVal)) * (H - padT - padB);

  const path = pts
    .map((v, i) => `${i === 0 ? 'M' : 'L'}${xS(i).toFixed(1)},${yS(v).toFixed(1)}`)
    .join(' ');
  const sLast = pts[pts.length - 1];
  const remainder = limit !== null ? Math.abs(limit - sLast) : null;

  return (
    <div className="viz-box">
      <div className="viz-ctrl" style={{ marginBottom: '0.5rem' }}>
        <button
          type="button"
          className={mode === 'geom' ? 'btn-primary' : 'btn-ghost'}
          onClick={() => setMode('geom')}
        >
          Géométrique
        </button>
        <button
          type="button"
          className={mode === 'riemann' ? 'btn-primary' : 'btn-ghost'}
          onClick={() => setMode('riemann')}
        >
          Riemann (1/n^α)
        </button>
        <button
          type="button"
          className={mode === 'alternee' ? 'btn-primary' : 'btn-ghost'}
          onClick={() => setMode('alternee')}
        >
          Harmonique alternée
        </button>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Sommes partielles d'une série numérique">
        {/* Axes */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--line)" strokeWidth={1} />
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--line)" strokeWidth={1} />

        {/* Ticks Y */}
        {[0, 0.5, 1].map((frac) => {
          const val = minVal + frac * (maxVal - minVal);
          const y = yS(val);
          return (
            <g key={frac}>
              <line x1={padL - 3} y1={y} x2={padL} y2={y} stroke="var(--line)" strokeWidth={1} />
              <text x={padL - 6} y={y + 3} fontSize="8.5" textAnchor="end" fill="var(--ink-soft)">
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Ticks X */}
        {[1, 10, 20, 30].map((n) => (
          <text key={n} x={xS(n - 1)} y={H - 10} fontSize="8.5" textAnchor="middle" fill="var(--ink-soft)">
            n={n}
          </text>
        ))}

        {/* Limite éventuelle */}
        {limit !== null && (
          <g>
            <line
              x1={padL}
              y1={yS(limit)}
              x2={W - padR}
              y2={yS(limit)}
              stroke="var(--ok)"
              strokeWidth={1.3}
              strokeDasharray="4 3"
            />
            <text x={W - padR - 2} y={Math.max(padT + 9, yS(limit) - 4)} fontSize="8.5" textAnchor="end" fill="var(--ok)">
              S = {limit.toFixed(3)}
            </text>
          </g>
        )}

        {/* Courbe des sommes partielles */}
        <path d={path} fill="none" stroke="var(--accent)" strokeWidth={1.8} />
        {pts.map((v, i) => (
          <circle key={i} cx={xS(i)} cy={yS(v)} r={2.2} fill="var(--accent)" />
        ))}

        {/* Légende haute */}
        <text x={padL + 4} y={13} fontSize="9" fill="var(--ink-soft)">
          {label}
        </text>
      </svg>

      {mode === 'geom' && (
        <div className="viz-ctrl">
          <label>
            Raison q = {q.toFixed(2)}
            <input
              type="range"
              min="0.50"
              max="0.92"
              step="0.02"
              value={q}
              onChange={(e) => setQ(Number(e.target.value))}
            />
          </label>
        </div>
      )}

      {mode === 'riemann' && (
        <div className="viz-ctrl">
          <label>
            Exposant α = {alpha.toFixed(2)}
            <input
              type="range"
              min="0.60"
              max="2.50"
              step="0.05"
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
            />
          </label>
        </div>
      )}

      <p className="meta">
        Somme partielle S_{N} = <strong>{sLast.toFixed(4)}</strong>
        {remainder !== null
          ? ` · Reste |R_${N}| ≈ ${remainder.toFixed(4)}`
          : ' · Pas de limite finie : la série diverge vers +∞.'}
      </p>
    </div>
  );
}
