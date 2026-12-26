import { useState } from 'react';

const COL = 50;
const LIG = 20;
const TOTAL = COL * LIG; // 1 000 clients
const fr = (x: number, d = 1) => x.toFixed(d).replace('.', ',');

/** 1 000 clients rangés par catégorie : défaut ou non, alerte ou non. */
export function BayesPopulation() {
  const [base, setBase] = useState(2); // P(D) en %
  const [vrai, setVrai] = useState(90); // P_D(A) en %
  const [faux, setFaux] = useState(8); // P_{non D}(A) en %

  const d = base / 100;
  const a = d * (vrai / 100) + (1 - d) * (faux / 100);
  const post = a > 0 ? (d * (vrai / 100)) / a : NaN;
  const nD = Math.round(TOTAL * d);
  const vp = Math.round((nD * vrai) / 100);
  const fp = Math.round(((TOTAL - nD) * faux) / 100);
  // Ordre d'affichage : vraies alertes, défauts manqués, fausses alertes, bons payeurs sans alerte.
  const categorie = (i: number) => (i < vp ? 0 : i < nD ? 1 : i < nD + fp ? 2 : 3);
  const couleur = ['var(--error)', 'var(--fg)', 'var(--gold)', 'var(--border)'];

  const W = 400;
  const p = 7.6;
  const H = LIG * p + 6;

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Mille clients colorés selon le défaut et l'alerte">
        {Array.from({ length: TOTAL }, (_, i) => {
          const col = Math.floor(i / LIG);
          const lig = i % LIG;
          return <rect key={i} x={10 + col * p} y={3 + lig * p} width={p - 1.6} height={p - 1.6} rx={1} fill={couleur[categorie(i)]} />;
        })}
      </svg>
      <p className="meta" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 16px' }}>
        <span><span style={{ color: 'var(--error)' }}>■</span> défaut avec alerte : <strong>{vp}</strong></span>
        <span><span style={{ color: 'var(--fg)' }}>■</span> défaut sans alerte : <strong>{nD - vp}</strong></span>
        <span><span style={{ color: 'var(--gold)' }}>■</span> fausse alerte : <strong>{fp}</strong></span>
        <span><span style={{ color: 'var(--muted)' }}>□</span> ni défaut ni alerte : <strong>{TOTAL - nD - fp}</strong></span>
      </p>
      <div className="viz-ctrl">
        <label>
          Taux de défaut : {fr(base)} %
          <input type="range" min="0.5" max="40" step="0.5" value={base} onChange={(e) => setBase(Number(e.target.value))} />
        </label>
        <label>
          Défauts détectés : {vrai} %
          <input type="range" min="0" max="100" step="5" value={vrai} onChange={(e) => setVrai(Number(e.target.value))} />
        </label>
        <label>
          Bons payeurs alertés à tort : {faux} %
          <input type="range" min="0" max="50" step="1" value={faux} onChange={(e) => setFaux(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        {Number.isNaN(post) ? (
          'Aucune alerte n’est possible avec ces réglages : la probabilité sachant l’alerte n’est pas définie.'
        ) : (
          <>
            Probabilité de défaut sachant l’alerte : <strong>{fr(post * 100)} %</strong>, contre {fr(base)} % avant l’alerte (calcul exact ; les effectifs affichés sont arrondis).
          </>
        )}
      </p>
    </div>
  );
}
