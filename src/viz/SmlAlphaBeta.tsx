import { useState } from 'react';

const RF = 0.02;

export function SmlAlphaBeta() {
  const [erpPct, setErpPct] = useState(6.0);
  const [betaF, setBetaF] = useState(1.25);
  const [muFPct, setMuFPct] = useState(11.5);

  const erp = erpPct / 100;
  const muM = RF + erp;
  const muF = muFPct / 100;
  const smlF = RF + betaF * erp;
  const rawAlpha = muF - smlF;
  const alpha = Math.abs(rawAlpha) < 1e-12 ? 0 : rawAlpha;
  const treynor = (muF - RF) / betaF;

  const W = 380;
  const H = 225;
  const padL = 44;
  const padR = 18;
  const padT = 22;
  const padB = 30;

  const bMax = 2.0;
  const mMin = 0.0;
  const mMax = 0.20;
  const xS = (b: number) => padL + (b / bMax) * (W - padL - padR);
  const yS = (m: number) => padT + (1 - (m - mMin) / (mMax - mMin)) * (H - padT - padB);

  const smlEnd = RF + bMax * erp;
  const alphaColor = alpha >= 0 ? 'var(--success)' : 'var(--error)';

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Droite de marché des titres (SML) et alpha de Jensen">
        <defs>
          <clipPath id="sml-clip">
            <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--border)" strokeWidth={1} />
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--border)" strokeWidth={1} />

        {/* Ticks Y */}
        {[0, 5, 10, 15, 20].map((pct) => (
          <g key={pct}>
            <line x1={padL - 3} y1={yS(pct / 100)} x2={padL} y2={yS(pct / 100)} stroke="var(--border)" strokeWidth={1} />
            <text x={padL - 6} y={yS(pct / 100) + 3} fontSize="8.5" textAnchor="end" fill="var(--muted)">
              {pct}%
            </text>
          </g>
        ))}

        {/* Ticks X */}
        {[0, 0.5, 1, 1.5, 2].map((b) => (
          <text key={b} x={xS(b)} y={H - 10} fontSize="8.5" textAnchor="middle" fill="var(--muted)">
            β={b.toFixed(1)}
          </text>
        ))}

        <g clipPath="url(#sml-clip)">
          {/* Droite SML */}
          <line x1={xS(0)} y1={yS(RF)} x2={xS(bMax)} y2={yS(smlEnd)} stroke="var(--accent)" strokeWidth={2} />

          {/* Segment vertical alpha */}
          <line
            x1={xS(betaF)}
            y1={yS(smlF)}
            x2={xS(betaF)}
            y2={yS(muF)}
            stroke={alphaColor}
            strokeWidth={2.4}
            strokeDasharray="3 2"
          />

          {/* Point marché M */}
          <circle cx={xS(1)} cy={yS(muM)} r={4} fill="var(--accent)" />
          <text x={xS(1) + 6} y={yS(muM) + 11} fontSize="8.5" fontWeight="600" fill="var(--accent)">
            Marché M
          </text>

          {/* Projection SML du fonds */}
          <circle cx={xS(betaF)} cy={yS(smlF)} r={3} fill="var(--accent)" />

          {/* Point Fonds F */}
          <circle cx={xS(betaF)} cy={yS(muF)} r={4.8} fill={alphaColor} />
          <text
            x={xS(betaF) + (betaF > 1.5 ? -44 : 7)}
            y={yS(muF) + (alpha >= 0 ? -6 : 12)}
            fontSize="8.5"
            fontWeight="600"
            fill={alphaColor}
          >
            F (α={alpha >= 0 ? '+' : ''}
            {(alpha * 100).toFixed(1)}%)
          </text>
        </g>

        {/* Point r_f hors clip */}
        <circle cx={xS(0)} cy={yS(RF)} r={3.5} fill="var(--accent)" />

        {/* Légende */}
        <text x={padL + 4} y={13} fontSize="8.5" fill="var(--accent)">
          — SML : E[R] = r_f + β(E[R_M] − r_f)
        </text>
      </svg>

      <div className="viz-ctrl">
        <label>
          Prime marché = {erpPct.toFixed(1)} %
          <input type="range" min="3.0" max="8.0" step="0.5" value={erpPct} onChange={(e) => setErpPct(Number(e.target.value))} />
        </label>
        <label>
          Bêta β_F = {betaF.toFixed(2)}
          <input type="range" min="0.20" max="1.80" step="0.05" value={betaF} onChange={(e) => setBetaF(Number(e.target.value))} />
        </label>
        <label>
          Rendement μ_F = {muFPct.toFixed(1)} %
          <input type="range" min="2.0" max="18.0" step="0.5" value={muFPct} onChange={(e) => setMuFPct(Number(e.target.value))} />
        </label>
      </div>

      <p className="meta">
        Rendement attendu CAPM = <strong>{(smlF * 100).toFixed(2)} %</strong> · Alpha de Jensen α ={' '}
        <strong>
          {alpha >= 0 ? '+' : ''}
          {(alpha * 100).toFixed(2)} %
        </strong>{' '}
        · Ratio de Treynor = <strong>{(treynor * 100).toFixed(2)} %</strong> (vs prime de marché {erpPct.toFixed(1)} %).
      </p>
    </div>
  );
}
