import { useMemo, useState } from 'react';

/** Générateur pseudo-aléatoire déterministe (mulberry32), uniforme sur [0, 1[. */
function mulberry32(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const N_MAX = 10000;
const SIGMA = 4 * Math.sqrt((Math.PI / 4) * (1 - Math.PI / 4)); // écart-type de Y = 4 × indicatrice
const fr = (x: number, d: number) => x.toFixed(d).replace('.', ',');

export function MonteCarloConvergence() {
  const [graine, setGraine] = useState(1);
  const [expo, setExpo] = useState(3);
  const n = Math.round(Math.pow(10, expo));

  const { points, cumul } = useMemo(() => {
    const alea = mulberry32(graine);
    const pts: { u: number; v: number; dedans: boolean }[] = [];
    const c: number[] = [];
    let somme = 0;
    for (let i = 0; i < N_MAX; i++) {
      const u = alea();
      const v = alea();
      const dedans = u * u + v * v <= 1;
      if (dedans) somme++;
      if (i < 1500) pts.push({ u, v, dedans });
      c.push(somme);
    }
    return { points: pts, cumul: c };
  }, [graine]);

  const est = (4 * cumul[n - 1]) / n;
  const p = cumul[n - 1] / n;
  const marge = n > 1 ? (1.96 * 4 * Math.sqrt((p * (1 - p)) / (n - 1))) : 0;
  const contient = Math.abs(est - Math.PI) <= marge;

  const W = 400;
  const H = 210;
  const cote = 140;
  const x0 = 10;
  const y0 = 30;
  // Graphique de droite : moyenne courante, abscisse logarithmique de 10 à 10 000.
  const gx = 190;
  const gw = W - gx - 12;
  const yMin = 2;
  const yMax = 4.28;
  const X = (k: number) => gx + ((Math.log10(k) - 1) / 3) * gw;
  const Y = (y: number) => y0 + ((yMax - Math.min(yMax, Math.max(yMin, y))) / (yMax - yMin)) * cote;

  const rangs = useMemo(() => {
    const r: number[] = [];
    for (let i = 0; i <= 240; i++) {
      const k = Math.round(Math.pow(10, 1 + (3 * i) / 240));
      if (r[r.length - 1] !== k) r.push(k);
    }
    return r;
  }, []);
  const visibles = [...rangs.filter((k) => k < n), n];
  const ligne = (f: (k: number) => number, ks: number[]) =>
    ks.map((k, i) => `${i ? 'L' : 'M'}${X(k).toFixed(1)},${Y(f(k)).toFixed(1)}`).join(' ');

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Points au hasard dans un carré et moyenne courante de l'estimation de pi">
        <text x={x0} y={18} fontSize="9" fill="var(--muted)">
          {n > 1500 ? '1 500 premiers points' : `${n} points`}
        </text>
        <rect x={x0} y={y0} width={cote} height={cote} fill="none" stroke="var(--border)" />
        {points.slice(0, n).map((q, i) => (
          <circle key={i} cx={x0 + q.u * cote} cy={y0 + (1 - q.v) * cote} r={1.2} fill={q.dedans ? 'var(--accent)' : 'var(--error)'} opacity={0.65} />
        ))}
        <path d={`M${x0},${y0} A${cote},${cote} 0 0 1 ${x0 + cote},${y0 + cote}`} fill="none" stroke="var(--fg)" strokeWidth={1.4} />

        <text x={gx} y={18} fontSize="9" fill="var(--muted)">
          Moyenne courante et bande à 95 %
        </text>
        {[2, 3, 4].map((y) => (
          <g key={y}>
            <line x1={gx} x2={gx + gw} y1={Y(y)} y2={Y(y)} stroke="var(--border)" strokeWidth={0.7} />
            <text x={gx - 5} y={Y(y) + 3} fontSize="8.5" textAnchor="end" fill="var(--muted)">
              {y}
            </text>
          </g>
        ))}
        {[10, 100, 1000, 10000].map((k) => (
          <text key={k} x={X(k)} y={y0 + cote + 13} fontSize="8.5" textAnchor={k === 10000 ? 'end' : 'middle'} fill="var(--muted)">
            {k.toLocaleString('fr-FR')}
          </text>
        ))}
        <text x={gx + gw / 2} y={y0 + cote + 27} fontSize="8.5" textAnchor="middle" fill="var(--muted)">
          nombre de points n (échelle logarithmique)
        </text>
        <path d={ligne((k) => Math.PI + (1.96 * SIGMA) / Math.sqrt(k), rangs)} fill="none" stroke="var(--error)" strokeWidth={1.2} strokeDasharray="4 3" />
        <path d={ligne((k) => Math.PI - (1.96 * SIGMA) / Math.sqrt(k), rangs)} fill="none" stroke="var(--error)" strokeWidth={1.2} strokeDasharray="4 3" />
        <line x1={gx} x2={gx + gw} y1={Y(Math.PI)} y2={Y(Math.PI)} stroke="var(--fg)" strokeWidth={1} />
        <text x={gx + gw} y={Y(Math.PI) - 4} fontSize="9" textAnchor="end" fill="var(--fg)">
          π
        </text>
        <path d={ligne((k) => (4 * cumul[k - 1]) / k, visibles)} fill="none" stroke="var(--accent)" strokeWidth={1.8} />
        <circle cx={X(n)} cy={Y(est)} r={3} fill="var(--accent)" />
      </svg>
      <div className="viz-ctrl">
        <label>
          Nombre de points n = {n.toLocaleString('fr-FR')}
          <input type="range" min="1" max="4" step="0.05" value={expo} onChange={(e) => setExpo(Number(e.target.value))} />
        </label>
        <button type="button" className="btn" onClick={() => setGraine((g) => g + 1)}>
          Nouvelle graine ({graine})
        </button>
      </div>
      <p className="meta">
        Estimation : <strong>{fr(est, 4)}</strong> · marge à 95 % : <strong>± {fr(marge, 4)}</strong>. L&apos;intervalle{' '}
        {contient ? 'contient' : 'ne contient pas'} π{contient ? '.' : ' : cela arrive environ une fois sur vingt quand n est grand.'}
      </p>
    </div>
  );
}
