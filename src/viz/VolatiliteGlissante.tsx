import { useMemo, useState } from 'react';

const N = 504; // deux ans
const RUPTURE = 252;
const VRAIE = [12, 24]; // volatilité annualisée en %
const AN = Math.sqrt(252);

/** Générateur déterministe (mulberry32) et loi normale par Box-Muller. */
function normales(n: number, graine: number): number[] {
  let a = graine >>> 0;
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return Array.from({ length: n }, () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()));
}

const fr = (x: number, d = 1) => x.toFixed(d).replace('.', ',');

/** Écart-type glissant (diviseur n − 1), annualisé, sur des rendements dont la volatilité double. */
export function VolatiliteGlissante() {
  const [fenetre, setFenetre] = useState(40);
  const [graine, setGraine] = useState(7);

  const r = useMemo(() => normales(N, graine).map((z, t) => (z * VRAIE[t < RUPTURE ? 0 : 1]) / AN), [graine]);
  const vol = useMemo(() => {
    const v: { t: number; s: number }[] = [];
    for (let t = fenetre - 1; t < N; t++) {
      const w = r.slice(t - fenetre + 1, t + 1);
      const m = w.reduce((s, x) => s + x, 0) / fenetre;
      v.push({ t, s: Math.sqrt(w.reduce((s, x) => s + (x - m) ** 2, 0) / (fenetre - 1)) * AN });
    }
    return v;
  }, [r, fenetre]);

  const W = 400;
  const H = 220;
  const L = 34;
  const D = W - 12;
  const T = 12;
  const B = H - 32;
  const VMAX = Math.max(45, ...vol.map((p) => p.s * 1.05));
  const X = (t: number) => L + (t / (N - 1)) * (D - L);
  const Y = (s: number) => B - (Math.min(s, VMAX) / VMAX) * (B - T);
  const chemin = vol.map((p, i) => `${i ? 'L' : 'M'}${X(p.t).toFixed(1)},${Y(p.s).toFixed(1)}`).join(' ');
  // Retard : première date après la rupture où l'estimation atteint 90 % de la nouvelle volatilité.
  const atteint = vol.find((p) => p.t >= RUPTURE && p.s >= 0.9 * VRAIE[1]);

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Volatilité glissante estimée et vraie volatilité">
        {[0, 10, 20, 30, 40].map((v) => (
          <g key={v}>
            <line x1={L} x2={D} y1={Y(v)} y2={Y(v)} stroke="var(--border)" />
            <text x={L - 5} y={Y(v) + 3} fontSize="9" textAnchor="end" fill="var(--muted)">
              {v} %
            </text>
          </g>
        ))}
        {[0, 126, 252, 378, 503].map((t) => (
          <text key={t} x={X(t)} y={B + 12} fontSize="9" textAnchor={t === 503 ? 'end' : 'middle'} fill="var(--muted)">
            {t + 1}
          </text>
        ))}
        <text x={(L + D) / 2} y={H - 5} fontSize="9" textAnchor="middle" fill="var(--muted)">
          Jour de bourse
        </text>
        <path
          d={`M${X(0)},${Y(VRAIE[0])}L${X(RUPTURE)},${Y(VRAIE[0])}L${X(RUPTURE)},${Y(VRAIE[1])}L${X(N - 1)},${Y(VRAIE[1])}`}
          fill="none"
          stroke="var(--error)"
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
        <path d={chemin} fill="none" stroke="var(--accent)" strokeWidth={1.8} />
        <text x={L + 6} y={T + 6} fontSize="9.5" fill="var(--accent)">
          Estimation glissante
        </text>
        <text x={L + 110} y={T + 6} fontSize="9.5" fill="var(--error)">
          Vraie volatilité : 12 %, puis 24 %
        </text>
      </svg>
      <div className="viz-ctrl">
        <label>
          Fenêtre : {fenetre} jours
          <input type="range" min="10" max="250" step="5" value={fenetre} onChange={(e) => setFenetre(Number(e.target.value))} />
        </label>
      </div>
      <div className="btn-row">
        <button type="button" className="btn" onClick={() => setGraine((g) => g + 1)}>
          Nouvelle simulation
        </button>
      </div>
      <p className="meta">
        Dernière estimation : <strong>{fr(vol[vol.length - 1].s)} %</strong>.{' '}
        {atteint ? (
          <>
            Après le changement, elle atteint pour la première fois 90 % de la nouvelle volatilité au jour <strong>{atteint.t - RUPTURE + 1}</strong>.
          </>
        ) : (
          'Elle n’a pas encore rattrapé 90 % de la nouvelle volatilité.'
        )}
      </p>
    </div>
  );
}
