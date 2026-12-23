import { useMemo, useState } from 'react';

type BaseLaw = 'bernoulli' | 'exponentielle';

function stdNormPdf(z: number): number {
  return Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
}

function logFact(k: number): number {
  let s = 0;
  for (let i = 2; i <= k; i++) s += Math.log(i);
  return s;
}

/** Densité exacte de Z_n = (S_n - n)/sqrt(n) pour S_n ~ Gamma(n, 1) (somme de n Exp(1)). */
function expStdPdf(z: number, n: number): number {
  const x = n + z * Math.sqrt(n);
  if (x <= 0) return 0;
  const logF = 0.5 * Math.log(n) + (n - 1) * Math.log(x) - x - logFact(n - 1);
  return Math.exp(logF);
}

/** Probabilités exactes de S_n ~ B(n, p) avec p = 0.3, converties en histogramme centré-réduit. */
function bernoulliBars(n: number, p: number): Array<{ z: number; h: number; w: number }> {
  const mu = n * p;
  const sd = Math.sqrt(n * p * (1 - p));
  const w = 1 / sd;
  const bars: Array<{ z: number; h: number; w: number }> = [];
  const lfN = logFact(n);
  for (let k = 0; k <= n; k++) {
    const z = (k - mu) / sd;
    if (z < -3.6 || z > 3.6) continue;
    const logP = lfN - logFact(k) - logFact(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p);
    const prob = Math.exp(logP);
    bars.push({ z, h: prob / w, w });
  }
  return bars;
}

export function TlcConvergence() {
  const [law, setLaw] = useState<BaseLaw>('exponentielle');
  const [n, setN] = useState(5);

  const W = 380;
  const H = 220;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const zMin = -3.5;
  const zMax = 3.5;
  const yMax = law === 'exponentielle' && n === 1 ? 1.05 : 0.55;
  const yTicks = yMax > 0.6 ? [0, 0.5, 1.0] : [0, 0.2, 0.4];

  const toX = (z: number) => padL + ((z - zMin) / (zMax - zMin)) * plotW;
  const toY = (y: number) => padT + (1 - Math.min(y, yMax) / yMax) * plotH;

  const normPath = useMemo(() => {
    const pts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const z = zMin + (i / 140) * (zMax - zMin);
      const y = stdNormPdf(z);
      pts.push(`${i === 0 ? 'M' : 'L'}${toX(z).toFixed(1)},${toY(y).toFixed(1)}`);
    }
    return pts.join(' ');
  }, [yMax]);

  const expPath = useMemo(() => {
    if (law !== 'exponentielle') return '';
    const pts: string[] = [];
    let started = false;
    for (let i = 0; i <= 180; i++) {
      const z = zMin + (i / 180) * (zMax - zMin);
      const y = expStdPdf(z, n);
      if (y > 0) {
        pts.push(`${!started ? 'M' : 'L'}${toX(z).toFixed(1)},${toY(y).toFixed(1)}`);
        started = true;
      }
    }
    return pts.join(' ');
  }, [law, n, yMax]);

  const bars = useMemo(() => {
    if (law !== 'bernoulli') return [];
    return bernoulliBars(n, 0.3);
  }, [law, n]);

  const sigmaMean = law === 'exponentielle' ? 1 / Math.sqrt(n) : Math.sqrt(0.21 / n);

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Théorème limite central : convergence de Zₙ = (X̄ₙ − μ) / (σ/√n) vers N(0, 1)</strong>
        <div className="row" style={{ gap: '0.4rem' }}>
          <button
            type="button"
            className={law === 'exponentielle' ? 'btn primary' : 'btn'}
            onClick={() => setLaw('exponentielle')}
          >
            Exponentielle E(1)
          </button>
          <button
            type="button"
            className={law === 'bernoulli' ? 'btn primary' : 'btn'}
            onClick={() => setLaw('bernoulli')}
          >
            Bernoulli B(0,3)
          </button>
        </div>
      </div>

      <label className="viz-slider">
        <span>Taille d’échantillon n = {n}</span>
        <input
          type="range"
          min={1}
          max={40}
          step={1}
          value={n}
          onChange={(e) => setN(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Convergence de la moyenne standardisée vers la loi normale centrée réduite">
        {/* Axes */}
        <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} stroke="currentColor" strokeOpacity={0.35} />
        <line x1={toX(0)} y1={padT} x2={toX(0)} y2={toY(0)} stroke="currentColor" strokeOpacity={0.2} strokeDasharray="3 3" />

        {/* Ticks X */}
        {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
          <g key={z}>
            <line x1={toX(z)} y1={toY(0)} x2={toX(z)} y2={toY(0) + 4} stroke="currentColor" strokeOpacity={0.4} />
            <text x={toX(z)} y={toY(0) + 16} fontSize={10} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
              {z}
            </text>
          </g>
        ))}

        {/* Ticks Y */}
        {yTicks.map((y) => (
          <g key={y}>
            <line x1={padL - 4} y1={toY(y)} x2={padL} y2={toY(y)} stroke="currentColor" strokeOpacity={0.4} />
            <text x={padL - 7} y={toY(y) + 3} fontSize={10} textAnchor="end" fill="currentColor" fillOpacity={0.7}>
              {y.toFixed(1)}
            </text>
          </g>
        ))}

        {/* Loi exacte de Z_n */}
        {law === 'bernoulli' &&
          bars.map((b, idx) => {
            const x1 = toX(b.z - b.w / 2);
            const x2 = toX(b.z + b.w / 2);
            const rectX = Math.max(padL, x1);
            const rectW = Math.max(1, Math.min(W - padR, x2) - rectX);
            const rectY = toY(b.h);
            return (
              <rect
                key={idx}
                x={rectX}
                y={rectY}
                width={rectW}
                height={Math.max(0, toY(0) - rectY)}
                fill="var(--accent)"
                fillOpacity={0.35}
                stroke="var(--accent)"
                strokeWidth={0.8}
              />
            );
          })}

        {law === 'exponentielle' && expPath && (
          <path d={expPath} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
        )}

        {/* Limite N(0,1) */}
        <path d={normPath} fill="none" stroke="var(--ok, #16a34a)" strokeWidth={1.8} strokeDasharray="5 3" />

        {/* Légende */}
        <g transform={`translate(${W - 148}, ${padT + 8})`}>
          <line x1={0} y1={0} x2={16} y2={0} stroke="var(--accent)" strokeWidth={2.2} />
          <text x={22} y={4} fontSize={10} fill="currentColor">
            Loi exacte Z_n (n={n})
          </text>
          <line x1={0} y1={15} x2={16} y2={15} stroke="var(--ok, #16a34a)" strokeWidth={1.8} strokeDasharray="5 3" />
          <text x={22} y={19} fontSize={10} fill="currentColor">
            Limite N(0, 1)
          </text>
        </g>
      </svg>

      <div className="viz-meta">
        <span>Écart-type de X̄_n : σ/√n = {sigmaMean.toFixed(3)}</span>
        <span>Borne Bienaymé-Tchebychev P(|Z_n| ≥ 2) ≤ 25 % (vs 4,6 % pour N(0,1))</span>
      </div>
    </div>
  );
}
