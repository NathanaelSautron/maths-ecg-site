import { useMemo, useState } from 'react';

const N_STEPS = 80;
const N_PATHS = 6;

/** Trajectoires browniennes standards W_t déterministes (Mulberry32 + Box-Muller). */
const BROWNIAN_PATHS: number[][] = (() => {
  let a = 987654321 >>> 0;
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const nextNorm = () => {
    const u1 = Math.max(1e-12, rand());
    const u2 = rand();
    return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
  };
  const dt = 1 / N_STEPS;
  const sq = Math.sqrt(dt);
  const paths: number[][] = [];
  for (let p = 0; p < N_PATHS; p++) {
    const w = [0];
    for (let k = 1; k <= N_STEPS; k++) {
      w.push(w[k - 1] + sq * nextNorm());
    }
    paths.push(w);
  }
  return paths;
})();

export function BrownienIto() {
  const [mu, setMu] = useState(0.08);
  const [sigma, setSigma] = useState(0.25);

  const s0 = 100;
  const W = 380;
  const H = 225;
  const padL = 40;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const yMin = 30;
  const yMax = 210;

  const toX = (t: number) => padL + t * plotW;
  const toY = (s: number) => padT + (1 - (s - yMin) / (yMax - yMin)) * plotH;

  const { pathStrings, meanPath, medPath } = useMemo(() => {
    const drift = mu - 0.5 * sigma * sigma;
    const pStrs = BROWNIAN_PATHS.map((w) => {
      const pts: string[] = [];
      for (let k = 0; k <= N_STEPS; k++) {
        const t = k / N_STEPS;
        const s = s0 * Math.exp(drift * t + sigma * w[k]);
        pts.push(`${k === 0 ? 'M' : 'L'}${toX(t).toFixed(1)},${toY(s).toFixed(1)}`);
      }
      return pts.join(' ');
    });

    const mPts: string[] = [];
    const mdPts: string[] = [];
    for (let k = 0; k <= 40; k++) {
      const t = k / 40;
      mPts.push(`${k === 0 ? 'M' : 'L'}${toX(t).toFixed(1)},${toY(s0 * Math.exp(mu * t)).toFixed(1)}`);
      mdPts.push(`${k === 0 ? 'M' : 'L'}${toX(t).toFixed(1)},${toY(s0 * Math.exp(drift * t)).toFixed(1)}`);
    }
    return { pathStrings: pStrs, meanPath: mPts.join(' '), medPath: mdPts.join(' ') };
  }, [mu, sigma]);

  const meanT = s0 * Math.exp(mu);
  const medT = s0 * Math.exp(mu - 0.5 * sigma * sigma);

  return (
    <div className="viz-card">
      <div className="viz-head">
        <strong>Mouvement brownien géométrique : espérance vs médiane (terme d’Itô −½σ²)</strong>
      </div>

      <label className="viz-slider">
        <span>Drift μ = {(mu * 100).toFixed(0)} %</span>
        <input type="range" min={-0.04} max={0.20} step={0.02} value={mu} onChange={(e) => setMu(Number(e.target.value))} />
      </label>

      <label className="viz-slider">
        <span>Volatilité σ = {(sigma * 100).toFixed(0)} % (volatility drag −½σ² = {(-0.5 * sigma * sigma * 100).toFixed(1)} %)</span>
        <input type="range" min={0.05} max={0.60} step={0.05} value={sigma} onChange={(e) => setSigma(Number(e.target.value))} />
      </label>

      <svg viewBox={`0 0 ${W} ${H}`} className="viz-svg" role="img" aria-label="Trajectoires de mouvement brownien géométrique, espérance et médiane">
        <defs>
          <clipPath id="gbm-clip">
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="currentColor" strokeOpacity={0.35} />
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="currentColor" strokeOpacity={0.35} />
        <line x1={padL} y1={toY(100)} x2={W - padR} y2={toY(100)} stroke="currentColor" strokeOpacity={0.2} strokeDasharray="3 3" />

        {[0, 0.25, 0.5, 0.75, 1].map((t) => (
          <text key={t} x={toX(t)} y={H - padB + 15} fontSize={9.5} textAnchor="middle" fill="currentColor" fillOpacity={0.7}>
            t={t}
          </text>
        ))}

        {[50, 100, 150, 200].map((s) => (
          <g key={s}>
            <line x1={padL - 4} y1={toY(s)} x2={padL} y2={toY(s)} stroke="currentColor" strokeOpacity={0.4} />
            <text x={padL - 6} y={toY(s) + 3} fontSize={9.5} textAnchor="end" fill="currentColor" fillOpacity={0.7}>
              {s}
            </text>
          </g>
        ))}

        <g clipPath="url(#gbm-clip)">
          {pathStrings.map((d, i) => (
            <path key={i} d={d} fill="none" stroke="var(--accent)" strokeOpacity={0.45} strokeWidth={1.3} />
          ))}
          <path d={meanPath} fill="none" stroke="var(--ok, #16a34a)" strokeWidth={2.2} strokeDasharray="5 3" />
          <path d={medPath} fill="none" stroke="var(--err, #dc2626)" strokeWidth={2.2} strokeDasharray="3 2" />
        </g>

        {/* Légende */}
        <g transform={`translate(${padL + 10}, ${padT + 8})`}>
          <line x1={0} y1={0} x2={14} y2={0} stroke="var(--ok, #16a34a)" strokeWidth={2.2} strokeDasharray="5 3" />
          <text x={18} y={3} fontSize={9.5} fill="currentColor">
            Espérance E[S₁] = {meanT.toFixed(1)}
          </text>
          <line x1={0} y1={14} x2={14} y2={14} stroke="var(--err, #dc2626)" strokeWidth={2.2} strokeDasharray="3 2" />
          <text x={18} y={17} fontSize={9.5} fill="currentColor">
            Médiane(S₁) = {medT.toFixed(1)}
          </text>
        </g>
      </svg>

      <div className="viz-meta">
        <span>S₁ = 100·exp((μ − ½σ²) + σ W₁)</span>
        <span>À σ = 50 % et μ = 8 %, la médiane tombe à 95,6 (&lt; 100) !</span>
      </div>
    </div>
  );
}
