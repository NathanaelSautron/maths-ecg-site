import { useMemo, useState } from 'react';

const T = 150;
const SIGMA_BAR_DAILY = 0.01; // 1 %/jour -> 15,87 % annualisé
const BAR_VAR = SIGMA_BAR_DAILY * SIGMA_BAR_DAILY;

// 150 innovations gaussiennes centrées réduites déterministes (Box-Muller, graine fixe)
// avec un choc de marché volontaire autour de t = 55 pour rendre le clustering lisible.
const INNOVATIONS: number[] = (() => {
  let s = 133742;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
  const z: number[] = [];
  for (let i = 0; i < T; i += 2) {
    const u1 = Math.max(1e-9, rand());
    const u2 = rand();
    const r = Math.sqrt(-2 * Math.log(u1));
    const th = 2 * Math.PI * u2;
    z.push(r * Math.cos(th));
    if (i + 1 < T) z.push(r * Math.sin(th));
  }
  // Choc de marché réaliste (-3.6 sigma puis -2.8 sigma) pour illustrer la grappe de volatilité
  z[54] = -3.6;
  z[56] = -2.8;
  return z;
})();

export function GarchVolatilite() {
  const [alpha, setAlpha] = useState(0.10);
  const [beta, setBeta] = useState(0.78);

  const persistence = alpha + beta;
  const omega = BAR_VAR * (1 - persistence);
  const halfLife = -Math.LN2 / Math.log(persistence);
  const annUncond = SIGMA_BAR_DAILY * Math.sqrt(252) * 100;

  const { returns, annVols, maxVol } = useMemo(() => {
    const r: number[] = new Array(T);
    const sig2: number[] = new Array(T);
    const av: number[] = new Array(T);
    sig2[0] = BAR_VAR;
    r[0] = Math.sqrt(sig2[0]) * INNOVATIONS[0];
    av[0] = Math.sqrt(sig2[0] * 252) * 100;
    let peak = av[0];
    for (let t = 1; t < T; t++) {
      sig2[t] = omega + alpha * r[t - 1] * r[t - 1] + beta * sig2[t - 1];
      r[t] = Math.sqrt(sig2[t]) * INNOVATIONS[t];
      av[t] = Math.sqrt(sig2[t] * 252) * 100;
      if (av[t] > peak) peak = av[t];
    }
    return { returns: r, annVols: av, maxVol: peak };
  }, [alpha, beta, omega]);

  const W = 380;
  const H = 240;
  const padL = 42;
  const padR = 14;
  const xS = (t: number) => padL + (t / (T - 1)) * (W - padL - padR);

  // Panneau haut : rendements journaliers r_t (%) dans [-8 %, +8 %]
  const topY0 = 14;
  const topH = 88;
  const rMax = 8;
  const yR = (pct: number) => {
    const clamped = Math.max(-rMax, Math.min(rMax, pct));
    return topY0 + ((rMax - clamped) / (2 * rMax)) * topH;
  };

  // Panneau bas : volatilité conditionnelle annualisée (%) dans [0 %, vMax]
  const botY0 = 122;
  const botH = 92;
  const vMax = Math.max(45, Math.ceil(maxVol / 10) * 10);
  const yV = (v: number) => botY0 + (1 - Math.min(v, vMax) / vMax) * botH;

  const volPath = annVols
    .map((v, t) => `${t === 0 ? 'M' : 'L'}${xS(t).toFixed(1)},${yV(v).toFixed(1)}`)
    .join(' ');
  const upperBand = annVols
    .map((v, t) => {
      const twoSigDailyPct = (2 * v) / Math.sqrt(252);
      return `${t === 0 ? 'M' : 'L'}${xS(t).toFixed(1)},${yR(twoSigDailyPct).toFixed(1)}`;
    })
    .join(' ');
  const lowerBand = annVols
    .map((v, t) => {
      const twoSigDailyPct = (-2 * v) / Math.sqrt(252);
      return `${t === 0 ? 'M' : 'L'}${xS(t).toFixed(1)},${yR(twoSigDailyPct).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rendements et volatilité conditionnelle GARCH(1,1)">
        {/* Panneau haut : rendements */}
        <line x1={padL} y1={yR(0)} x2={W - padR} y2={yR(0)} stroke="var(--line)" strokeWidth={1} />
        <line x1={padL} y1={topY0} x2={padL} y2={topY0 + topH} stroke="var(--line)" strokeWidth={1} />
        {[-6, 0, 6].map((p) => (
          <text key={p} x={padL - 5} y={yR(p) + 3} fontSize="8.5" textAnchor="end" fill="var(--ink-soft)">
            {p > 0 ? `+${p}%` : `${p}%`}
          </text>
        ))}
        <text x={padL + 4} y={topY0 + 9} fontSize="8.5" fill="var(--ink-soft)">
          Rendements r_t et enveloppe ±2σ_t
        </text>
        <path d={upperBand} fill="none" stroke="var(--accent)" strokeWidth={1} strokeDasharray="3 2" opacity={0.75} />
        <path d={lowerBand} fill="none" stroke="var(--accent)" strokeWidth={1} strokeDasharray="3 2" opacity={0.75} />
        {returns.map((rt, t) => {
          const pct = rt * 100;
          const x = xS(t);
          return (
            <line
              key={t}
              x1={x}
              y1={yR(0)}
              x2={x}
              y2={yR(pct)}
              stroke={pct < 0 ? 'var(--err)' : 'var(--ok)'}
              strokeWidth={1.6}
              opacity={0.85}
            />
          );
        })}

        {/* Panneau bas : volatilité conditionnelle annualisée */}
        <line x1={padL} y1={botY0 + botH} x2={W - padR} y2={botY0 + botH} stroke="var(--line)" strokeWidth={1} />
        <line x1={padL} y1={botY0} x2={padL} y2={botY0 + botH} stroke="var(--line)" strokeWidth={1} />
        {[0, Math.round(vMax / 2), vMax].map((v) => (
          <text key={v} x={padL - 5} y={yV(v) + 3} fontSize="8.5" textAnchor="end" fill="var(--ink-soft)">
            {v}%
          </text>
        ))}
        <line
          x1={padL}
          y1={yV(annUncond)}
          x2={W - padR}
          y2={yV(annUncond)}
          stroke="var(--ink-soft)"
          strokeWidth={1.2}
          strokeDasharray="4 3"
        />
        <text x={W - padR - 2} y={yV(annUncond) - 3} fontSize="8" textAnchor="end" fill="var(--ink-soft)">
          σ̄ = {annUncond.toFixed(1)}%
        </text>
        <path d={volPath} fill="none" stroke="var(--accent)" strokeWidth={2} />
        <text x={padL + 4} y={botY0 + 9} fontSize="8.5" fill="var(--accent)">
          Volatilité conditionnelle σ_t √252 (pic {maxVol.toFixed(1)}%)
        </text>

        {/* Ticks temps */}
        {[0, 50, 100, 149].map((t) => (
          <text key={t} x={xS(t)} y={H - 8} fontSize="8.5" textAnchor="middle" fill="var(--ink-soft)">
            t={t}
          </text>
        ))}
      </svg>

      <div className="viz-ctrl">
        <label>
          Réaction aux chocs α = {alpha.toFixed(2)}
          <input
            type="range"
            min="0.02"
            max="0.18"
            step="0.01"
            value={alpha}
            onChange={(e) => setAlpha(Number(e.target.value))}
          />
        </label>
        <label>
          Persistance β = {beta.toFixed(2)}
          <input
            type="range"
            min="0.50"
            max="0.80"
            step="0.01"
            value={beta}
            onChange={(e) => setBeta(Number(e.target.value))}
          />
        </label>
      </div>

      <p className="meta">
        Persistance α + β = <strong>{persistence.toFixed(2)}</strong> (&lt; 1, stationnaire) · Demi-vie d&apos;un choc ≈{' '}
        <strong>{halfLife.toFixed(1)} j</strong> · Volatilité de long terme fixée à {annUncond.toFixed(1)} % (ω ={' '}
        {(omega * 1e6).toFixed(1)} × 10⁻⁶). Plus α + β approche 1, plus la grappe de volatilité après le choc à t = 55 met de temps à se dissiper.
      </p>
    </div>
  );
}
