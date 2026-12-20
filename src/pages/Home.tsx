import { Link } from 'react-router-dom';
import { carte, chapitreById, chapitres, diagnostic, planifieById } from '../data';
import { exportEnRetard, useProgress } from '../store/progress';
import { avancement, heures, statutChapitre } from '../lib/statut';
import { calculerPlanning, joursRestants, semaineCourante } from '../lib/planning';
import { construireSessionDuJour } from '../lib/session';

export { semaineCourante };

export function Home() {
  const p = useProgress();
  const maintenant = new Date();
  const planning = calculerPlanning(p, carte, diagnostic, maintenant);
  const session = construireSessionDuJour(p, carte, chapitres, diagnostic, maintenant);
  const sem = planning.semaineActuelle;
  const semPlan = planning.semaines.find((s) => s.numero === sem);
  const aFaire = semPlan?.chapitres ?? [];
  const minutes = Object.values(p.journal).reduce((a, b) => a + b, 0);
  const valides = carte.chapitres.filter((c) => statutChapitre(p, c.id) === 'valide').length;

  return (
    <div className="page">
      <div className="eyebrow">
        Semaine {sem} sur 10 ({semPlan?.plage}) · {joursRestants(maintenant)} jours avant le 28 février
      </div>
      <h1>Session du jour</h1>
      <p className="muted">
        Maths appliquées ECG, du programme ECT au niveau concours, avec la finance comme fil rouge.
      </p>

      {exportEnRetard(p) && (
        <div className="callout warn">
          <p>
            Ta dernière sauvegarde date de plus d’une semaine. <Link to="/sauvegarde">Exporter maintenant</Link>.
          </p>
        </div>
      )}

      {session.diagnosticAFaire && (
        <div className="card" style={{ borderColor: 'var(--accent)' }}>
          <div className="eyebrow">Point de départ recommandé · ~45 min</div>
          <h2>Commence par le diagnostic initial</h2>
          <p className="muted">
            25 questions couvrant tout le programme ECT → ECG pour repérer tes acquis et recalculer automatiquement ton planning sur 10 semaines.
          </p>
          <div className="btn-row">
            <Link className="btn primary" to="/diagnostic">
              Lancer le diagnostic →
            </Link>
            <Link className="btn" to="/parcours">
              Voir la carte des 25 chapitres
            </Link>
          </div>
        </div>
      )}

      <div className="stats">
        <div className="stat">
          <div className="label">Chapitres validés</div>
          <div className="value">
            {valides} / {carte.chapitres.length}
          </div>
        </div>
        <div className="stat">
          <div className="label">Heures travaillées</div>
          <div className="value">{(minutes / 60).toFixed(1)} h</div>
        </div>
        <div className="stat">
          <div className="label">Révisions dues</div>
          <div className="value">{session.flashcardsDues.length + session.carnetDus.length}</div>
        </div>
        <div className="stat">
          <div className="label">Rythme cible</div>
          <div className="value">{heures(planning.budgetHebdo)}/sem.</div>
        </div>
      </div>

      {/* Session en 3 temps */}
      <h2 style={{ marginTop: 24 }}>Ta séance en trois temps</h2>
      <div className="grid">
        {/* 1. Révisions dues */}
        <article className="card session-step">
          <div className="top">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              1 · Révisions dues
            </span>
            <span className="small muted">{session.minutesRevisions} min</span>
          </div>
          <h3>Mémoire & carnet d’erreurs</h3>
          <ul className="small" style={{ paddingLeft: '1.2em', margin: '0 0 10px' }}>
            <li>
              <strong>{session.flashcardsDues.length}</strong> flashcard{session.flashcardsDues.length > 1 ? 's' : ''} FSRS due
              {session.flashcardsDues.length > 1 ? 's' : ''}
            </li>
            <li>
              <strong>{session.carnetDus.length}</strong> exercice{session.carnetDus.length > 1 ? 's' : ''} du carnet à reprendre
            </li>
          </ul>
          <div className="btn-row" style={{ marginTop: 'auto' }}>
            <Link className={`btn ${session.flashcardsDues.length > 0 ? 'primary' : ''}`} to="/flashcards">
              Flashcards ({session.flashcardsDues.length})
            </Link>
            {session.carnetDus.length > 0 && (
              <Link className="btn" to="/carnet">
                Carnet ({session.carnetDus.length})
              </Link>
            )}
          </div>
        </article>

        {/* 2. Nouveau contenu */}
        <article className="card session-step">
          <div className="top">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              2 · Nouveau contenu
            </span>
            <span className="small muted">{session.nouveauContenu ? `${session.nouveauContenu.minutes} min` : '—'}</span>
          </div>
          {session.nouveauContenu?.kind === 'entree' && (
            <>
              <h3>{session.nouveauContenu.chapitreTitre}</h3>
              <p className="small muted">Passe le test d’entrée (5 questions) pour savoir si tu peux aller directement aux exercices.</p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link className="btn primary" to={`/chapitre/${session.nouveauContenu.chapitreId}?onglet=entree`}>
                  Passer le test d’entrée →
                </Link>
              </div>
            </>
          )}
          {session.nouveauContenu?.kind === 'etape' && (
            <>
              <h3>{session.nouveauContenu.chapitreTitre}</h3>
              <p className="small muted">
                Étape {session.nouveauContenu.etapeIndex + 1}/{session.nouveauContenu.total} : {session.nouveauContenu.etapeTitre}
              </p>
              <div className="progress" aria-label="Avancement du chapitre">
                <span style={{ width: `${Math.round(avancement(p, session.nouveauContenu.chapitreId) * 100)}%` }} />
              </div>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link
                  className="btn primary"
                  to={`/chapitre/${session.nouveauContenu.chapitreId}?onglet=cours&etape=${session.nouveauContenu.etapeIndex}`}
                >
                  Continuer le cours →
                </Link>
              </div>
            </>
          )}
          {!session.nouveauContenu && (
            <>
              <h3>{session.chapitreActif ? 'Cours terminé' : 'Tous les chapitres rédigés sont validés'}</h3>
              <p className="small muted">
                {session.chapitreActif
                  ? `Toutes les étapes de « ${session.chapitreActif.meta.titre} » sont faites : passe aux exercices et au test de sortie.`
                  : 'Consolide avec les flashcards, le carnet d’erreurs ou le tableau de bord.'}
              </p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link className="btn" to="/parcours">
                  Voir le parcours
                </Link>
              </div>
            </>
          )}
        </article>

        {/* 3. Pratique */}
        <article className="card session-step">
          <div className="top">
            <span className="eyebrow" style={{ marginBottom: 0 }}>
              3 · Pratique
            </span>
            <span className="small muted">{session.pratique ? `${session.pratique.minutes} min` : '—'}</span>
          </div>
          {session.pratique?.kind === 'exercice' && (
            <>
              <h3>
                Palier {session.pratique.exercice.palier} · {session.pratique.exercice.titre}
              </h3>
              <p className="small muted">Chapitre : {session.pratique.chapitreTitre}. Cherche sur papier puis coche le barème.</p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link
                  className="btn primary"
                  to={`/chapitre/${session.pratique.chapitreId}?onglet=exercices&ex=${session.pratique.exercice.id}`}
                >
                  Faire l’exercice →
                </Link>
              </div>
            </>
          )}
          {session.pratique?.kind === 'code' && (
            <>
              <h3>Python : {session.pratique.blocTitre}</h3>
              <p className="small muted">Chapitre : {session.pratique.chapitreTitre}. Exécute et vérifie le bloc dans le navigateur.</p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link className="btn primary" to={`/chapitre/${session.pratique.chapitreId}?onglet=code`}>
                  Ouvrir l’onglet Python →
                </Link>
              </div>
            </>
          )}
          {session.pratique?.kind === 'sortie' && (
            <>
              <h3>Valider {session.pratique.chapitreTitre}</h3>
              <p className="small muted">Passe le test de sortie (80 % requis) pour valider le chapitre.</p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link className="btn primary" to={`/chapitre/${session.pratique.chapitreId}?onglet=sortie`}>
                  Test de sortie →
                </Link>
              </div>
            </>
          )}
          {!session.pratique && (
            <>
              <h3>Rien en attente</h3>
              <p className="small muted">Consulte le tableau de bord pour suivre ton rythme vers le 28 février.</p>
              <div className="btn-row" style={{ marginTop: 'auto' }}>
                <Link className="btn" to="/tableau">
                  Tableau de bord
                </Link>
              </div>
            </>
          )}
        </article>
      </div>

      {/* Programme de la semaine recalculé */}
      <div className="chap-head" style={{ marginTop: 28, alignItems: 'baseline' }}>
        <h2>
          Programme de la semaine {sem} {planning.recalcule && <span className="tag">recalculé</span>}
        </h2>
        <Link className="small" to="/parcours">
          Planning complet (10 semaines) →
        </Link>
      </div>
      <div className="grid">
        {aFaire.map((c) => {
          const redige = !!chapitreById(c.id);
          return (
            <Link key={c.id} to={redige ? `/chapitre/${c.id}` : '/parcours'} className={`card chap-card ${redige ? '' : 'locked'}`}>
              <div className="top">
                <span className={`tag ${c.niveau}`}>
                  {c.niveau} · ch. {c.numero}
                </span>
                <span className="small muted">{heures(c.heuresRestantes)}</span>
              </div>
              <h3>{c.titre}</h3>
              <div className="foot">
                <span>{c.finance}</span>
                <span>{redige ? 'Ouvrir →' : 'à rédiger'}</span>
              </div>
            </Link>
          );
        })}
        {aFaire.length === 0 && (
          <div className="card">
            <p className="muted">
              Tous les chapitres de la semaine {sem} sont validés. Consulte la suite dans le <Link to="/parcours">parcours</Link> ou les{' '}
              <Link to="/ingenierie">projets d’ingénierie financière</Link>.
            </p>
          </div>
        )}
      </div>

      {session.carnetDus.length > 0 && (
        <section className="card" style={{ marginTop: 22 }}>
          <div className="eyebrow">Retours du carnet d’erreurs</div>
          <h3>Exercices à reprendre aujourd’hui</h3>
          <ul className="small" style={{ paddingLeft: '1.2em', margin: '6px 0 0' }}>
            {session.carnetDus.slice(0, 3).map((e) => {
              const plan = planifieById(e.chapitre);
              const ch = chapitreById(e.chapitre);
              const ex = ch?.exercices.find((x) => x.id === e.exercice);
              return (
                <li key={`${e.chapitre}-${e.exercice}`}>
                  <Link to={`/chapitre/${e.chapitre}?onglet=exercices&ex=${e.exercice}`}>
                    {ex ? ex.titre : e.exercice}
                  </Link>{' '}
                  ({plan ? `ch. ${plan.numero}` : e.chapitre})
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
