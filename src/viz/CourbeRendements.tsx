import { useState } from 'react';

/**
 * Visualisation interactive : asymétrie des rendements composés (+r puis -r donne 1 - r^2 < 1)
 * et écart entre moyenne arithmétique et taux composé sur une alternance hausse/baisse.
 */
export function CourbeRendements() {
  const [vol, setVol] = useState(20); // amplitude en %
  const [cycles, setCycles] = useState(4); // nombre de paires (+r, -r)

  const r = vol / 100;
  const pts: number[] = [100];
  for (let i = 0; i < cycles; i++) {
    pts.push(pts[pts.length - 1] * (1 + r));
    pts.push(pts[pts.length - 1] * (1 - r));
  }
  const finalVal = pts[pts.length - 1];
  const cumulPct = ((finalVal / 100 - 1) * 100).toFixed(2);
  const geomPct = ((Math.pow(finalVal / 100, 1 / (2 * cycles)) - 1) * 100).toFixed(2);

  const W = 560;
  const H = 200;
  const padL = 42;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const maxY = Math.max(115, ...pts) * 1.05;
  const minY = Math.min(85, ...pts) * 0.95;

  const xOf = (i: number) => padL + (i / (pts.length - 1)) * (W - padL - padR);
  const yOf = (v: number) => padT + ((maxY - v) / (maxY - minY)) * (H - padT - padB);

  const poly = pts.map((v, i) => `${xOf(i).toFixed(1)},${yOf(v).toFixed(1)}`).join(' ');
  const y100 = yOf(100);

  return (
    <div className="viz">
      <div className="viz-controls">
        <label>
          Amplitude alternée ±r : {vol} %
          <input type="range" min={5} max={50} step={5} value={vol} onChange={(e) => setVol(Number(e.target.value))} />
        </label>
        <label>
          Nombre de cycles (+r, −r) : {cycles}
          <input type="range" min={1} max={8} step={1} value={cycles} onChange={(e) => setCycles(Number(e.target.value))} />
        </label>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Évolution d'un capital de 100 € sous rendements alternés">
        <line x1={padL} y1={padT} x2={padL} y2={H - padB} className="axis" />
        <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} className="axis" />
        <line x1={padL} y1={y100} x2={W - padR} y2={y100} className="mean" />
        <text x={padL - 6} y={y100 + 4} textAnchor="end" className="tick">100</text>
        <text x={padL - 6} y={padT + 4} textAnchor="end" className="tick">{Math.round(maxY)}</text>
        <text x={padL - 6} y={H - padB} textAnchor="end" className="tick">{Math.round(minY)}</text>
        <polyline fill="none" stroke="var(--accent)" strokeWidth="2.5" points={poly} />
        {pts.map((v, i) => (
          <circle key={i} cx={xOf(i)} cy={yOf(v)} r={3.2} fill={i === pts.length - 1 ? 'var(--error)' : 'var(--accent)'}>
            <title>Étape {i} : {v.toFixed(2)} €</title>
          </circle>
        ))}
        <text x={W - padR} y={H - 6} textAnchor="end" className="tick">
          Final : {finalVal.toFixed(2)} € ({cumulPct} %)
        </text>
      </svg>
      <div className="legend">
        <span>Moyenne arithmétique des rendements : <strong>0,00 %</strong></span>
        <span>Rendement géométrique par période : <strong>{geomPct} %</strong></span>
        <span>Capital final : <strong>{finalVal.toFixed(2)} €</strong> (formule exacte : 100 × (1 − r²)<sup>{cycles}</sup>)</span>
      </div>
    </div>
  );
}
