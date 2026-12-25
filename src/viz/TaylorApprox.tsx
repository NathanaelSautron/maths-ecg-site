import { useMemo, useState } from 'react';

type FnKey = 'exp' | 'ln1p' | 'sin';

function evalFn(fn: FnKey, x: number): number {
  if (fn === 'exp') return Math.exp(x);
  if (fn === 'ln1p') return Math.log(1 + x);
  return Math.sin(x);
}

function evalTaylor(fn: FnKey, x: number, order: number): number {
  if (fn === 'exp') {
    let sum = 1;
    let term = 1;
    for (let k = 1; k <= order; k++) {
      term = (term * x) / k;
      sum += term;
    }
    return sum;
  }
  if (fn === 'ln1p') {
    let sum = 0;
    let p = x;
    for (let k = 1; k <= order; k++) {
      sum += (k % 2 === 1 ? 1 : -1) * (p / k);
      p *= x;
    }
    return sum;
  }
  // sin(x)
  let sum = 0;
  let fact = 1;
  for (let k = 1; k <= order; k++) {
    fact *= k;
    if (k % 2 === 1) {
      const sign = ((k - 1) / 2) % 2 === 0 ? 1 : -1;
      sum += (sign * Math.pow(x, k)) / fact;
    }
  }
  return sum;
}

export function TaylorApprox() {
  const [fn, setFn] = useState<FnKey>('exp');
  const [order, setOrder] = useState(2);

  const W = 380;
  const H = 225;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xMin = fn === 'ln1p' ? -0.8 : -2.0;
  const xMax = fn === 'ln1p' ? 1.8 : 2.0;
  const yMin = fn === 'exp' ? -0.5 : -2.0;
  const yMax = fn === 'exp' ? 5.5 : 2.0;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  const { exactPath, taylorPath, errAtPoint } = useMemo(() => {
    const N = 160;
    const exPts: string[] = [];
    const tyPts: string[] = [];
    for (let i = 0; i <= N; i++) {
      const x = xMin + (i / N) * (xMax - xMin);
      const ye = evalFn(fn, x);
      const yt = evalTaylor(fn, x, order);
      exPts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(ye).toFixed(1)}`);
      tyPts.push(`${i === 0 ? 'M' : 'L'}${toX(x).toFixed(1)},${toY(yt).toFixed(1)}`);
    }
    const x0 = 0.8;
    const err = Math.abs(evalFn(fn, x0) - evalTaylor(fn, x0, order));
    return { exactPath: exPts.join(' '), taylorPath: tyPts.join(' '), errAtPoint: err };
  }, [fn, order, xMin, xMax, yMin, yMax]);

  const xTicks = fn === 'ln1p' ? [-0.5, 0, 0.5, 1, 1.5] : [-2, -1, 0, 1, 2];
  const yTicks = fn === 'exp' ? [0, 2, 4] : [-1, 0, 1];

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Approximation de Taylor en 0 : f(x) vs Tₙ(x)</strong>
        <div className="row" style={{ gap: '0.35rem' }}>
          {(
            [
              ['exp', 'eˣ'],
              ['ln1p', 'ln(1+x)'],
              ['sin', 'sin(x)'],
            ] as Array<[FnKey, string]>
          ).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={fn === k ? 'btn primary' : 'btn'}
              onClick={() => setFn(k)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <label className="viz-slider">
        <span>Ordre du développement limité n = {order}</span>
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={order}
          onChange={(e) => setOrder(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Fonction exacte et polynôme de Taylor en 0 d ordre n">
        <defs>
          <clipPath id="taylor-clip">
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} stroke="currentColor" strokeOpacity={0.3} />
        <line x1={toX(0)} y1={padT} x2={toX(0)} y2={H - padB} stroke="currentColor" strokeOpacity={0.3} />

        {/* Ticks X */}
        {xTicks.map((x) => (
          <g key={x}>
            <line x1={toX(x)} y1={H - padB} x2={toX(x)} y2={H - padB + 4} stroke="currentColor" strokeOpacity={0.4} />
            <text x={toX(x)} y={H - padB + 16} fontSize={10} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
              {x}
            </text>
          </g>
        ))}

        {/* Ticks Y */}
        {yTicks.map((y) => (
          <g key={y}>
            <line x1={padL - 4} y1={toY(y)} x2={padL} y2={toY(y)} stroke="currentColor" strokeOpacity={0.4} />
            <text x={padL - 7} y={toY(y) + 3} fontSize={10} textAnchor="end" fill="currentColor" fillOpacity={0.7}>
              {y}
            </text>
          </g>
        ))}

        <g clipPath="url(#taylor-clip)">
          <path d={exactPath} fill="none" stroke="currentColor" strokeOpacity={0.85} strokeWidth={2.2} />
          <path d={taylorPath} fill="none" stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 3" />
          {/* Point de mesure x0 = 0.8 */}
          <circle cx={toX(0.8)} cy={toY(evalFn(fn, 0.8))} r={3.2} fill="currentColor" />
          <circle cx={toX(0.8)} cy={toY(evalTaylor(fn, 0.8, order))} r={3.2} fill="var(--accent)" />
        </g>

        {/* Légende */}
        <g transform={`translate(${padL + 10}, ${padT + 10})`}>
          <line x1={0} y1={0} x2={14} y2={0} stroke="currentColor" strokeWidth={2.2} />
          <text x={18} y={3} fontSize={9.5} fill="currentColor">
            Fonction exacte f(x)
          </text>
          <line x1={0} y1={14} x2={14} y2={14} stroke="var(--accent)" strokeWidth={2} strokeDasharray="5 3" />
          <text x={18} y={17} fontSize={9.5} fill="currentColor">
            Polynôme de Taylor T_{order}(x)
          </text>
        </g>
      </svg>

      <div className="viz-meta">
        <span>Erreur |f(0,8) − T_{order}(0,8)| = {errAtPoint.toExponential(2)}</span>
        <span>Au voisinage de 0, l’erreur décroît en o(x^{order}).</span>
      </div>
    </div>
  );
}
