import { useState } from 'react';

type Methode = 'newton' | 'dichotomie';

const CIBLE = 95;
const prix = (y: number) => [1, 2, 3, 4, 5].reduce((s, k) => s + 3 / (1 + y) ** k, 100 / (1 + y) ** 5);
const pente = (y: number) => [1, 2, 3, 4, 5].reduce((s, k) => s - (3 * k) / (1 + y) ** (k + 1), -500 / (1 + y) ** 6);
const SOLUTION = (() => {
  let y = 0.03;
  for (let i = 0; i < 20; i++) y -= (prix(y) - CIBLE) / pente(y);
  return y;
})();

const YMAX = 0.12;
const pct = (y: number, d = 4) => (100 * y).toFixed(d).replace('.', ',');
const EXP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
const sci = (x: number) => {
  if (x < 1e-13) return 'moins de 10⁻¹³';
  const [m, e] = x.toExponential(1).split('e');
  return `${m.replace('.', ',')} × 10${[...e.replace('+', '')].map((c) => EXP[c]).join('')}`;
};

/** Recherche du taux actuariel : intervalle de dichotomie ou tangente de Newton, étape par étape. */
export function NewtonDichotomie() {
  const [met, setMet] = useState<Methode>('newton');
  const [n, setN] = useState(0);
  const [depart, setDepart] = useState(0);

  // Newton
  const suite = [depart];
  for (let i = 0; i <= n; i++) suite.push(suite[i] - (prix(suite[i]) - CIBLE) / pente(suite[i]));
  // Dichotomie sur [0 ; 12 %]
  let a = 0;
  let b = YMAX;
  for (let i = 0; i < n; i++) {
    const m = (a + b) / 2;
    if (prix(m) > CIBLE) a = m;
    else b = m;
  }
  const estime = met === 'newton' ? suite[n] : (a + b) / 2;

  const W = 400;
  const H = 230;
  const L = 34;
  const D = W - 14;
  const T = 12;
  const B = H - 32;
  const PMIN = 66;
  const PMAX = 118;
  const X = (y: number) => L + (y / YMAX) * (D - L);
  const Y = (p: number) => B - ((p - PMIN) / (PMAX - PMIN)) * (B - T);
  const courbe = Array.from({ length: 61 }, (_, i) => {
    const y = (i / 60) * YMAX;
    return `${i ? 'L' : 'M'}${X(y).toFixed(1)},${Y(prix(y)).toFixed(1)}`;
  }).join(' ');
  const x = suite[n];
  const suivant = suite[n + 1];

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        <button type="button" className={met === 'newton' ? 'btn primary' : 'btn'} aria-pressed={met === 'newton'} onClick={() => setMet('newton')}>
          Newton
        </button>
        <button type="button" className={met === 'dichotomie' ? 'btn primary' : 'btn'} aria-pressed={met === 'dichotomie'} onClick={() => setMet('dichotomie')}>
          Dichotomie
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Prix de l'obligation en fonction du taux et recherche du taux actuariel">
        {[70, 80, 90, 100, 110].map((p) => (
          <g key={p}>
            <line x1={L} x2={D} y1={Y(p)} y2={Y(p)} stroke="var(--border)" />
            <text x={L - 5} y={Y(p) + 3} fontSize="9" textAnchor="end" fill="var(--muted)">
              {p}
            </text>
          </g>
        ))}
        {[0, 2, 4, 6, 8, 10, 12].map((t) => (
          <text key={t} x={X(t / 100)} y={B + 12} fontSize="9" textAnchor="middle" fill="var(--muted)">
            {t} %
          </text>
        ))}
        {met === 'dichotomie' && <rect x={X(a)} width={Math.max(1, X(b) - X(a))} y={T} height={B - T} fill="var(--gold)" fillOpacity={0.28} />}
        <line x1={L} x2={D} y1={Y(CIBLE)} y2={Y(CIBLE)} stroke="var(--error)" strokeWidth={1.4} strokeDasharray="5 4" />
        <text x={D} y={Y(CIBLE) - 4} fontSize="9.5" textAnchor="end" fill="var(--error)">
          Prix observé : 95
        </text>
        <path d={courbe} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
        {met === 'newton' && (
          <>
            <line x1={X(x)} y1={Y(prix(x))} x2={X(suivant)} y2={Y(CIBLE)} stroke="var(--fg)" strokeWidth={1.6} />
            <circle cx={X(x)} cy={Y(prix(x))} r={4} fill="var(--fg)" />
            <circle cx={X(suivant)} cy={Y(CIBLE)} r={4} fill="var(--card)" stroke="var(--fg)" strokeWidth={1.8} />
          </>
        )}
        <text x={(L + D) / 2} y={H - 5} fontSize="9" textAnchor="middle" fill="var(--muted)">
          Taux y : la courbe donne le prix P(y) en EUR
        </text>
      </svg>
      <div className="viz-ctrl">
        <label>
          Étapes effectuées : {n}
          <input type="range" min="0" max="20" value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
        {met === 'newton' && (
          <label>
            Départ y₀ = {pct(depart, 1)} %
            <input type="range" min="0" max="0.1" step="0.005" value={depart} onChange={(e) => setDepart(Number(e.target.value))} />
          </label>
        )}
      </div>
      <p className="meta">
        {met === 'newton' ? 'Estimation' : 'Milieu de l’intervalle'} : <strong>{pct(estime)} %</strong> · erreur sur y, en décimal : <strong>{sci(Math.abs(estime - SOLUTION))}</strong> · solution {pct(SOLUTION)} %.
      </p>
    </div>
  );
}
