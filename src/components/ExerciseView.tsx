import { useState } from 'react';
import type { Exercice } from '../content/schema';
import { Html } from './Html';
import { ajouterCarnet, majChapitre, resoudreCarnet, useProgress, ERREUR_TYPES, ERREUR_LIBELLES, type ErreurType } from '../store/progress';

const PALIERS = { 1: 'Application directe', 2: 'Classique', 3: 'Type concours', 4: 'Défi' } as const;

export function ExerciseView({ chapitre, x }: { chapitre: string; x: Exercice }) {
  const p = useProgress();
  const deja = p.chapitres[chapitre]?.exercices[x.id];
  const [indices, setIndices] = useState(0);
  const [correction, setCorrection] = useState(false);
  const [coches, setCoches] = useState<number[]>([]);
  const [erreurs, setErreurs] = useState<ErreurType[]>([]);
  const [enregistre, setEnregistre] = useState(false);
  const max = x.bareme.reduce((a, b) => a + b.points, 0);
  const points = coches.reduce((a, i) => a + x.bareme[i].points, 0);

  const enregistrer = () => {
    const date = new Date();
    majChapitre(chapitre, (c) => ({
      ...c,
      exercices: { ...c.exercices, [x.id]: { points, max, coches, indices, erreurs, date: date.toISOString() } },
    }));
    if (points < max && erreurs.length) {
      const retour = new Date(date.getTime() + 3 * 86400000).toISOString();
      ajouterCarnet({ chapitre, exercice: x.id, types: erreurs, date: date.toISOString(), retour });
    } else if (points === max) resoudreCarnet(chapitre, x.id);
    setEnregistre(true);
  };

  return (
    <article className="card" id={`ex-${x.id}`}>
      <div className="chap-head">
        <div>
          <div className="eyebrow">
            Palier {x.palier} · {PALIERS[x.palier]} · {x.minutes} min{x.origine ? ` · ${x.origine}` : ''}
          </div>
          <h3>{x.titre}</h3>
        </div>
        {deja && (
          <span className="tag" title="Dernier essai">
            dernier essai {deja.points}/{deja.max}
          </span>
        )}
      </div>
      <Html r={x.enonce} />
      <div className="hints">
        {x.indices.slice(0, indices).map((h, i) => (
          <details key={i} open>
            <summary>Indice {i + 1}</summary>
            <Html r={h} />
          </details>
        ))}
      </div>
      <div className="btn-row">
        {indices < 3 && !correction && (
          <button type="button" className="btn" onClick={() => setIndices(indices + 1)}>
            Indice {indices + 1} sur 3
          </button>
        )}
        {!correction && (
          <button type="button" className="btn primary" onClick={() => setCorrection(true)}>
            J’ai rédigé ma copie : voir la correction
          </button>
        )}
      </div>
      {correction && (
        <>
          <div className="label-block">Correction</div>
          <div className="callout">
            <Html r={x.correction} />
          </div>
          <div className="label-block">Barème : coche les points obtenus sur ta copie</div>
          <table className="bareme">
            <tbody>
              {x.bareme.map((b, i) => (
                <tr key={i}>
                  <td style={{ width: 28 }}>
                    <input
                      type="checkbox"
                      aria-label={`Critère ${i + 1}`}
                      checked={coches.includes(i)}
                      onChange={(e) => setCoches(e.target.checked ? [...coches, i] : coches.filter((c) => c !== i))}
                    />
                  </td>
                  <td>
                    <Html r={b.critere} inline />
                  </td>
                  <td>{b.points} pt</td>
                </tr>
              ))}
              <tr>
                <td />
                <td>
                  <strong>Total</strong>
                </td>
                <td>
                  <strong>
                    {points} / {max}
                  </strong>
                </td>
              </tr>
            </tbody>
          </table>
          {points < max && (
            <>
              <div className="label-block">Type d’erreur (pour le carnet d’erreurs)</div>
              <div className="err-types">
                {ERREUR_TYPES.map((t) => (
                  <label key={t}>
                    <input
                      type="checkbox"
                      checked={erreurs.includes(t)}
                      onChange={(e) => setErreurs(e.target.checked ? [...erreurs, t] : erreurs.filter((v) => v !== t))}
                    />
                    {ERREUR_LIBELLES[t]}
                  </label>
                ))}
              </div>
            </>
          )}
          <div className="btn-row">
            <button type="button" className="btn primary" onClick={enregistrer} disabled={enregistre || (points < max && erreurs.length === 0)}>
              {enregistre ? 'Enregistré' : 'Enregistrer ma note'}
            </button>
            {points < max && erreurs.length === 0 && <span className="small muted">Indique au moins un type d’erreur.</span>}
            {enregistre && points < max && <span className="small muted">L’exercice reviendra dans ta session dans 3 jours.</span>}
          </div>
        </>
      )}
    </article>
  );
}
