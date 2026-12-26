import { useMemo, useState } from 'react';

const K = 100;
const R = 0.02;
const S_MIN = 50;
const S_MAX = 150;

const phi = (x: number) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);

/** Fonction de répartition de N(0, 1) (Abramowitz et Stegun 7.1.26, erreur < 1,5e-7). */
function Phi(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return x < 0 ? 0.5 * (1 - erf) : 0.5 * (1 + erf);
}

type Grandeur = 'prix' | 'delta' | 'gamma' | 'vega' | 'theta';
const NOMS: Record<Grandeur, string> = { prix: 'Prix', delta: 'Delta', gamma: 'Gamma', vega: 'Vega', theta: 'Theta' };
const LEGENDE: Record<Grandeur, string> = {
  prix: 'Prix (EUR) ; en pointillé, le gain à l’échéance',
  delta: 'Delta : variation du prix pour +1 EUR sur l’action',
  gamma: 'Gamma : variation du Delta pour +1 EUR sur l’action',
  vega: 'Vega : variation du prix pour +1 point de volatilité (EUR)',
  theta: 'Theta : variation du prix par jour calendaire (EUR)',
};

function calcule(S: number, sigma: number, T: number, call: boolean): Record<Grandeur, number> {
  const s = sigma * Math.sqrt(T);
  const d1 = (Math.log(S / K) + (R + (sigma * sigma) / 2) * T) / s;
  const d2 = d1 - s;
  const F = K * Math.exp(-R * T);
  const decroissance = (-S * phi(d1) * sigma) / (2 * Math.sqrt(T));
  return {
    prix: call ? S * Phi(d1) - F * Phi(d2) : F * Phi(-d2) - S * Phi(-d1),
    delta: call ? Phi(d1) : Phi(d1) - 1,
    gamma: phi(d1) / (S * s),
    vega: (S * phi(d1) * Math.sqrt(T)) / 100,
    theta: (call ? decroissance - R * F * Phi(d2) : decroissance + R * F * Phi(-d2)) / 365,
  };
}

function pasJoli(etendue: number): number {
  const brut = etendue / 4;
  const p = Math.pow(10, Math.floor(Math.log10(brut)));
  const m = brut / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

export function BlackScholesGrecques() {
  const [call, setCall] = useState(true);
  const [g, setG] = useState<Grandeur>('delta');
  const [vol, setVol] = useState(20);
  const [mois, setMois] = useState(12);
  const [spot, setSpot] = useState(100);

  const { pts, yMin, yMax, ticks, dec } = useMemo(() => {
    const p: { S: number; y: number }[] = [];
    for (let i = 0; i <= 200; i++) {
      const S = S_MIN + (i * (S_MAX - S_MIN)) / 200;
      p.push({ S, y: calcule(S, vol / 100, mois / 12, call)[g] });
    }
    const lo = Math.min(0, ...p.map((q) => q.y));
    const hi = Math.max(0, ...p.map((q) => q.y));
    const pas = pasJoli(hi - lo);
    const a = Math.floor(lo / pas + 1e-9);
    const b = Math.ceil(hi / pas - 1e-9);
    const tk = Array.from({ length: b - a + 1 }, (_, i) => (a + i) * pas);
    return { pts: p, yMin: a * pas, yMax: b * pas, ticks: tk, dec: Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)) };
  }, [g, vol, mois, call]);

  const val = calcule(spot, vol / 100, mois / 12, call);
  const W = 400;
  const H = 230;
  const L = 44;
  const D = W - 14;
  const Hn = 26;
  const B = H - 32;
  const X = (S: number) => L + ((S - S_MIN) / (S_MAX - S_MIN)) * (D - L);
  const Y = (y: number) => B - ((y - yMin) / (yMax - yMin)) * (B - Hn);
  const fr = (x: number, d: number) => x.toFixed(d).replace('.', ',').replace(/^-(0,?0*)$/, '$1');
  const chemin = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.S).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        {[true, false].map((c) => (
          <button key={String(c)} type="button" className={call === c ? 'btn primary' : 'btn'} aria-pressed={call === c} onClick={() => setCall(c)}>
            {c ? 'Call' : 'Put'}
          </button>
        ))}
        <select value={g} onChange={(e) => setG(e.target.value as Grandeur)} className="btn" aria-label="Grandeur à tracer">
          {(Object.keys(NOMS) as Grandeur[]).map((k) => (
            <option key={k} value={k}>
              {NOMS[k]}
            </option>
          ))}
        </select>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${NOMS[g]} en fonction du cours de l'action`}>
        <text x={L} y={13} fontSize="9.5" fill="var(--muted)">
          {LEGENDE[g]}
        </text>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={D} y1={Y(t)} y2={Y(t)} stroke="var(--border)" strokeWidth={Math.abs(t) < 1e-12 ? 1.4 : 0.7} />
            <text x={L - 5} y={Y(t) + 3} fontSize="9" textAnchor="end" fill="var(--muted)">
              {fr(t, dec)}
            </text>
          </g>
        ))}
        {[50, 75, 100, 125, 150].map((s) => (
          <text key={s} x={X(s)} y={B + 13} fontSize="9" textAnchor="middle" fill="var(--muted)">
            {s}
          </text>
        ))}
        <text x={(L + D) / 2} y={H - 5} fontSize="9" textAnchor="middle" fill="var(--muted)">
          Cours de l&apos;action (EUR), prix d&apos;exercice K = 100
        </text>
        <line x1={X(K)} x2={X(K)} y1={Hn} y2={B} stroke="var(--border)" strokeDasharray="3 3" />
        {g === 'prix' && (
          <path
            d={call ? `M${X(50)},${Y(0)} L${X(100)},${Y(0)} L${X(150)},${Y(50)}` : `M${X(50)},${Y(50)} L${X(100)},${Y(0)} L${X(150)},${Y(0)}`}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={1.3}
            strokeDasharray="4 3"
          />
        )}
        <path d={chemin} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
        <circle cx={X(spot)} cy={Y(val[g])} r={4} fill="var(--error)" />
      </svg>
      <div className="viz-ctrl">
        <label>
          Cours S = {spot} EUR
          <input type="range" min={S_MIN} max={S_MAX} step="1" value={spot} onChange={(e) => setSpot(Number(e.target.value))} />
        </label>
        <label>
          Volatilité σ = {vol} %
          <input type="range" min="5" max="60" step="1" value={vol} onChange={(e) => setVol(Number(e.target.value))} />
        </label>
        <label>
          Échéance = {mois} mois
          <input type="range" min="1" max="24" step="1" value={mois} onChange={(e) => setMois(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Au cours choisi : prix <strong>{fr(val.prix, 3)}</strong> · Delta <strong>{fr(val.delta, 3)}</strong> · Gamma <strong>{fr(val.gamma, 4)}</strong> · Vega{' '}
        <strong>{fr(val.vega, 3)}</strong> par point · Theta <strong>{fr(val.theta, 4)}</strong> par jour. Taux continu 2 %, sans dividende.
      </p>
    </div>
  );
}
