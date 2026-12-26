import { useState } from 'react';

const ORDRES = [
  { n: 1, titre: 'AAA', q: 100 },
  { n: 2, titre: 'BBB', q: -40 },
  { n: 3, titre: 'AAA', q: 50 },
  { n: 4, titre: 'CDS', q: 20 },
];
type Cours = { titre: string; c: number };

/** Deux tables reliées par la clé « titre », et le résultat de la jointure. */
export function JointureTables() {
  const [gauche, setGauche] = useState(false);
  const [doublon, setDoublon] = useState(false);

  const cours: Cours[] = [{ titre: 'AAA', c: 53 }, ...(doublon ? [{ titre: 'AAA', c: 52 }] : []), { titre: 'BBB', c: 78 }, { titre: 'CCC', c: 20 }];
  const lignes = ORDRES.flatMap((o) => {
    const ps = cours.map((c, j) => ({ ...c, j })).filter((c) => c.titre === o.titre);
    if (ps.length) return ps.map((p) => ({ ...o, c: p.c as number | null }));
    return gauche ? [{ ...o, c: null as number | null }] : [];
  });

  const W = 400;
  const h = 19;
  const y0 = 34;
  const H = y0 + 8 * h + 14;
  const yL = (i: number) => y0 + i * h;
  const signe = (x: number) => String(x).replace('-', '−');

  return (
    <div className="viz-box">
      <div className="btn-row" style={{ marginTop: 0, marginBottom: 10 }}>
        <button type="button" className={!gauche ? 'btn primary' : 'btn'} aria-pressed={!gauche} onClick={() => setGauche(false)}>
          INNER JOIN
        </button>
        <button type="button" className={gauche ? 'btn primary' : 'btn'} aria-pressed={gauche} onClick={() => setGauche(true)}>
          LEFT JOIN
        </button>
        <button type="button" className={doublon ? 'btn primary' : 'btn'} aria-pressed={doublon} onClick={() => setDoublon((d) => !d)}>
          Doublon dans les cours
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Table des ordres, table des cours et résultat de la jointure">
        <text x={4} y={12} fontSize="10" fontWeight="600" fill="var(--fg)">
          ordres (gauche)
        </text>
        <text x={144} y={12} fontSize="10" fontWeight="600" fill="var(--fg)">
          cours (droite)
        </text>
        <text x={258} y={12} fontSize="10" fontWeight="600" fill="var(--accent)">
          résultat
        </text>
        {ORDRES.map((o, i) => {
          const seul = !cours.some((c) => c.titre === o.titre);
          return (
            <g key={o.n}>
              <rect x={4} y={yL(i) - 13} width={100} height={h - 3} rx={3} fill="var(--card)" stroke={seul ? 'var(--error)' : 'var(--border)'} />
              <text x={10} y={yL(i) - 1} fontSize="9.5" fill="var(--fg)">
                {o.n} · {o.titre} · {signe(o.q)}
              </text>
              {cours.map((c, j) =>
                c.titre === o.titre ? <line key={j} x1={104} y1={yL(i) - 5} x2={144} y2={yL(j) - 5} stroke="var(--gold)" strokeWidth={1.6} /> : null,
              )}
            </g>
          );
        })}
        {cours.map((c, j) => {
          const seul = !ORDRES.some((o) => o.titre === c.titre);
          return (
            <g key={j}>
              <rect x={144} y={yL(j) - 13} width={74} height={h - 3} rx={3} fill="var(--card)" stroke={seul ? 'var(--muted)' : 'var(--border)'} strokeDasharray={seul ? '3 2' : undefined} />
              <text x={150} y={yL(j) - 1} fontSize="9.5" fill={seul ? 'var(--muted)' : 'var(--fg)'}>
                {c.titre} · {c.c}
              </text>
            </g>
          );
        })}
        {lignes.map((l, k) => (
          <g key={k}>
            <rect x={258} y={yL(k) - 13} width={138} height={h - 3} rx={3} fill="var(--card)" stroke={l.c === null ? 'var(--error)' : 'var(--accent)'} />
            <text x={264} y={yL(k) - 1} fontSize="9.5" fill={l.c === null ? 'var(--error)' : 'var(--fg)'}>
              {l.n} · {l.titre} · {signe(l.q)} · {l.c === null ? 'NULL' : l.c}
            </text>
          </g>
        ))}
      </svg>
      <p className="meta">
        <strong>{lignes.length} lignes</strong> dans le résultat, pour 4 ordres.{' '}
        {gauche ? 'L’ordre 4 (CDS) est gardé, avec un cours NULL.' : 'L’ordre 4 (CDS) a disparu : son titre n’a pas de cours.'}{' '}
        {doublon && 'Chaque ordre AAA apparaît deux fois : une somme des quantités serait fausse.'}
      </p>
    </div>
  );
}
