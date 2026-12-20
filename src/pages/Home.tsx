import { Link } from 'react-router-dom';
import { carte, chapitres, modules, planifieById } from '../data';
import { exportEnRetard, useProgress } from '../store/progress';
import { avancement, chapitreValide } from '../lib/statut';
import { construireAccueil } from '../lib/session';

export function Home() {
  const p = useProgress();
  const maintenant = new Date();
  const accueil = construireAccueil(p, chapitres, maintenant);
  const valides = chapitres.filter((c) => chapitreValide(p, c.meta.id)).length;
  const totalCartes = chapitres.reduce((a, c) => a + c.flashcards.length, 0);
  const carnetOuverts = p.carnet.filter((e) => !e.resolu).length;

  return (
    <div className="page">
      <div className="eyebrow">Maths approfondies · finance de marché &amp; gestion d’actifs</div>
      <h1>Accueil</h1>
      <p className="muted">
        Accès libre à tout le programme ({carte.chapitres.length} chapitres sur {modules.length} modules, aucun verrou). Choisis par où reprendre, révise ce qui est dû ou explore directement les chapitres.
      </p>

      {exportEnRetard(p, maintenant) && (
        <div className="callout warn">
          <p>
            Ta dernière sauvegarde date de plus de 7 jours. <Link to="/sauvegarde">Exporter maintenant</Link>.
          </p>
        </div>
      )}

      {accueil.diagnosticAFaire && (
        <div className="callout">
          <p>
            <strong>Diagnostic initial conseillé (optionnel)</strong> — 25 questions pour repérer rapidement les notions ECT à réactiver et les chapitres prioritaires.
          </p>
          <div className="btn-row">
            <Link className="btn primary" to="/diagnostic">
              Passer le diagnostic
            </Link>
          </div>
        </div>
      )}

      <div className="stats">
        <div className="stat">
          <div className="label">Chapitres validés</div>
          <div className="value">
            {valides} / {chapitres.length}
          </div>
          <div className="small muted">{carte.chapitres.length} au programme</div>
        </div>
        <div className="stat">
          <div className="label">Flashcards dues</div>
          <div className="value">{accueil.flashcardsDues.length}</div>
          <div className="small muted">sur {totalCartes} cartes</div>
        </div>
        <div className="stat">
          <div className="label">Carnet d’erreurs</div>
          <div className="value">{accueil.carnetDus.length}</div>
          <div className="small muted">à refaire ({carnetOuverts} ouvert{carnetOuverts > 1 ? 's' : ''})</div>
        </div>
        <div className="stat">
          <div className="label">Fiches de synthèse</div>
          <div className="value">{chapitres.length}</div>
          <div className="small muted">
            <Link to="/formulaire">Voir le formulaire</Link>
          </div>
        </div>
      </div>

      {/* Les 3 entrées principales : Reprendre, Révisions dues, Explorer le programme */}
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', marginTop: 18 }}>
        {/* 1. Reprendre */}
        <section className="card session-step" aria-labelledby="card-reprendre">
          <div className="top">
            <span className="tag A">Reprendre</span>
            {accueil.reprendre && (
              <span className="small muted mono">{planifieById(accueil.reprendre.chapitre.meta.id)?.code}</span>
            )}
          </div>
          <h2 id="card-reprendre" style={{ fontSize: '1.15rem', marginBottom: 4 }}>
            {accueil.reprendre ? accueil.reprendre.chapitre.meta.titre : 'Tous les chapitres rédigés sont validés'}
          </h2>
          {accueil.reprendre ? (
            <>
              <p className="small muted">
                {accueil.reprendre.action.kind === 'entree' && 'Commencer par le test d’entrée (5 questions) pour situer ton niveau.'}
                {accueil.reprendre.action.kind === 'etape' &&
                  `Cours · étape ${accueil.reprendre.action.etapeIndex + 1}/${accueil.reprendre.action.total} : ${accueil.reprendre.action.etapeTitre}.`}
                {accueil.reprendre.action.kind === 'exercice' &&
                  `Exercice palier ${accueil.reprendre.action.exercice.palier} : ${accueil.reprendre.action.exercice.titre}.`}
                {accueil.reprendre.action.kind === 'code' &&
                  `Code exécutable : ${accueil.reprendre.action.blocTitre}.`}
                {accueil.reprendre.action.kind === 'sortie' &&
                  'Tous les exercices sont faits : passe le test de sortie pour valider le chapitre.'}
              </p>
              <div className="progress" aria-hidden="true">
                <span style={{ width: `${Math.round(avancement(p, accueil.reprendre.chapitre.meta.id) * 100)}%` }} />
              </div>
              <div className="btn-row">
                {accueil.reprendre.action.kind === 'entree' && (
                  <Link className="btn primary" to={`/chapitre/${accueil.reprendre.action.chapitreId}?onglet=entree`}>
                    Test d’entrée →
                  </Link>
                )}
                {accueil.reprendre.action.kind === 'etape' && (
                  <Link className="btn primary" to={`/chapitre/${accueil.reprendre.action.chapitreId}?onglet=cours`}>
                    Continuer le cours →
                  </Link>
                )}
                {accueil.reprendre.action.kind === 'exercice' && (
                  <Link className="btn primary" to={`/chapitre/${accueil.reprendre.action.chapitreId}?onglet=exercices`}>
                    Faire l’exercice →
                  </Link>
                )}
                {accueil.reprendre.action.kind === 'code' && (
                  <Link className="btn primary" to={`/chapitre/${accueil.reprendre.action.chapitreId}?onglet=code`}>
                    Ouvrir le code →
                  </Link>
                )}
                {accueil.reprendre.action.kind === 'sortie' && (
                  <Link className="btn primary" to={`/chapitre/${accueil.reprendre.action.chapitreId}?onglet=sortie`}>
                    Test de sortie →
                  </Link>
                )}
                <Link className="btn" to={`/chapitre/${accueil.reprendre.chapitre.meta.id}?onglet=synthese`}>
                  Synthèse
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="small muted">
                Tous les chapitres actuellement rédigés sont validés. Consulte le programme ou le formulaire pour réviser.
              </p>
              <div className="btn-row">
                <Link className="btn primary" to="/programme">
                  Voir le programme →
                </Link>
              </div>
            </>
          )}
        </section>

        {/* 2. Révisions dues */}
        <section className="card session-step" aria-labelledby="card-revisions">
          <div className="top">
            <span className="tag B">Révisions dues</span>
            <span className="small muted">FSRS &amp; carnet</span>
          </div>
          <h2 id="card-revisions" style={{ fontSize: '1.15rem', marginBottom: 4 }}>
            Flashcards &amp; carnet d’erreurs
          </h2>
          <p className="small muted">
            {accueil.flashcardsDues.length > 0
              ? `${accueil.flashcardsDues.length} flashcard${accueil.flashcardsDues.length > 1 ? 's' : ''} due${accueil.flashcardsDues.length > 1 ? 's' : ''}`
              : 'Aucune flashcard due'}
            {' · '}
            {accueil.carnetDus.length > 0
              ? `${accueil.carnetDus.length} exercice${accueil.carnetDus.length > 1 ? 's' : ''} du carnet à refaire.`
              : 'aucun exercice du carnet dû.'}
          </p>
          <div className="btn-row">
            <Link className={`btn ${accueil.flashcardsDues.length > 0 ? 'primary' : ''}`} to="/flashcards">
              Réviser les flashcards{accueil.flashcardsDues.length > 0 ? ` (${accueil.flashcardsDues.length})` : ''}
            </Link>
            <Link className="btn" to="/carnet">
              Carnet d’erreurs{accueil.carnetDus.length > 0 ? ` (${accueil.carnetDus.length})` : ''}
            </Link>
          </div>
        </section>

        {/* 3. Explorer le programme */}
        <section className="card session-step" aria-labelledby="card-explorer">
          <div className="top">
            <span className="tag HP">Programme complet</span>
            <span className="small muted">{modules.length} modules</span>
          </div>
          <h2 id="card-explorer" style={{ fontSize: '1.15rem', marginBottom: 4 }}>
            Explorer le programme
          </h2>
          <p className="small muted">
            Parcours les {carte.chapitres.length} chapitres (Rappel ECT, Approfondies, Au-delà, Finance, Informatique), filtre par thème ou consulte les fiches de synthèse.
          </p>
          <div className="btn-row">
            <Link className="btn primary" to="/programme">
              Ouvrir le programme →
            </Link>
            <Link className="btn" to="/formulaire">
              Formulaire général
            </Link>
          </div>
        </section>
      </div>

      {/* Accès rapide aux chapitres déjà rédigés */}
      <h2 style={{ marginTop: 32 }}>Chapitres rédigés ({chapitres.length})</h2>
      <div className="grid">
        {chapitres.map((ch) => {
          const info = planifieById(ch.meta.id);
          const pct = Math.round(avancement(p, ch.meta.id) * 100);
          return (
            <Link key={ch.meta.id} to={`/chapitre/${ch.meta.id}`} className="card chap-card">
              <div className="top">
                <span className="tag A">{info?.code ?? ch.meta.numero}</span>
                <span className="small muted">{chapitreValide(p, ch.meta.id) ? 'Validé ✓' : pct > 0 ? `${pct} %` : 'À faire'}</span>
              </div>
              <h3>{ch.meta.titre}</h3>
              <p className="small muted">{info?.finance}</p>
              <div className="progress" aria-hidden="true">
                <span style={{ width: `${pct}%` }} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
