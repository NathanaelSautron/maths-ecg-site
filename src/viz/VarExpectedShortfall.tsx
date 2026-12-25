import { useMemo, useState } from 'react';

type Dist = 'normal' | 't5';

// PDF et CDF de N(0, 1) (Abramowitz & Stegun 7.1.26, précision < 1.5e-7)
function normPdf(x: number): number {
  return Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
}

function normCdf(x: number): number {
  const s = x < 0 ? -1 : 1;
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t) *
      Math.exp(-z * z);
  return 0.5 * (1 + s * erf);
}

// Student-t (nu = 5) normalisée à variance 1 : X = sqrt(3/5) * T_5
const NU = 5;
const SCALE = Math.sqrt((NU - 2) / NU); // sqrt(3/5)

function t5RawPdf(x: number): number {
  const u2 = (x * x) / NU;
  return (8 / (3 * Math.PI * Math.sqrt(NU))) * Math.pow(1 + u2, -3);
}

function t5RawCdf(x: number): number {
  const u = x / Math.sqrt(NU);
  const d = 1 + u * u;
  return 0.5 + (Math.atan(u) + u / d + (2 * u) / (3 * d * d)) / Math.PI;
}

function unitT5Pdf(x: number): number {
  return t5RawPdf(x / SCALE) / SCALE;
}

function unitT5Cdf(x: number): number {
  return t5RawCdf(x / SCALE);
}

function invertCdf(cdf: (x: number) => number, alpha: number): number {
  let lo = 0;
  let hi = 12;
  for (let i = 0; i < 50; i++) {
    const mid = 0.5 * (lo + hi);
    if (cdf(mid) < alpha) lo = mid;
    else hi = mid;
  }
  return 0.5 * (lo + hi);
}

export function VarExpectedShortfall() {
  const [dist, setDist] = useState<Dist>('normal');
  const [alphaPct, setAlphaPct] = useState(95.0);

  const alpha = alphaPct / 100;

  const { curvePts, tailPts, varVal, esVal, yMax } = useMemo(() => {
    const pdf = dist === 'normal' ? normPdf : unitT5Pdf;
    const cdf = dist === 'normal' ? normCdf : unitT5Cdf;
    const q = invertCdf(cdf, alpha);
    let es: number;
    if (dist === 'normal') {
      es = normPdf(q) / (1 - alpha);
    } else {
      const qRaw = q / SCALE;
      es = (SCALE * t5RawPdf(qRaw) * (NU + qRaw * qRaw)) / ((NU - 1) * (1 - alpha));
    }

    const xMin = -4.2;
    const xMax = 4.2;
    const steps = 120;
    const cPts: { x: number; y: number }[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      cPts.push({ x, y: pdf(x) });
    }
    const tPts: { x: number; y: number }[] = [{ x: q, y: 0 }, { x: q, y: pdf(q) }];
    for (let i = 1; i <= 40; i++) {
      const x = q + (i / 40) * (xMax - q);
      tPts.push({ x, y: pdf(x) });
    }
    tPts.push({ x: xMax, y: 0 });

    return {
      curvePts: cPts,
      tailPts: tPts,
      varVal: q,
      esVal: es,
      yMax: dist === 'normal' ? 0.44 : 0.54,
    };
  }, [dist, alpha]);

  const W = 380;
  const H = 220;
  const padL = 36;
  const padR = 16;
  const padT = 22;
  const padB = 30;
  const xMin = -4.2;
  const xMax = 4.2;
  const xS = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * (W - padL - padR);
  const yS = (y: number) => padT + (1 - y / yMax) * (H - padT - padB);

  const curvePath = curvePts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.y).toFixed(1)}`)
    .join(' ');
  const tailPath =
    tailPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.x).toFixed(1)},${yS(p.y).toFixed(1)}`).join(' ') + ' Z';

  return (
    <div className="viz-box">
      <div className="viz-ctrl" style={{ marginBottom: '0.5rem' }}>
        <button
          type="button"
          className={dist === 'normal' ? 'btn-primary' : 'btn-ghost'}
          onClick={() => setDist('normal')}
        >
          Normale N(0, 1)
        </button>
        <button
          type="button"
          className={dist === 't5' ? 'btn-primary' : 'btn-ghost'}
          onClick={() => setDist('t5')}
        >
          Student t₅ (queues épaisses, σ=1)
        </button>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Densité des pertes, VaR et Expected Shortfall">
        {/* Axes */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--line)" strokeWidth={1} />
        <line x1={xS(0)} y1={padT} x2={xS(0)} y2={H - padB} stroke="var(--line)" strokeWidth={1} strokeDasharray="2 2" />

        {/* Ticks X */}
        {[-4, -2, 0, 2, 4].map((x) => (
          <text key={x} x={xS(x)} y={H - 10} fontSize="8.5" textAnchor="middle" fill="var(--ink-soft)">
            {x > 0 ? `+${x}σ` : `${x}σ`}
          </text>
        ))}

        {/* Queue de perte (1 - alpha) */}
        <path d={tailPath} fill="var(--err)" opacity={0.28} />

        {/* Densité */}
        <path d={curvePath} fill="none" stroke="var(--accent)" strokeWidth={2} />

        {/* Ligne VaR */}
        <line
          x1={xS(varVal)}
          y1={padT + 14}
          x2={xS(varVal)}
          y2={H - padB}
          stroke="var(--err)"
          strokeWidth={1.6}
          strokeDasharray="4 2"
        />
        <text x={xS(varVal) - 3} y={padT + 11} fontSize="8.5" textAnchor="end" fontWeight="600" fill="var(--err)">
          VaR = {varVal.toFixed(2)}σ
        </text>

        {/* Ligne ES */}
        <line
          x1={xS(esVal)}
          y1={padT + 28}
          x2={xS(esVal)}
          y2={H - padB}
          stroke="var(--ink)"
          strokeWidth={1.8}
        />
        <text
          x={xS(esVal) > W - 78 ? xS(esVal) - 4 : xS(esVal) + 4}
          y={padT + 25}
          fontSize="8.5"
          textAnchor={xS(esVal) > W - 78 ? 'end' : 'start'}
          fontWeight="600"
          fill="var(--ink)"
        >
          ES = {esVal.toFixed(2)}σ
        </text>

        {/* Légende */}
        <text x={padL + 2} y={13} fontSize="8.5" fill="var(--ink-soft)">
          Pertes L (à droite) · Aire rouge = 1 − α = {(100 - alphaPct).toFixed(1)} %
        </text>
      </svg>

      <div className="viz-ctrl">
        <label>
          Niveau de confiance α = {alphaPct.toFixed(1)} %
          <input
            type="range"
            min="90.0"
            max="99.0"
            step="0.5"
            value={alphaPct}
            onChange={(e) => setAlphaPct(Number(e.target.value))}
          />
        </label>
      </div>

      <p className="meta">
        VaR_{alphaPct.toFixed(1)}% = <strong>{varVal.toFixed(3)} σ</strong> · ES_{alphaPct.toFixed(1)}% ={' '}
        <strong>{esVal.toFixed(3)} σ</strong> (rapport ES / VaR = <strong>{(esVal / varVal).toFixed(2)}</strong>). En queues épaisses (t₅), l&apos;ES explose beaucoup plus vite que la VaR !
      </p>
    </div>
  );
}
