import { useMemo, useState } from 'react';

const BASE_POINTS = [
  { x: -2, y: -2.5 },
  { x: -1, y: -0.5 },
  { x: 0, y: 0.5 },
  { x: 1, y: 1.5 },
  { x: 2, y: 3.5 },
];

const OUTLIER = { x: 2.4, y: -2.0 };

export function RegressionMco() {
  const [withOutlier, setWithOutlier] = useState(false);
  const [manualSlope, setManualSlope] = useState<number | null>(null);

  const pts = useMemo(() => (withOutlier ? [...BASE_POINTS, OUTLIER] : BASE_POINTS), [withOutlier]);

  const stats = useMemo(() => {
    const n = pts.length;
    const xbar = pts.reduce((s, p) => s + p.x, 0) / n;
    const ybar = pts.reduce((s, p) => s + p.y, 0) / n;
    const sxx = pts.reduce((s, p) => s + (p.x - xbar) ** 2, 0);
    const sxy = pts.reduce((s, p) => s + (p.x - xbar) * (p.y - ybar), 0);
    const syy = pts.reduce((s, p) => s + (p.y - ybar) ** 2, 0);
    const betaOpt = sxy / sxx;
    const alphaOpt = ybar - betaOpt * xbar;
    const r2Opt = (sxy * sxy) / (sxx * syy);
    return { xbar, ybar, sxx, syy, betaOpt, alphaOpt, r2Opt };
  }, [pts]);

  const beta = manualSlope ?? stats.betaOpt;
  const alpha = stats.ybar - beta * stats.xbar;

  const scr = useMemo(
    () => pts.reduce((s, p) => s + (p.y - (alpha + beta * p.x)) ** 2, 0),
    [pts, alpha, beta],
  );
  const r2 = Math.max(0, 1 - scr / stats.syy);

  const W = 380;
  const H = 225;
  const padL = 36;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xMin = -3;
  const xMax = 3;
  const yMin = -4;
  const yMax = 4.5;

  const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const toY = (y: number) => padT + (1 - (y - yMin) / (yMax - yMin)) * plotH;

  const yLeft = alpha + beta * xMin;
  const yRight = alpha + beta * xMax;

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Droite des moindres carrés (CAPM : rendement action vs marché)</strong>
        <div className="row" style={{ gap: '0.35rem' }}>
          <button
            type="button"
            className={manualSlope === null ? 'btn primary' : 'btn'}
            onClick={() => setManualSlope(null)}
          >
            Optimum MCO (β̂ = {stats.betaOpt.toFixed(2)})
          </button>
          <button
            type="button"
            className={withOutlier ? 'btn primary' : 'btn'}
            onClick={() => {
              setWithOutlier((v) => !v);
              setManualSlope(null);
            }}
          >
            {withOutlier ? 'Retirer outlier' : 'Ajouter outlier'}
          </button>
        </div>
      </div>

      <label className="viz-slider">
        <span>Pente testée β = {beta.toFixed(2)} (α = {alpha.toFixed(2)})</span>
        <input
          type="range"
          min={-0.2}
          max={2.4}
          step={0.05}
          value={Number(beta.toFixed(2))}
          onChange={(e) => setManualSlope(Number(e.target.value))}
        />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Nuage de points, droite des moindres carrés et résidus verticaux">
        <defs>
          <clipPath id="reg-mco-clip">
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={padL} y1={toY(0)} x2={W - padR} y2={toY(0)} stroke="currentColor" strokeOpacity={0.3} />
        <line x1={toX(0)} y1={padT} x2={toX(0)} y2={H - padB} stroke="currentColor" strokeOpacity={0.3} />

        {/* Ticks X */}
        {[-2, -1, 0, 1, 2].map((x) => (
          <g key={x}>
            <line x1={toX(x)} y1={H - padB} x2={toX(x)} y2={H - padB + 4} stroke="currentColor" strokeOpacity={0.4} />
            <text x={toX(x)} y={H - padB + 16} fontSize={10} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
              {x}%
            </text>
          </g>
        ))}

        {/* Ticks Y */}
        {[-3, 0, 3].map((y) => (
          <g key={y}>
            <line x1={padL - 4} y1={toY(y)} x2={padL} y2={toY(y)} stroke="currentColor" strokeOpacity={0.4} />
            <text x={padL - 7} y={toY(y) + 3} fontSize={10} textAnchor="end" fill="currentColor" fillOpacity={0.7}>
              {y}%
            </text>
          </g>
        ))}

        <g clipPath="url(#reg-mco-clip)">
          {/* Droite optimale en pointillés si pente manuelle */}
          {manualSlope !== null && (
            <line
              x1={toX(xMin)}
              y1={toY(stats.alphaOpt + stats.betaOpt * xMin)}
              x2={toX(xMax)}
              y2={toY(stats.alphaOpt + stats.betaOpt * xMax)}
              stroke="var(--ok, #16a34a)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
            />
          )}

          {/* Résidus verticaux */}
          {pts.map((p, i) => {
            const yhat = alpha + beta * p.x;
            return (
              <line
                key={`r-${i}`}
                x1={toX(p.x)}
                y1={toY(p.y)}
                x2={toX(p.x)}
                y2={toY(yhat)}
                stroke="var(--err, #dc2626)"
                strokeWidth={1.5}
                strokeOpacity={0.75}
              />
            );
          })}

          {/* Droite courante */}
          <line
            x1={toX(xMin)}
            y1={toY(yLeft)}
            x2={toX(xMax)}
            y2={toY(yRight)}
            stroke="var(--accent)"
            strokeWidth={2.2}
          />

          {/* Points */}
          {pts.map((p, i) => {
            const isOutlier = withOutlier && i === pts.length - 1;
            return (
              <circle
                key={`p-${i}`}
                cx={toX(p.x)}
                cy={toY(p.y)}
                r={isOutlier ? 4.5 : 3.8}
                fill={isOutlier ? 'var(--err, #dc2626)' : 'var(--accent)'}
              />
            );
          })}
        </g>
      </svg>

      <div className="viz-meta">
        <span>SCR = {scr.toFixed(2)} (min MCO : {(stats.syy * (1 - stats.r2Opt)).toFixed(2)})</span>
        <span>R² = {(r2 * 100).toFixed(1)} % (optimal : {(stats.r2Opt * 100).toFixed(1)} %)</span>
      </div>
    </div>
  );
}
