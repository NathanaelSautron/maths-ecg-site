import { Link } from 'react-router-dom';
import { carte, chapitreById, diagnostic } from '../data';
import { majHeuresSemaine, useProgress } from '../store/progress';
import { statutChapitre, avancement, LIBELLE_ECT, heures } from '../lib/statut';
import { calculerPlanning, type DiagStatut } from '../lib/planning';

const LIB = { valide: 'validé', 'en-cours': 'en cours', 'a-faire': 'à faire', 'non-redige': 'à rédiger' } as const;
const LIB_DIAG: Record<DiagStatut, string> = { acquis: 'diag. acquis', partiel: 'diag. partiel', 'a-travailler': 'diag. prioritaire' };

export function Parcours() {
  const p = useProgress();
  const planning = calculerPlanning(p, carte, diagnostic);

  return (
    <div className="page">
      <div className="eyebrow">
        {carte.chapitres.length} chapitres · {heures(planning.heuresRestantes)} restantes sur {heures(planning.heuresInitiales)} · ordre des prérequis
      </div>
      <div className="chap-head">
        <div>
          <h1>Parcours & planning</h1>
          <p className="muted">
            Niveau <span className="tag A">A</span> maîtrise concours, <span className="tag B">B</span> solide,{' '}
            <span className="tag C">C</span> essentiel, <span className="tag HP">HP</span> hors programme ECG.
          </p>
        </div>
        <div className="btn-row" style={{ marginTop: 0 }}>
          <label className="small" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            Rythme :
            <select
              aria-label="Budget hebdomadaire"
              value={planning.budgetHebdo}
              onChange={(e) => majHeuresSemaine(Number(e.target.value))}
            >
              {[6, 8, 10, 12, 15, 20].map((h) => (
                <option key={h} value={h}>
                  {h} h / sem.
                </option>
              ))}
            </select>
          </label>
          <Link className="btn" to="/diagnostic">
            {p.diagnostic ? `Diagnostic (${p.diagnostic.score}/${p.diagnostic.total})` : 'Passer le diagnostic'}
          </Link>
        </div>
      </div>

      {planning.recalcule && (
        <div className="callout">
          <p>
            <strong>Planning recalculé</strong> sur {planning.semainesRestantes} semaine{planning.semainesRestantes > 1 ? 's' : ''} restante
            {planning.semainesRestantes > 1 ? 's' : ''} (objectif {heures(planning.budgetHebdo)}/sem. dont 35 min de flashcards FSRS).
            {planning.heuresEconomisees > 0 && ` ${heures(planning.heuresEconomisees)} libérées par tes acquis pour les exercices de niveau A.`}
          </p>
        </div>
      )}

      {planning.semaines.map((sem) => {
        if (!sem.chapitres.length && !sem.projets.length) return null;
        return (
          <section key={sem.numero} style={{ marginTop: 26 }}>
            <div className="chap-head" style={{ alignItems: 'baseline' }}>
              <h2>
                Semaine {sem.numero}{' '}
                <span className="small muted" style={{ fontFamily: 'var(--font-sans)', fontWeight: 500 }}>
                  ({sem.plage})
                </span>
                {sem.numero === planning.semaineActuelle && (
                  <span className="tag A" style={{ marginLeft: 8 }}>
                    en cours
                  </span>
                )}
              </h2>
              <span className="small muted mono">
                ~{heures(sem.heuresTotal)}
                {sem.heuresFsrs > 0 ? ' (FSRS inclus)' : ''}
              </span>
            </div>
            <div className="grid">
              {sem.chapitres.map((c) => {
                const st = statutChapitre(p, c.id);
                const redige = !!chapitreById(c.id);
                return (
                  <Link
                    key={c.id}
                    to={redige ? `/chapitre/${c.id}` : '#'}
                    className={`card chap-card ${redige ? '' : 'locked'}`}
                    aria-disabled={!redige}
                    onClick={(e) => !redige && e.preventDefault()}
                  >
                    <div className="top">
                      <span className={`tag ${c.niveau}`}>
                        {c.niveau} · ch. {c.numero}
                      </span>
                      <span className="small muted">
                        {c.heuresRestantes !== c.heures ? (
                          <>
                            <strong>{heures(c.heuresRestantes)}</strong>{' '}
                            <span style={{ textDecoration: 'line-through', marginLeft: 4 }}>{heures(c.heures)}</span>
                          </>
                        ) : (
                          heures(c.heures)
                        )}{' '}
                        · {LIBELLE_ECT[c.ect]}
                      </span>
                    </div>
                    <h3>{c.titre}</h3>
                    {c.diagStatut && (
                      <div>
                        <span className={`tag diag-${c.diagStatut}`}>{LIB_DIAG[c.diagStatut]}</span>
                      </div>
                    )}
                    {redige && (
                      <div className="progress">
                        <span style={{ width: `${Math.round(avancement(p, c.id) * 100)}%` }} />
                      </div>
                    )}
                    <div className="foot">
                      <span>{c.finance}</span>
                      <span>{LIB[st]}</span>
                    </div>
                  </Link>
                );
              })}
              {sem.projets.map((pr) => (
                <Link key={pr.id} to="/ingenierie" className="card proj-card">
                  <div className="top">
                    <span className="tag">Projet P{pr.numero}</span>
                    <span className="small muted">{heures(pr.heures)}</span>
                  </div>
                  <h3>{pr.titre}</h3>
                  <div className="foot">
                    <span>Ingénierie financière</span>
                    <span>Voir les prérequis →</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
