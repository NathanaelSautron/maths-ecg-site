import { useState } from 'react';
import type { Question } from '../content/schema';
import { corriger, type Reponse } from '../lib/grading';
import { Html } from './Html';

/**
 * Question corrigée automatiquement. `onResult` est appelé à chaque validation.
 * En mode « examen » (sansCorrection), la correction n'est pas montrée : le parent l'affiche à la fin.
 */
export function QuestionView({
  q,
  numero,
  onResult,
  sansCorrection = false,
}: {
  q: Question;
  numero?: number;
  onResult?: (ok: boolean) => void;
  sansCorrection?: boolean;
}) {
  const [r, setR] = useState<Reponse>({});
  const [valide, setValide] = useState<boolean | null>(null);
  const verrouille = valide !== null;

  const valider = () => {
    const ok = corriger(q, r);
    setValide(ok);
    onResult?.(ok);
  };
  const pret =
    q.type === 'qcm' ? (r.choix?.length ?? 0) > 0 : q.type === 'numerique' ? (r.valeur ?? '').trim() !== '' : r.bool !== undefined;

  return (
    <div className="question" data-question={q.id}>
      <div className="label-block" style={{ marginTop: 0 }}>
        {numero !== undefined ? `Question ${numero}` : 'Question'}
        {q.type === 'qcm' && q.reponses.length > 1 ? ' · plusieurs réponses' : ''}
      </div>
      <Html r={q.enonce} />
      {q.type === 'qcm' && (
        <div className="choices" role="group" aria-label="Choix">
          {q.choix.map((c, i) => {
            const coche = r.choix?.includes(i) ?? false;
            const cls = verrouille && !sansCorrection ? (q.reponses.includes(i) ? 'right' : coche ? 'wrong' : '') : '';
            return (
              <button
                key={i}
                type="button"
                className={`choice ${cls}`}
                aria-pressed={coche}
                disabled={verrouille}
                onClick={() => {
                  const cur = new Set(r.choix ?? []);
                  if (q.reponses.length > 1) {
                    if (cur.has(i)) cur.delete(i);
                    else cur.add(i);
                  } else {
                    cur.clear();
                    cur.add(i);
                  }
                  setR({ choix: [...cur] });
                }}
              >
                <span className="mono small">{String.fromCharCode(65 + i)}</span>
                <Html r={c} inline />
              </button>
            );
          })}
        </div>
      )}
      {q.type === 'numerique' && (
        <div className="btn-row">
          <label className="sr-only" htmlFor={`in-${q.id}`}>
            Ta réponse
          </label>
          <input
            id={`in-${q.id}`}
            className="num-input"
            inputMode="decimal"
            placeholder="ex. 0,25 ou 1/4"
            value={r.valeur ?? ''}
            disabled={verrouille}
            onChange={(e) => setR({ valeur: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && pret && !verrouille && valider()}
          />
          {q.unite && <span className="muted">{q.unite}</span>}
        </div>
      )}
      {q.type === 'vraifaux' && (
        <div className="btn-row" role="group" aria-label="Vrai ou faux">
          {[true, false].map((b) => (
            <button key={String(b)} type="button" className="choice" aria-pressed={r.bool === b} disabled={verrouille} onClick={() => setR({ bool: b })}>
              {b ? 'Vrai' : 'Faux'}
            </button>
          ))}
        </div>
      )}
      {!verrouille && (
        <div className="btn-row">
          <button type="button" className="btn primary" disabled={!pret} onClick={valider}>
            Valider
          </button>
        </div>
      )}
      {verrouille && !sansCorrection && (
        <div className={`callout ${valide ? 'ok' : 'err'}`} role="status">
          <p>
            <strong>{valide ? 'Juste.' : 'Pas tout à fait.'}</strong>
          </p>
          <Html r={q.explication} />
        </div>
      )}
    </div>
  );
}
