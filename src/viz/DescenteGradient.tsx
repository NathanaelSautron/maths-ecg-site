import { useId, useState } from 'react';

const NB = 25;
const DEPART: [number, number] = [9, 3];
const fr = (x: number, d = 2) => x.toFixed(d).replace('.', ',').replace('-', '−');

/** Descente de gradient à pas fixe sur f(x, y) = (x² + L y²)/2, de minimum (0, 0). */
export function DescenteGradient() {
  const clip = useId();
  const [L, setL] = useState(9);
  // pas exprimé en fraction du seuil 2/L : le seuil est toujours à 100 %
  const [part, setPart] = useState(45);
  const seuil = 2 / L;
  const rho = (part / 100) * seuil;
  const fx = 1 - rho;
  const fy = 1 - rho * L;

  const pts: [number, number][] = [DEPART];
  for (let k = 0; k < NB; k += 1) pts.push([pts[k][0] * fx, pts[k][1] * fy]);

  const W = 400;
  const H = 230;
  const u = 19;
  const X = (x: number) => W / 2 + x * u;
  const Y = (y: number) => H / 2 - y * u;
  const niveaux = [0.5, 3, 8, 16, 28, 45, 70, 110];
  const dehors = (p: [number, number]) => Math.abs(p[0]) > W / 2 / u || Math.abs(p[1]) > H / 2 / u;
  const vus = pts.slice(0, pts.findIndex(dehors) === -1 ? pts.length : pts.findIndex(dehors) + 1);
  const d = vus.map((p, i) => `${i ? 'L' : 'M'}${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('');
  const q = Math.max(Math.abs(fx), Math.abs(fy));
  const fin = pts[NB];
  const dist = Math.hypot(fin[0], fin[1]);

  return (
    <div className="viz-box">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Lignes de niveau de la fonction et trajectoire de la descente de gradient">
        <defs>
          <clipPath id={clip}>
            <rect x={0} y={0} width={W} height={H} />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clip})`}>
          {niveaux.map((c) => (
            <ellipse key={c} cx={X(0)} cy={Y(0)} rx={Math.sqrt(2 * c) * u} ry={Math.sqrt((2 * c) / L) * u} fill="none" stroke="var(--border)" strokeWidth={1.2} />
          ))}
          <path d={d} fill="none" stroke={part < 100 ? 'var(--accent)' : 'var(--error)'} strokeWidth={1.8} />
          {vus.map((p, i) => (
            <circle key={i} cx={X(p[0])} cy={Y(p[1])} r={i ? 2.6 : 4.5} fill={part < 100 ? 'var(--accent)' : 'var(--error)'} />
          ))}
          <circle cx={X(0)} cy={Y(0)} r={4} fill="var(--gold)" />
        </g>
        <text x={X(DEPART[0]) - 4} y={Y(DEPART[1]) - 9} textAnchor="middle" fontSize="11" fill="var(--fg)">
          départ
        </text>
      </svg>
      <div className="viz-ctrl">
        <label>
          Pas ρ = {fr(rho, 3)}, soit {part} % du seuil 2/L = {fr(seuil, 3)}
          <input type="range" min="5" max="110" step="1" value={part} onChange={(e) => setPart(Number(e.target.value))} />
        </label>
        <label>
          Courbure L = {L}
          <input type="range" min="2" max="20" step="1" value={L} onChange={(e) => setL(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        À chaque étape, x est multiplié par <strong>{fr(fx)}</strong> et y par <strong>{fr(fy)}</strong>.{' '}
        {part < 100 ? (
          <>
            La suite converge : l’erreur est multipliée par {fr(q)} au plus. Après {NB} étapes, la distance au minimum est {dist < 0.001 ? 'inférieure à 0,001' : fr(dist, 3)}.
          </>
        ) : part === 100 ? (
          <>Au seuil exact, y change de signe sans diminuer : la suite ne converge pas.</>
        ) : (
          <>Le pas dépasse le seuil : la suite diverge.</>
        )}{' '}
        Meilleur pas fixe : 2/(1 + L) = {fr(2 / (1 + L), 3)}.
      </p>
    </div>
  );
}
