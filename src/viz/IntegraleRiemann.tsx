import { useState } from 'react';

type Mode = 'infini' | 'zero';

const fr = (x: number, d = 3) => x.toFixed(d).replace('.', ',').replace('-', '−');
const nb = (x: number) => (x >= 1000 ? String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, ' ') : fr(x, x < 0.1 ? 4 : x < 10 ? 2 : 0));

/** Aires partielles sous 1/t^α : en +∞ (de 1 à A) ou en 0 (de ε à 1). */
export function IntegraleRiemann() {
  const [mode, setMode] = useState<Mode>('infini');
  const [alpha, setAlpha] = useState(1.5);
  const [e, setE] = useState(1); // la borne vaut 10^e (ou 10^−e)

  const inf = mode === 'infini';
  const borne = 10 ** (inf ? e : -e);
  const partielle = (b: number) => {
    if (Math.abs(alpha - 1) < 1e-9) return Math.abs(Math.log(b));
    return inf ? (b ** (1 - alpha) - 1) / (1 - alpha) : (1 - b ** (1 - alpha)) / (1 - alpha);
  };
  const converge = inf ? alpha > 1 : alpha < 1;
  const limite = Math.abs(1 / (alpha - 1));

  const W = 400;
  const H = 230;
  const L = 34;
  const D = W - 22;
  const T = 14;
  const B = H - 34;
  const EMAX = 4;
  // Aire partielle en fonction de l'exposant de la borne (échelle logarithmique).
  const pts = Array.from({ length: 101 }, (_, i) => {
    const x = (i / 100) * EMAX;
    return { x, y: partielle(10 ** (inf ? x : -x)) };
  });
  const ymax = Math.min(12, Math.max(converge ? limite * 1.15 : 0, pts[100].y * 1.05, 1.2));
  const X = (x: number) => L + (x / EMAX) * (D - L);
  const Y = (y: number) => B - (Math.min(y, ymax) / ymax) * (B - T);
  const visibles = pts.filter((p) => p.y <= ymax);
  const courbe = visibles.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  const S = partielle(borne);

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        <button type="button" className={inf ? 'btn primary' : 'btn'} aria-pressed={inf} onClick={() => setMode('infini')}>
          De 1 à A, quand A → +∞
        </button>
        <button type="button" className={!inf ? 'btn primary' : 'btn'} aria-pressed={!inf} onClick={() => setMode('zero')}>
          De ε à 1, quand ε → 0
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Aire partielle sous la courbe en fonction de la borne">
        {[0, 0.5, 1].map((r) => (
          <g key={r}>
            <line x1={L} x2={D} y1={Y(r * ymax)} y2={Y(r * ymax)} stroke="var(--border)" />
            <text x={L - 5} y={Y(r * ymax) + 3} fontSize="9" textAnchor="end" fill="var(--muted)">
              {fr(r * ymax, 1)}
            </text>
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((x) => (
          <text key={x} x={X(x)} y={B + 13} fontSize="9" textAnchor="middle" fill="var(--muted)">
            {x === 0 ? '1' : inf ? nb(10 ** x) : fr(10 ** -x, x)}
          </text>
        ))}
        <text x={(L + D) / 2} y={H - 5} fontSize="9" textAnchor="middle" fill="var(--muted)">
          {inf ? 'Aire partielle selon la borne A (échelle logarithmique)' : 'Aire partielle selon la borne ε (échelle logarithmique)'}
        </text>
        {converge && limite <= ymax && (
          <>
            <line x1={L} x2={D} y1={Y(limite)} y2={Y(limite)} stroke="var(--success)" strokeWidth={1.4} strokeDasharray="5 4" />
            <text x={L + 6} y={Y(limite) - 4} fontSize="9.5" fill="var(--success)">
              Valeur limite {fr(limite)}
            </text>
          </>
        )}
        <path d={courbe} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
        {S <= ymax && <circle cx={X(e)} cy={Y(S)} r={4} fill="var(--accent)" />}
      </svg>
      <div className="viz-ctrl">
        <label>
          Exposant α = {fr(alpha, 2)}
          <input type="range" min="0.25" max="3" step="0.05" value={alpha} onChange={(ev) => setAlpha(Number(ev.target.value))} />
        </label>
        <label>
          Borne {inf ? 'A' : 'ε'} = {inf ? nb(borne) : fr(borne, 4)}
          <input type="range" min="0" max={EMAX} step="0.1" value={e} onChange={(ev) => setE(Number(ev.target.value))} />
        </label>
      </div>
      <p className="meta">
        Aire partielle : <strong>{S > 1e6 ? 'plus d’un million' : fr(S)}</strong>.{' '}
        {converge ? (
          <>
            L’intégrale <strong>converge</strong> vers {fr(limite)}.
          </>
        ) : (
          <>
            L’intégrale <strong>diverge</strong> : l’aire dépasse toute valeur{Math.abs(alpha - 1) < 1e-9 ? ', mais très lentement' : ''}.
          </>
        )}
      </p>
    </div>
  );
}
