import { useState } from 'react';

type Methode = 'gauche' | 'droite' | 'milieu';
type Cle = 'loyers' | 'taux' | 'bosse';

const METHODES: { id: Methode; label: string; dec: number }[] = [
  { id: 'gauche', label: 'À gauche', dec: 0 },
  { id: 'milieu', label: 'Au milieu', dec: 0.5 },
  { id: 'droite', label: 'À droite', dec: 1 },
];

/** Fonctions positives sur [0, B], avec leur intégrale exacte. */
const F: Record<Cle, { nom: string; f: (t: number) => number; B: number; max: number; exact: number }> = {
  loyers: { nom: 'Flux actualisé : 12 e^(−0,1 t) sur [0, 10]', f: (t) => 12 * Math.exp(-0.1 * t), B: 10, max: 12, exact: 120 * (1 - Math.exp(-1)) },
  taux: { nom: '√t sur [0, 4]', f: Math.sqrt, B: 4, max: 2, exact: 16 / 3 },
  bosse: { nom: 't e^(−t) sur [0, 5]', f: (t) => t * Math.exp(-t), B: 5, max: Math.exp(-1), exact: 1 - 6 * Math.exp(-5) },
};

const fr = (x: number, d = 4) => x.toFixed(d).replace('.', ',').replace('-', '−');

export function SommesRiemann() {
  const [cle, setCle] = useState<Cle>('loyers');
  const [met, setMet] = useState<Methode>('gauche');
  const [n, setN] = useState(8);
  const { f, B: borne, max, exact } = F[cle];
  const dec = METHODES.find((m) => m.id === met)!.dec;

  const somme = (k: number) => {
    const h = borne / k;
    let s = 0;
    for (let i = 0; i < k; i++) s += f((i + dec) * h);
    return h * s;
  };
  const S = somme(n);
  const erreur = S - exact;

  const W = 400;
  const H = 220;
  const L = 16;
  const D = W - 16;
  const T = 14;
  const Bas = H - 30;
  const X = (t: number) => L + (t / borne) * (D - L);
  const Y = (y: number) => Bas - (y / max) * (Bas - T);
  const h = borne / n;
  const courbe = Array.from({ length: 161 }, (_, i) => {
    const t = (i * borne) / 160;
    return `${i ? 'L' : 'M'}${X(t).toFixed(1)},${Y(f(t)).toFixed(1)}`;
  }).join(' ');

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        <select className="btn" value={cle} onChange={(e) => setCle(e.target.value as Cle)} aria-label="Fonction à intégrer">
          {(Object.keys(F) as Cle[]).map((k) => (
            <option key={k} value={k}>
              {F[k].nom}
            </option>
          ))}
        </select>
        {METHODES.map((m) => (
          <button key={m.id} type="button" className={met === m.id ? 'btn primary' : 'btn'} aria-pressed={met === m.id} onClick={() => setMet(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Rectangles d'une somme de Riemann sous une courbe">
        {Array.from({ length: n }, (_, i) => {
          const y = f((i + dec) * h);
          return (
            <rect
              key={i}
              x={X(i * h)}
              width={X(h) - X(0)}
              y={Y(y)}
              height={Bas - Y(y)}
              fill="var(--gold)"
              fillOpacity={0.3}
              stroke="var(--gold)"
              strokeWidth={n > 40 ? 0.4 : 1}
            />
          );
        })}
        <line x1={L} x2={D} y1={Bas} y2={Bas} stroke="var(--border)" />
        <path d={courbe} fill="none" stroke="var(--accent)" strokeWidth={2.2} />
        {[0, 0.25, 0.5, 0.75, 1].map((r) => (
          <text key={r} x={X(r * borne)} y={Bas + 14} fontSize="9" textAnchor="middle" fill="var(--muted)">
            {String(r * borne).replace('.', ',')}
          </text>
        ))}
      </svg>
      <div className="viz-ctrl">
        <label>
          Nombre de rectangles n = {n}
          <input type="range" min="1" max="100" value={n} onChange={(e) => setN(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Somme <strong>{fr(S)}</strong> · intégrale exacte <strong>{fr(exact)}</strong> · erreur <strong>{fr(erreur)}</strong> (avec {2 * n} rectangles : {fr(somme(2 * n) - exact)}).
      </p>
    </div>
  );
}
