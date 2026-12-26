import { useMemo, useState } from 'react';

const S0 = 100;
const K = 100;
const R = 0.02;
const VENDUE = 0.2; // volatilité à laquelle le call est vendu et couvert
const M = 400;
const FREQ = [4, 12, 52, 252];

/** Fonction de répartition de N(0, 1) (Abramowitz et Stegun 7.1.26, erreur < 1,5e-7). */
function Phi(x: number): number {
  const z = Math.abs(x) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * z);
  const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-z * z);
  return x < 0 ? 0.5 * (1 - erf) : 0.5 * (1 + erf);
}

/** Générateur uniforme déterministe (mulberry32) puis Box-Muller. */
function gaussien(graine: number): () => number {
  let a = graine >>> 0;
  const u = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u());
}

function simule(N: number, reelle: number, cout: number): number[] {
  const g = gaussien(2026);
  const dt = 1 / N;
  const d10 = (R + VENDUE ** 2 / 2) / VENDUE;
  const prime = S0 * Phi(d10) - K * Math.exp(-R) * Phi(d10 - VENDUE);
  const res: number[] = [];
  for (let m = 0; m < M; m++) {
    let S = S0;
    let cash = prime;
    let nb = 0;
    for (let k = 0; k < N; k++) {
      const s = VENDUE * Math.sqrt(1 - k * dt);
      const delta = Phi((Math.log(S / K) + R * (1 - k * dt)) / s + s / 2);
      cash -= (delta - nb) * S + cout * Math.abs(delta - nb) * S;
      nb = delta;
      cash *= Math.exp(R * dt);
      S *= Math.exp((R - reelle ** 2 / 2) * dt + reelle * Math.sqrt(dt) * g());
    }
    res.push(cash + nb * S * (1 - cout) - Math.max(S - K, 0));
  }
  return res;
}

export function DeltaHedgingPnl() {
  const [iN, setIN] = useState(2);
  const [reelle, setReelle] = useState(20);
  const [cout, setCout] = useState(0);
  const N = FREQ[iN];
  const { classes, moy, et, pire } = useMemo(() => {
    const x = simule(N, reelle / 100, cout / 10000);
    const c = new Array(32).fill(0) as number[]; // classes de 0,5 EUR sur [-8 ; 8]
    for (const v of x) c[Math.min(31, Math.max(0, Math.floor((v + 8) / 0.5)))]++;
    const m = x.reduce((a, b) => a + b, 0) / M;
    return { classes: c, moy: m, et: Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / (M - 1)), pire: Math.min(...x) };
  }, [N, reelle, cout]);

  const W = 400;
  const H = 210;
  const L = 14;
  const B = H - 34;
  const X = (v: number) => L + ((v + 8) / 16) * (W - 2 * L);
  const max = Math.max(...classes);
  const fr = (x: number, d = 2) => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(d).replace('.', ',');
  const mx = X(Math.max(-8, Math.min(8, moy)));

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Histogramme du résultat final du vendeur couvert en Delta">
        {classes.map((c, i) => {
          const v = -8 + i * 0.5;
          const h = (c / max) * (B - 24);
          return <rect key={i} x={X(v) + 0.5} y={B - h} width={(W - 2 * L) / 32 - 1} height={h} fill={v < 0 ? 'var(--error)' : 'var(--accent)'} opacity={0.75} />;
        })}
        <line x1={L} x2={W - L} y1={B} y2={B} stroke="var(--border)" />
        <line x1={X(0)} x2={X(0)} y1={20} y2={B} stroke="var(--muted)" strokeDasharray="3 3" />
        <line x1={mx} x2={mx} y1={20} y2={B} stroke="var(--fg)" strokeWidth={1.8} />
        <text x={mx} y={14} fontSize="9.5" textAnchor={mx < 60 ? 'start' : mx > W - 60 ? 'end' : 'middle'} fontWeight="600" fill="var(--fg)">
          moyenne {fr(moy)}
        </text>
        {[-8, -4, 0, 4, 8].map((v) => (
          <text key={v} x={X(v)} y={B + 13} fontSize="9" textAnchor={v === -8 ? 'start' : v === 8 ? 'end' : 'middle'} fill="var(--muted)">
            {v === -8 ? '≤ −8' : v === 8 ? '≥ 8' : fr(v, 0) || '0'}
          </text>
        ))}
        <text x={W / 2} y={H - 6} fontSize="9" textAnchor="middle" fill="var(--muted)">
          Résultat final du vendeur (EUR par call)
        </text>
      </svg>
      <div className="viz-ctrl">
        <label>
          Couvertures par an : {N}
          <input type="range" min="0" max={FREQ.length - 1} step="1" value={iN} onChange={(e) => setIN(Number(e.target.value))} />
        </label>
        <label>
          Volatilité réalisée = {reelle} %
          <input type="range" min="10" max="35" step="1" value={reelle} onChange={(e) => setReelle(Number(e.target.value))} />
        </label>
        <label>
          Coût = {(cout / 100).toFixed(2).replace('.', ',')} % du montant échangé
          <input type="range" min="0" max="50" step="5" value={cout} onChange={(e) => setCout(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Moyenne <strong>{fr(moy)} EUR</strong> · écart-type <strong>{et.toFixed(2).replace('.', ',')} EUR</strong> · pire des 400 trajectoires <strong>{fr(pire)} EUR</strong>. Call vendu
        8,92 EUR à 20 % de volatilité, S₀ = K = 100, un an, taux 2 %.
      </p>
    </div>
  );
}
