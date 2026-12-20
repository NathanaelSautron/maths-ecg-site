import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { carte, diagnostic, planifieById } from '../data';
import { Html } from '../components/Html';
import { QuestionView } from '../components/QuestionView';
import { ajouterMinutes, enregistrerDiagnostic, useProgress } from '../store/progress';
import { bilanDiagnosticBlocs, calculerPlanning, type DiagStatut } from '../lib/planning';
import { heures } from '../lib/statut';

const LIB_STATUT: Record<DiagStatut, string> = {
  acquis: 'Acquis',
  partiel: 'À consolider',
  'a-travailler': 'Prioritaire',
};

function formaterChrono(secondes: number): string {
  const m = Math.floor(secondes / 60);
  const s = secondes % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function DiagnosticPage() {
  const p = useProgress();
  const [enCours, setEnCours] = useState(false);
  const [pause, setPause] = useState(false);
  const [secondes, setSecondes] = useState(0);
  const [res, setRes] = useState<Record<string, boolean>>({});
  const [fini, setFini] = useState(false);
  const [cle, setCle] = useState(0);

  useEffect(() => {
    if (!enCours || pause || fini) return;
    const t = window.setInterval(() => setSecondes((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [enCours, pause, fini]);

  const total = diagnostic.questions.length;
  const repondues = Object.keys(res).length;
  const toutRepondu = repondues === total;
  const bilan = bilanDiagnosticBlocs(p, diagnostic);
  const planning = calculerPlanning(p, carte, diagnostic);

  const demarrer = () => {
    setRes({});
    setFini(false);
    setSecondes(0);
    setPause(false);
    setCle((c) => c + 1);
    setEnCours(true);
    window.scrollTo({ top: 0 });
  };

  const terminer = () => {
    const score = Object.values(res).filter(Boolean).length;
    enregistrerDiagnostic({
      date: new Date().toISOString(),
      dureeSecondes: secondes,
      score,
      total,
      reponses: res,
    });
    const mins = Math.max(1, Math.round(secondes / 60));
    ajouterMinutes(mins);
    setFini(true);
    setPause(false);
    window.scrollTo({ top: 0 });
  };

  const priorites = diagnostic.questions
    .filter((q) => p.diagnostic?.reponses[q.id] === false)
    .map((q) => planifieById(q.chapitre))
    .filter((c, idx, arr): c is NonNullable<typeof c> => !!c && arr.findIndex((x) => x?.id === c.id) === idx);

  return (
    <div className="page">
      <div className="eyebrow">
        {total} questions · ~{diagnostic.dureeMinutes} min · calibre le planning sur 10 semaines
      </div>
      <h1>{diagnostic.titre}</h1>

      {!enCours && (
        <>
          <div className="card">
            <Html r={diagnostic.introduction} />
            <div className="btn-row">
              <button type="button" className="btn primary" onClick={demarrer}>
                {p.diagnostic ? 'Refaire le diagnostic' : 'Commencer le diagnostic (~45 min)'}
              </button>
              <Link className="btn" to="/parcours">
                Voir le parcours
              </Link>
            </div>
          </div>

          {p.diagnostic && (
            <section style={{ marginTop: 24 }} aria-label="Dernier diagnostic">
              <h2>Dernier résultat</h2>
              <div className="stats">
                <div className="stat">
                  <div className="label">Score global</div>
                  <div className="value">
                    {p.diagnostic.score} / {p.diagnostic.total}
                  </div>
                </div>
                <div className="stat">
                  <div className="label">Réussite</div>
                  <div className="value">{Math.round((100 * p.diagnostic.score) / p.diagnostic.total)} %</div>
                </div>
                <div className="stat">
                  <div className="label">Temps passé</div>
                  <div className="value">{formaterChrono(p.diagnostic.dureeSecondes)}</div>
                </div>
                <div className="stat">
                  <div className="label">Heures libérées</div>
                  <div className="value">{heures(planning.heuresEconomisees)}</div>
                </div>
              </div>
              <p className="small muted">
                Passé le {new Date(p.diagnostic.date).toLocaleDateString('fr-FR')}. Les chapitres acquis au diagnostic ont un volume horaire allégé
                pour dégager du temps sur les chapitres de niveau A et les exercices.
              </p>

              <div className="grid" style={{ marginTop: 14 }}>
                {bilan.map(({ bloc, bonnes, total: t, statut }) => (
                  <div key={bloc.id} className="card">
                    <div className="chap-card">
                      <div className="top">
                        <span className={`tag diag-${statut}`}>{LIB_STATUT[statut]}</span>
                        <span className="mono small">
                          {bonnes}/{t}
                        </span>
                      </div>
                      <h3>{bloc.titre}</h3>
                      <div className="progress" aria-label={`Score ${bloc.titre}`}>
                        <span style={{ width: `${Math.round((100 * bonnes) / Math.max(1, t))}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {priorites.length > 0 && (
                <div className="card" style={{ marginTop: 18 }}>
                  <h3>Chapitres à travailler en priorité</h3>
                  <p className="small muted">Questions ratées au diagnostic, classées dans l’ordre du programme :</p>
                  <div className="chip-list">
                    {priorites
                      .sort((a, b) => a.numero - b.numero)
                      .map((c) => (
                        <span key={c.id} className={`tag ${c.niveau}`}>
                          ch. {c.numero} · {c.titre}
                        </span>
                      ))}
                  </div>
                  <div className="btn-row">
                    <Link className="btn primary" to="/parcours">
                      Voir mon planning recalculé →
                    </Link>
                    <Link className="btn" to="/">
                      Revenir à la session du jour
                    </Link>
                  </div>
                </div>
              )}
            </section>
          )}
        </>
      )}

      {enCours && (
        <div key={cle}>
          <div className="card diag-bar" role="region" aria-label="Avancement du diagnostic">
            <div>
              <strong>
                {repondues} / {total} réponses enregistrées
              </strong>
              <span className="small muted" style={{ marginLeft: 10 }}>
                Temps : <span className="mono">{formaterChrono(secondes)}</span> / {diagnostic.dureeMinutes}:00
              </span>
            </div>
            <div className="btn-row" style={{ marginTop: 0 }}>
              {!fini && (
                <button type="button" className="btn" onClick={() => setPause(!pause)}>
                  {pause ? 'Reprendre le chrono' : 'Pause'}
                </button>
              )}
              <button type="button" className="btn" onClick={() => setEnCours(false)}>
                {fini ? 'Retour au bilan' : 'Quitter sans enregistrer'}
              </button>
            </div>
          </div>

          {fini && p.diagnostic && (
            <div className="callout ok" role="status" style={{ marginTop: 16 }}>
              <p>
                <strong>
                  Diagnostic enregistré : {p.diagnostic.score}/{p.diagnostic.total} (
                  {Math.round((100 * p.diagnostic.score) / p.diagnostic.total)} %).
                </strong>{' '}
                Ton planning sur 10 semaines a été recalculé ({heures(planning.heuresEconomisees)} libérées). Parcours la correction ci-dessous ou
                consulte le bilan détaillé.
              </p>
              <div className="btn-row">
                <button type="button" className="btn primary" onClick={() => setEnCours(false)}>
                  Voir le bilan par thème
                </button>
                <Link className="btn" to="/parcours">
                  Voir le planning recalculé →
                </Link>
              </div>
            </div>
          )}

          {diagnostic.blocs.map((bloc, bIdx) => {
            const qs = diagnostic.questions.filter((q) => q.bloc === bloc.id);
            return (
              <section key={bloc.id} style={{ marginTop: 26 }}>
                <div className="eyebrow">
                  Bloc {bIdx + 1} sur {diagnostic.blocs.length}
                </div>
                <h2>{bloc.titre}</h2>
                <Html r={bloc.description} inline className="muted" />
                {qs.map((q) => {
                  const num = diagnostic.questions.findIndex((x) => x.id === q.id) + 1;
                  const ch = planifieById(q.chapitre);
                  return (
                    <div key={q.id} style={{ marginTop: 12 }}>
                      {ch && (
                        <div className="small muted" style={{ marginBottom: 4 }}>
                          Ch. {ch.numero} · {ch.titre} <span className={`tag ${ch.niveau}`}>{ch.niveau}</span>
                        </div>
                      )}
                      <QuestionView
                        q={q}
                        numero={num}
                        sansCorrection={!fini}
                        onResult={(ok) => setRes((prev) => ({ ...prev, [q.id]: ok }))}
                      />
                    </div>
                  );
                })}
              </section>
            );
          })}

          {!fini && (
            <div className="card" style={{ marginTop: 24 }}>
              <p className="muted">
                Réponds à toutes les questions pour valider ({repondues}/{total}). La correction complète et ton planning recalculé s’afficheront
                aussitôt.
              </p>
              <div className="btn-row">
                <button type="button" className="btn primary" disabled={!toutRepondu} onClick={terminer}>
                  Terminer le diagnostic et calculer mon planning
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
