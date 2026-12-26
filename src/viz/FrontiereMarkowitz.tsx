import { useMemo, useState } from 'react';

const MU1 = 0.07;
const MU2 = 0.13;
const SIG1 = 0.10;
const SIG2 = 0.20;

export function FrontiereMarkowitz() {
  const [rho, setRho] = useState(0.2);
  const [rfPct, setRfPct] = useState(2.0);

  const rf = rfPct / 100;

  const { upperPts, lowerPts, gmvp, tan, sharpe } = useMemo(() => {
    const v1 = SIG1 * SIG1;
    const v2 = SIG2 * SIG2;
    const cov = rho * SIG1 * SIG2;
    const det = v1 * v2 - cov * cov;

    // Sigma^{-1}
    const i11 = v2 / det;
    const i12 = -cov / det;
    const i22 = v1 / det;

    // GMVP : w_g = Sigma^{-1} 1 / (1^T Sigma^{-1} 1)
    const s1 = i11 + i12;
    const s2 = i12 + i22;
    const A = s1 + s2;
    const wg1 = s1 / A;
    const wg2 = s2 / A;
    const muG = wg1 * MU1 + wg2 * MU2;
    const sigG = Math.sqrt(1 / A);

    // Tangency : w_t proportional to Sigma^{-1} (mu - rf 1)
    const e1 = MU1 - rf;
    const e2 = MU2 - rf;
    const z1 = i11 * e1 + i12 * e2;
    const z2 = i12 * e1 + i22 * e2;
    const wt1 = z1 / (z1 + z2);
    const wt2 = z2 / (z1 + z2);
    const muT = wt1 * MU1 + wt2 * MU2;
    const sigT = Math.sqrt(wt1 * wt1 * v1 + wt2 * wt2 * v2 + 2 * wt1 * wt2 * cov);
    const sh = (muT - rf) / sigT;

    // Courbe paramétrique w2 in [-0.35, 1.35] séparée en branche efficiente (mu >= muG) et inférieure
    const up: { s: number; m: number }[] = [];
    const lo: { s: number; m: number }[] = [];
    for (let i = 0; i <= 80; i++) {
      const w2 = -0.35 + (i / 80) * 1.7;
      const w1 = 1 - w2;
      const m = w1 * MU1 + w2 * MU2;
      const s = Math.sqrt(Math.max(0, w1 * w1 * v1 + w2 * w2 * v2 + 2 * w1 * w2 * cov));
      if (m >= muG) up.push({ s, m });
      else lo.push({ s, m });
    }
    return {
      upperPts: up,
      lowerPts: lo,
      gmvp: { w1: wg1, w2: wg2, mu: muG, sig: sigG },
      tan: { w1: wt1, w2: wt2, mu: muT, sig: sigT },
      sharpe: sh,
    };
  }, [rho, rf]);

  const W = 380;
  const H = 225;
  const padL = 44;
  const padR = 16;
  const padT = 22;
  const padB = 30;

  const sMax = 0.28;
  const mMin = 0.0;
  const mMax = 0.16;

  const xS = (s: number) => padL + (s / sMax) * (W - padL - padR);
  const yS = (m: number) => padT + (1 - (m - mMin) / (mMax - mMin)) * (H - padT - padB);
  const toPath = (arr: { s: number; m: number }[]) =>
    arr.map((p, i) => `${i === 0 ? 'M' : 'L'}${xS(p.s).toFixed(1)},${yS(p.m).toFixed(1)}`).join(' ');

  // CML de s = 0 à sMax
  const cmlEndM = rf + sharpe * sMax;

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Frontière efficiente de Markowitz et droite de marché des capitaux (CML)">
        <defs>
          <clipPath id="mkw-clip">
            <rect x={padL} y={padT} width={W - padL - padR} height={H - padT - padB} />
          </clipPath>
        </defs>

        {/* Axes */}
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="var(--border)" strokeWidth={1} />
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="var(--border)" strokeWidth={1} />

        {/* Ticks Y (rendement) */}
        {[0, 4, 8, 12, 16].map((pct) => (
          <g key={pct}>
            <line x1={padL - 3} y1={yS(pct / 100)} x2={padL} y2={yS(pct / 100)} stroke="var(--border)" strokeWidth={1} />
            <text x={padL - 6} y={yS(pct / 100) + 3} fontSize="8.5" textAnchor="end" fill="var(--muted)">
              {pct}%
            </text>
          </g>
        ))}

        {/* Ticks X (volatilité) */}
        {[0, 7, 14, 21, 28].map((pct) => (
          <text key={pct} x={xS(pct / 100)} y={H - 10} fontSize="8.5" textAnchor="middle" fill="var(--muted)">
            σ={pct}%
          </text>
        ))}

        <g clipPath="url(#mkw-clip)">
          {/* Branche inefficiente */}
          <path d={toPath(lowerPts)} fill="none" stroke="var(--muted)" strokeWidth={1.3} strokeDasharray="3 3" />
          {/* Frontière efficiente */}
          <path d={toPath(upperPts)} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
          {/* CML */}
          <line
            x1={xS(0)}
            y1={yS(rf)}
            x2={xS(sMax)}
            y2={yS(cmlEndM)}
            stroke="var(--success)"
            strokeWidth={1.6}
            strokeDasharray="5 3"
          />
          {/* Actifs 1 et 2 */}
          <circle cx={xS(SIG1)} cy={yS(MU1)} r={3.5} fill="var(--muted)" />
          <text x={xS(SIG1) + 5} y={yS(MU1) + 10} fontSize="8" fill="var(--muted)">
            A₁
          </text>
          <circle cx={xS(SIG2)} cy={yS(MU2)} r={3.5} fill="var(--muted)" />
          <text x={xS(SIG2) + 5} y={yS(MU2) + 3} fontSize="8" fill="var(--muted)">
            A₂
          </text>
          {/* GMVP */}
          <circle cx={xS(gmvp.sig)} cy={yS(gmvp.mu)} r={4.2} fill="var(--accent)" />
          <text x={xS(gmvp.sig) + 6} y={yS(gmvp.mu) + 3} fontSize="8.5" fontWeight="600" fill="var(--accent)">
            GMVP
          </text>
          {/* Tangent */}
          <circle cx={xS(tan.sig)} cy={yS(tan.mu)} r={4.5} fill="var(--success)" />
          <text x={xS(tan.sig) + 6} y={yS(tan.mu) - 5} fontSize="8.5" fontWeight="600" fill="var(--success)">
            Tangent
          </text>
        </g>

        {/* Rf (hors clip pour ne pas couper le disque sur l'axe Y) */}
        <circle cx={xS(0)} cy={yS(rf)} r={3.5} fill="var(--success)" />

        {/* Légende */}
        <text x={padL + 4} y={13} fontSize="8.5" fill="var(--accent)">
          — Frontière efficiente
        </text>
        <text x={padL + 135} y={13} fontSize="8.5" fill="var(--success)">
          --- CML (Sharpe max = {sharpe.toFixed(2)})
        </text>
      </svg>

      <div className="viz-ctrl">
        <label>
          Corrélation ρ = {rho.toFixed(2)}
          <input type="range" min="-0.70" max="0.70" step="0.05" value={rho} onChange={(e) => setRho(Number(e.target.value))} />
        </label>
        <label>
          Taux sans risque r_f = {rfPct.toFixed(1)} %
          <input type="range" min="0.0" max="4.0" step="0.5" value={rfPct} onChange={(e) => setRfPct(Number(e.target.value))} />
        </label>
      </div>

      <p className="meta">
        GMVP : w = ({(gmvp.w1 * 100).toFixed(0)} %, {(gmvp.w2 * 100).toFixed(0)} %), σ = <strong>{(gmvp.sig * 100).toFixed(2)} %</strong>, μ ={' '}
        {(gmvp.mu * 100).toFixed(2)} % · Tangent : w* = ({(tan.w1 * 100).toFixed(0)} %, {(tan.w2 * 100).toFixed(0)} %), Sharpe* ={' '}
        <strong>{sharpe.toFixed(3)}</strong>.
      </p>
    </div>
  );
}
