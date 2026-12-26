import { useState } from 'react';

type Algo = 'largeur' | 'profondeur' | 'dijkstra';
const S = ['A', 'B', 'C', 'D', 'E', 'F'];
const POS: Record<string, [number, number]> = { A: [40, 105], B: [140, 35], C: [140, 125], D: [255, 35], E: [355, 105], F: [200, 190] };
const ARETES: [string, string, number][] = [
  ['A', 'B', 4], ['A', 'C', 1], ['A', 'F', 6], ['B', 'C', 2], ['B', 'D', 1], ['C', 'D', 5], ['C', 'E', 8], ['D', 'E', 3], ['E', 'F', 2],
];
const voisins = (s: string) =>
  ARETES.flatMap(([a, b, w]) => (a === s ? [{ v: b, w }] : b === s ? [{ v: a, w }] : [])).sort((x, y) => x.v.localeCompare(y.v));

type Pas = { s: string; dist: Record<string, number>; pred: Record<string, string> };

/** Liste des états après chaque sommet traité. */
function derouler(algo: Algo): Pas[] {
  const dist: Record<string, number> = { A: 0 };
  const pred: Record<string, string> = {};
  const pas: Pas[] = [];
  const noter = (s: string) => pas.push({ s, dist: { ...dist }, pred: { ...pred } });
  if (algo === 'profondeur') {
    const visite = (s: string) => {
      noter(s);
      for (const { v } of voisins(s)) if (dist[v] === undefined) { dist[v] = dist[s] + 1; pred[v] = s; visite(v); }
    };
    visite('A');
    return pas;
  }
  const faits: string[] = [];
  const file = ['A'];
  while (faits.length < S.length) {
    const s = algo === 'largeur' ? file[faits.length] : S.filter((x) => !faits.includes(x) && dist[x] !== undefined).reduce((m, x) => (dist[x] < dist[m] ? x : m));
    faits.push(s);
    for (const { v, w } of voisins(s)) {
      if (algo === 'largeur') {
        if (dist[v] === undefined) { dist[v] = dist[s] + 1; pred[v] = s; file.push(v); }
      } else if (dist[v] === undefined || dist[s] + w < dist[v]) { dist[v] = dist[s] + w; pred[v] = s; }
    }
    noter(s);
  }
  return pas;
}

const NOMS: Record<Algo, string> = { largeur: 'Largeur', profondeur: 'Profondeur', dijkstra: 'Dijkstra' };

/** Parcours pas à pas du graphe fil rouge depuis A. */
export function ParcoursGraphe() {
  const [algo, setAlgo] = useState<Algo>('largeur');
  const [k, setK] = useState(1);
  const pas = derouler(algo);
  const etat = pas[k - 1];
  const faits = pas.slice(0, k).map((p) => p.s);
  const fini = k === pas.length;

  const route: string[] = [];
  if (fini) for (let s: string | undefined = 'E'; s; s = etat.pred[s]) route.unshift(s);
  const surRoute = (a: string, b: string) => route.some((s, i) => i > 0 && ((route[i - 1] === a && s === b) || (route[i - 1] === b && s === a)));
  const cout = ARETES.reduce((t, [a, b, w]) => t + (surRoute(a, b) ? w : 0), 0);

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        {(Object.keys(NOMS) as Algo[]).map((a) => (
          <button key={a} type="button" className={a === algo ? 'btn primary' : 'btn'} aria-pressed={a === algo} onClick={() => { setAlgo(a); setK(1); }}>
            {NOMS[a]}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 400 225" role="img" aria-label="Graphe à six sommets avec les coûts des arêtes et les sommets déjà traités">
        {ARETES.map(([a, b, w]) => {
          const [x1, y1] = POS[a];
          const [x2, y2] = POS[b];
          const arbre = etat.pred[a] === b || etat.pred[b] === a;
          const r = surRoute(a, b);
          const mx = x1 + (x2 - x1) * 0.42;
          const my = y1 + (y2 - y1) * 0.42;
          return (
            <g key={a + b}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={r ? 'var(--gold)' : arbre ? 'var(--accent)' : 'var(--border)'} strokeWidth={r ? 5 : arbre ? 2.4 : 1.6} />
              <rect x={mx - 8} y={my - 8} width={16} height={16} rx={4} fill="var(--card)" />
              <text x={mx} y={my + 4} textAnchor="middle" fontSize="11" fill="var(--muted)">
                {w}
              </text>
            </g>
          );
        })}
        {S.map((s) => {
          const [x, y] = POS[s];
          const fait = faits.includes(s);
          const vu = etat.dist[s] !== undefined;
          return (
            <g key={s}>
              <circle cx={x} cy={y} r={15} fill={fait ? 'var(--accent)' : 'var(--card)'} stroke={s === etat.s ? 'var(--gold)' : vu ? 'var(--accent)' : 'var(--muted)'} strokeWidth={s === etat.s ? 3.5 : 1.8} />
              <text x={x} y={y + 4.5} textAnchor="middle" fontSize="13" fontWeight="600" fill={fait ? 'var(--card)' : 'var(--fg)'}>
                {s}
              </text>
              <text x={x} y={y < 50 ? y - 21 : y + 28} textAnchor="middle" fontSize="11" fill="var(--fg)">
                {vu ? etat.dist[s] : '∞'}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="viz-ctrl">
        <label>
          Étape {k} sur {pas.length}
          <input type="range" min="1" max={pas.length} step="1" value={k} onChange={(e) => setK(Number(e.target.value))} />
        </label>
      </div>
      <p className="meta">
        Ordre de traitement : <strong>{faits.join(', ')}</strong>. Sous chaque sommet :{' '}
        {algo === 'dijkstra' ? 'coût provisoire depuis A' : algo === 'largeur' ? 'distance en nombre d’arêtes' : 'profondeur dans l’exploration (ce n’est pas une distance minimale)'}.{' '}
        {fini && (
          <>
            Chemin trouvé vers E : <strong>{route.join(' – ')}</strong>, {route.length - 1} arêtes, coût {cout}.
          </>
        )}
      </p>
    </div>
  );
}
