import { useMemo, useState } from 'react';

type AlphaKey = '10' | '5' | '1';

const Z_CRIT: Record<AlphaKey, number> = {
  '10': 1.6449,
  '5': 1.96,
  '1': 2.5758,
};

function stdNormPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

/** Approximation précise (Abramowitz & Stegun 7.1.26, erreur < 1.5e-7) de erf(x) pour x >= 0. */
function erfPos(x: number): number {
  const t = 1 / (1 + 0.3275911 * x);
  const poly =
    t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  return 1 - poly * Math.exp(-x * x);
}

function twoSidedPValue(tObs: number): number {
  const z = Math.abs(tObs);
  const phi = 0.5 * (1 + erfPos(z / Math.SQRT2));
  return Math.max(0, 2 * (1 - phi));
}

export function TestHypothese() {
  const [alpha, setAlpha] = useState<AlphaKey>('5');
  const [tObs, setTObs] = useState(1.6);

  const zCrit = Z_CRIT[alpha];
  const pVal = twoSidedPValue(tObs);
  const reject = Math.abs(tObs) >= zCrit;

  const W = 380;
  const H = 220;
  const padL = 28;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const zMin = -4;
  const zMax = 4;
  const yMax = 0.45;

  const toX = (z: number) => padL + ((z - zMin) / (zMax - zMin)) * plotW;
  const toY = (y: number) => padT + (1 - y / yMax) * plotH;

  const { curvePath, leftTail, rightTail } = useMemo(() => {
    const curve: string[] = [];
    for (let i = 0; i <= 160; i++) {
      const z = zMin + (i / 160) * (zMax - zMin);
      curve.push(`${i === 0 ? 'M' : 'L'}${toX(z).toFixed(1)},${toY(stdNormPdf(z)).toFixed(1)}`);
    }

    const tail = (a: number, b: number) => {
      const pts: string[] = [`M${toX(a).toFixed(1)},${toY(0).toFixed(1)}`];
      for (let i = 0; i <= 40; i++) {
        const z = a + (i / 40) * (b - a);
        pts.push(`L${toX(z).toFixed(1)},${toY(stdNormPdf(z)).toFixed(1)}`);
      }
      pts.push(`L${toX(b).toFixed(1)},${toY(0).toFixed(1)} Z`);
      return pts.join(' ');
    };

    return {
      curvePath: curve.join(' '),
      leftTail: tail(zMin, -zCrit),
      rightTail: tail(zCrit, zMax),
    };
  }, [zCrit]);

  const tClamped = Math.max(zMin, Math.min(zMax, tObs));

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Test bilatéral sous H₀ : zone de rejet (α = {alpha} %) et p-valeur</strong>
        <div className="row" style={{ gap: '0.35rem' }}>
          {(['10', '5', '1'] as AlphaKey[]).map((a) => (
            <button
              key={a}
              type="button"
              className={alpha === a ? 'btn primary' : 'btn'}
              onClick={() => setAlpha(a)}
            >
              α = {a} %
            </button>
          ))}
        </div>
      </div>

      <label className="viz-slider">
        <span>Statistique observée t_obs = {tObs.toFixed(2)} (seuil ±{zCrit.toFixed(2)})</span>
        <input
          type="range"
          min={-3.8}
          max={3.8}
          step={0.1}
          value={tObs}
          onChange={(e) => setTObs(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Densité sous H0, zones critiques bilatérales et statistique de test observée">
        {/* Zones de rejet */}
        <path d={leftTail} fill="var(--err, #dc2626)" fillOpacity={0.28} />
        <path d={rightTail} fill="var(--err, #dc2626)" fillOpacity={0.28} />

        {/* Courbe N(0,1) */}
        <path d={curvePath} fill="none" stroke="currentColor" strokeOpacity={0.85} strokeWidth={2} />

        {/* Axe horizontal */}
        <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} stroke="currentColor" strokeOpacity={0.35} />
        {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
          <g key={z}>
            <line x1={toX(z)} y1={toY(0)} x2={toX(z)} y2={toY(0) + 4} stroke="currentColor" strokeOpacity={0.4} />
            <text x={toX(z)} y={toY(0) + 16} fontSize={10} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
              {z}
            </text>
          </g>
        ))}

        {/* Seuils critiques */}
        <line x1={toX(-zCrit)} y1={padT + 14} x2={toX(-zCrit)} y2={toY(0)} stroke="var(--err, #dc2626)" strokeWidth={1.2} strokeDasharray="3 3" />
        <line x1={toX(zCrit)} y1={padT + 14} x2={toX(zCrit)} y2={toY(0)} stroke="var(--err, #dc2626)" strokeWidth={1.2} strokeDasharray="3 3" />

        {/* Statistique observée */}
        <line
          x1={toX(tClamped)}
          y1={padT}
          x2={toX(tClamped)}
          y2={toY(0)}
          stroke={reject ? 'var(--err, #dc2626)' : 'var(--ok, #16a34a)'}
          strokeWidth={2.4}
        />
        <circle
          cx={toX(tClamped)}
          cy={toY(stdNormPdf(tClamped))}
          r={4}
          fill={reject ? 'var(--err, #dc2626)' : 'var(--ok, #16a34a)'}
        />
      </svg>

      <div className="viz-meta">
        <span>p-valeur bilatérale = {(pVal * 100).toFixed(2)} %</span>
        <span>Décision : {reject ? 'Rejet de H₀ (p ≤ α)' : 'Non-rejet de H₀ (p > α)'}</span>
      </div>
    </div>
  );
}
