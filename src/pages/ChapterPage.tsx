import { use, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { chargerChapitre } from '../charge';
import { TAG_LABELS, chapitreById, moduleById, planifieById } from '../data';
import type { Chapitre, Question, Tag } from '../content/schema';
import { Html } from '../components/Html';
import { QuestionView } from '../components/QuestionView';
import { ExerciseView } from '../components/ExerciseView';
import { CodeRunner } from '../components/CodeRunner';
import { Flashcards } from '../components/Flashcards';
import { Viz } from '../viz/registry';
import { ajouterMinutes, majChapitre, useProgress } from '../store/progress';
import { SEUIL_SORTIE } from '../lib/grading';
import { chapitreValide } from '../lib/statut';

const ONGLETS = [
  ['objectif', 'Objectif'],
  ['entree', 'Test d’entrée'],
  ['finance', 'Pourquoi en finance'],
  ['cours', 'Cours'],
  ['viz', 'Visualiser'],
  ['methodes', 'Méthodes'],
  ['exercices', 'Exercices'],
  ['code', 'Python'],
  ['pont', 'Finance et ML'],
  ['flashcards', 'Flashcards'],
  ['sortie', 'Test de sortie'],
  ['synthese', 'Fiche de synthèse'],
] as const;
type Onglet = (typeof ONGLETS)[number][0];

const SOURCES = { 'manuel-1': 'Manuel 1re année', 'manuel-2': 'Manuel 2e année', complements: 'Compléments' } as const;
const STATUT_SYNTHESE = { demontre: 'Démontré', admis: 'Admis', simplifie: 'Simplifié' } as const;
const TAG_CLASS: Record<Tag, string> = {
  'rappel-ect': 'tag-ect',
  appliquees: 'tag-app',
  approfondies: 'tag-appro',
  'au-dela': 'tag-audela',
  finance: 'tag-fin',
};

/** Compte le temps passé sur la page (onglet visible seulement), enregistré par tranches d'une minute. */
function useMinuteur() {
  const secondes = useRef(0);
  useEffect(() => {
    const t = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      secondes.current += 15;
      if (secondes.current >= 60) {
        secondes.current -= 60;
        ajouterMinutes(1);
      }
    }, 15000);
    return () => window.clearInterval(t);
  }, []);
}

export function ChapterPage() {
  const { id = '' } = useParams();
  const ch = chapitreById(id) ? use(chargerChapitre(id)) : undefined;
  const plan = planifieById(id);
  const mod = plan ? moduleById(plan.module) : undefined;
  const [params, setParams] = useSearchParams();
  const onglet = (ONGLETS.find(([k]) => k === params.get('onglet'))?.[0] ?? 'objectif') as Onglet;
  const exCible = params.get('ex');
  const p = useProgress();
  useMinuteur();

  useEffect(() => {
    if (onglet === 'exercices' && exCible) {
      const el = document.getElementById(`ex-${exCible}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [onglet, exCible]);

  if (!ch) {
    if (!plan) {
      return (
        <div className="page narrow">
          <h1>Chapitre introuvable</h1>
          <p className="muted">Aucun chapitre « {id} ».</p>
          <Link to="/programme" className="btn">
            Retour au programme
          </Link>
        </div>
      );
    }
    return (
      <div className="page narrow">
        <div className="eyebrow">
          Chapitre {plan.code} {mod ? `· Module ${mod.numero} — ${mod.titre}` : ''}
        </div>
        <div className="chap-head">
          <h1 style={{ marginBottom: 8 }}>{plan.titre}</h1>
          <span className="tag C">À venir</span>
        </div>
        <div className="chip-list" style={{ marginBottom: 16 }}>
          {plan.tags.map((t) => (
            <span key={t} className={`tag ${TAG_CLASS[t]}`}>
              {TAG_LABELS[t]}
            </span>
          ))}
        </div>
        <div className="card">
          <p className="muted">Ce chapitre est planifié dans le programme mais n’est pas encore rédigé. Voici son sommaire détaillé :</p>
          <div className="label-block">Sommaire détaillé</div>
          <ul>
            {plan.sommaire.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
          <div className="label-block">Lien finance</div>
          <p>{plan.finance}</p>
          <div className="label-block">Prérequis conseillés</div>
          <p>
            {plan.prerequis.length === 0
              ? 'Aucun.'
              : plan.prerequis.map((pr, i) => {
                  const target = planifieById(pr);
                  return (
                    <span key={pr}>
                      {i > 0 && ' · '}
                      <Link to={`/chapitre/${pr}`}>{target ? `${target.code} ${target.titre}` : pr}</Link>
                    </span>
                  );
                })}
          </p>
          <div className="btn-row">
            <Link to="/programme" className="btn primary">
              Retour au programme
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const etat = p.chapitres[id];
  const aller = (o: Onglet, extra: Record<string, string> = {}) => {
    setParams({ onglet: o, ...extra });
    window.scrollTo({ top: 0 });
  };
  const fait: Partial<Record<Onglet, boolean>> = {
    entree: !!etat?.entree,
    cours: ch.etapes.every((e) => etat?.etapes[e.id] !== undefined),
    exercices: ch.exercices.every((x) => etat?.exercices[x.id]),
    code: ch.code.length > 0 && ch.code.every((c) => etat?.code[c.id]),
    sortie: chapitreValide(p, id),
  };
  const ongletsVisibles = ONGLETS.filter(([k]) => k !== 'code' || ch.code.length > 0);

  return (
    <div className="page">
      <div className="chap-head">
        <div>
          <div className="eyebrow">
            Chapitre {plan?.code ?? ch.meta.numero} {mod ? `· Module ${mod.numero} — ${mod.titre}` : ''}
          </div>
          <h1 style={{ marginBottom: 8 }}>{ch.meta.titre}</h1>
          {plan && (
            <div className="chip-list">
              {plan.tags.map((t) => (
                <span key={t} className={`tag ${TAG_CLASS[t]}`}>
                  {TAG_LABELS[t]}
                </span>
              ))}
            </div>
          )}
        </div>
        <Link className="btn" to="/programme">
          ← Programme
        </Link>
      </div>

      <div className="tabs" role="tablist" aria-label="Parties du chapitre">
        {ongletsVisibles.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            type="button"
            aria-selected={onglet === k}
            className={fait[k] ? 'done' : ''}
            onClick={() => aller(k)}
          >
            {label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {onglet === 'objectif' && <Objectif ch={ch} aller={aller} />}
        {onglet === 'entree' && <TestEntree ch={ch} aller={aller} />}
        {onglet === 'finance' && (
          <div className="card">
            <h2>{ch.meta.finance.titre}</h2>
            <Html r={ch.meta.finance.probleme} />
            <details>
              <summary>Voir la résolution</summary>
              <Html r={ch.meta.finance.resolution} />
            </details>
            <p className="small muted">Tu sauras résoudre ce problème seul à la fin du cours.</p>
          </div>
        )}
        {onglet === 'cours' && <Cours ch={ch} etapeInit={Number(params.get('etape') ?? 0)} aller={aller} />}
        {onglet === 'viz' &&
          ch.meta.visualisations.map((v) => (
            <section key={v.id} className="card">
              <h2>{v.titre}</h2>
              <Html r={v.description} inline className="muted" />
              <Viz id={v.id} />
            </section>
          ))}
        {onglet === 'methodes' &&
          ch.methodes.map((m) => (
            <section key={m.id} className="card" id={m.id}>
              <div className="label-block" style={{ marginTop: 0 }}>Si</div>
              <Html r={m.si} inline />
              <div className="label-block">Alors</div>
              <Html r={m.alors} />
              {m.exemple && (
                <>
                  <div className="label-block">Exemple</div>
                  <Html r={m.exemple} />
                </>
              )}
            </section>
          ))}
        {onglet === 'exercices' && (
          <div>
            <p className="muted">
              Quatre paliers : application directe, classique, type concours, défi. Cherche sur papier, puis prends les indices un par un, compare à la
              correction et coche le barème honnêtement.
            </p>
            {[...ch.exercices].sort((a, b) => a.palier - b.palier).map((x) => (
              <ExerciseView key={x.id} chapitre={id} x={x} />
            ))}
          </div>
        )}
        {onglet === 'code' && ch.code.map((b) => <CodeRunner key={b.id} chapitre={id} bloc={b} />)}
        {onglet === 'pont' && (
          <div>
            <h2>{ch.pont.titre}</h2>
            {ch.pont.sections.map((s) => (
              <section key={s.titre} className="card">
                <h3>
                  {s.titre}
                  {s.horsProgramme && <span className="hp-label">Hors programme ECG</span>}
                </h3>
                <Html r={s.contenu} />
              </section>
            ))}
          </div>
        )}
        {onglet === 'flashcards' && <Flashcards cartes={ch.flashcards} />}
        {onglet === 'sortie' && <TestSortie ch={ch} aller={aller} />}
        {onglet === 'synthese' && (
          <div className="card">
            <div className="chap-head" style={{ alignItems: 'center', marginBottom: 10 }}>
              <h2 style={{ marginBottom: 0 }}>Fiche de synthèse</h2>
              <Link className="btn" to="/formulaire">
                Formulaire général →
              </Link>
            </div>
            {ch.synthese.resume && (
              <div className="callout">
                <Html r={ch.synthese.resume} />
              </div>
            )}
            {ch.synthese.sections.map((s, i) => (
              <div key={i} className="synthese-section">
                <div className="top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <h3 style={{ margin: 0 }}>{s.titre}</h3>
                  {s.statut && <span className="tag">{STATUT_SYNTHESE[s.statut]}</span>}
                </div>
                <Html r={s.contenu} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

type Aller = (o: Onglet, extra?: Record<string, string>) => void;

function Objectif({ ch, aller }: { ch: Chapitre; aller: Aller }) {
  const m = ch.meta;
  return (
    <div className="card">
      <h2>À la fin du chapitre, tu sauras</h2>
      <ul>
        {m.objectif.savoirFaire.map((s, i) => (
          <li key={i}>
            <Html r={s} inline className="" />
          </li>
        ))}
      </ul>
      <div className="label-block">Prérequis conseillés (sans verrou)</div>
      <p>
        {m.prerequis.length === 0
          ? 'Aucun.'
          : m.prerequis.map((pr, i) => {
              const target = planifieById(pr);
              return (
                <span key={pr}>
                  {i > 0 && ' · '}
                  <Link to={`/chapitre/${pr}`}>{target ? `${target.code} ${target.titre}` : pr}</Link>
                </span>
              );
            })}
      </p>
      <div className="label-block">Programme officiel</div>
      <p>
        {m.programme.annee === 1 ? 'Première' : 'Deuxième'} année, semestre{m.programme.semestres.length > 1 ? 's' : ''} {m.programme.semestres.join(' et ')} :{' '}
        {m.programme.rubriques.join(' ; ')}.
      </p>
      <div className="label-block">Dans le manuel</div>
      {m.manuel.length === 0 ? (
        <p className="muted">
          Le manuel de 1re année n’est pas dans les sources : aucune page à consulter pour ce chapitre. Le cours ci-dessous suit le programme officiel.
        </p>
      ) : (
        <ul>
          {m.manuel.map((r, i) => (
            <li key={i}>
              {SOURCES[r.source]}
              {r.chapitre ? `, ${r.chapitre}` : ''}, p. {r.pages}
              {r.note ? ` (${r.note})` : ''}
            </li>
          ))}
        </ul>
      )}
      <div className="btn-row">
        <button type="button" className="btn primary" onClick={() => aller('entree')}>
          Passer le test d’entrée (5 questions)
        </button>
        <button type="button" className="btn" onClick={() => aller('cours')}>
          Aller directement au cours
        </button>
      </div>
    </div>
  );
}

/** Série de questions corrigées à la fin (mode examen). */
function Examen({
  questions,
  onFin,
  titre,
}: {
  questions: Question[];
  titre: string;
  onFin: (resultats: Record<string, boolean>) => void;
}) {
  const [res, setRes] = useState<Record<string, boolean>>({});
  const [fini, setFini] = useState(false);
  const [cle, setCle] = useState(0);
  const tout = questions.every((q) => q.id in res);
  return (
    <div key={cle}>
      <p className="muted">
        {titre} La correction s’affiche quand tu as répondu à tout ({Object.keys(res).length}/{questions.length}).
      </p>
      {questions.map((q, i) => (
        <QuestionView key={q.id} q={q} numero={i + 1} sansCorrection={!fini} onResult={(ok) => setRes((r) => ({ ...r, [q.id]: ok }))} />
      ))}
      <div className="btn-row">
        {!fini && (
          <button
            type="button"
            className="btn primary"
            disabled={!tout}
            onClick={() => {
              setFini(true);
              onFin(res);
            }}
          >
            Terminer et voir la correction
          </button>
        )}
        {fini && (
          <button
            type="button"
            className="btn"
            onClick={() => {
              setRes({});
              setFini(false);
              setCle(cle + 1);
            }}
          >
            Recommencer
          </button>
        )}
      </div>
    </div>
  );
}

function TestEntree({ ch, aller }: { ch: Chapitre; aller: Aller }) {
  const id = ch.meta.id;
  const p = useProgress();
  const dernier = p.chapitres[id]?.entree;
  const [score, setScore] = useState<number | null>(null);
  return (
    <div>
      {dernier && score === null && (
        <p className="callout">
          Dernier passage : {dernier.score}/{dernier.total} le {new Date(dernier.date).toLocaleDateString('fr-FR')}.
        </p>
      )}
      <Examen
        questions={ch.entree}
        titre="Cinq questions pour savoir où commencer. Si tu réussis tout, tu peux passer directement aux exercices."
        onFin={(res) => {
          const s = Object.values(res).filter(Boolean).length;
          setScore(s);
          majChapitre(id, (c) => ({
            ...c,
            entree: { score: s, total: ch.entree.length, date: new Date().toISOString(), rates: ch.entree.filter((q) => !res[q.id]).map((q) => q.id) },
          }));
        }}
      />
      {score !== null && (
        <div className={`callout ${score === ch.entree.length ? 'ok' : ''}`} role="status">
          {score === ch.entree.length ? (
            <>
              <p>
                <strong>5 sur 5.</strong> Tu connais déjà l’essentiel : passe aux exercices, puis au test de sortie.
              </p>
              <div className="btn-row">
                <button type="button" className="btn primary" onClick={() => aller('exercices')}>
                  Aller aux exercices
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                <strong>
                  {score} sur {ch.entree.length}.
                </strong>{' '}
                Suis le cours pas à pas : chaque étape se termine par une question.
              </p>
              <div className="btn-row">
                <button type="button" className="btn primary" onClick={() => aller('cours')}>
                  Commencer le cours
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function Cours({ ch, etapeInit, aller }: { ch: Chapitre; etapeInit: number; aller: Aller }) {
  const id = ch.meta.id;
  const p = useProgress();
  const etats = p.chapitres[id]?.etapes ?? {};
  const [i, setI] = useState(Math.min(Math.max(0, etapeInit || 0), ch.etapes.length - 1));
  const [repondu, setRepondu] = useState<Record<string, boolean>>({});
  useEffect(() => setI(Math.min(Math.max(0, etapeInit || 0), ch.etapes.length - 1)), [etapeInit, ch.etapes.length]);
  const e = ch.etapes[i];
  const debloque = e.id in repondu || etats[e.id] !== undefined;
  const vizTitre = useMemo(() => ch.meta.visualisations.find((v) => v.id === e.viz)?.titre, [ch, e.viz]);

  const choisir = (k: number) => {
    setI(k);
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <nav className="stepper" aria-label="Étapes du cours">
        {ch.etapes.map((x, k) => (
          <button
            key={x.id}
            type="button"
            className={etats[x.id] === true ? 'ok' : ''}
            aria-current={k === i ? 'step' : undefined}
            title={x.titre}
            aria-label={`Étape ${k + 1} : ${x.titre}${etats[x.id] === true ? ' (réussie)' : etats[x.id] === false ? ' (à revoir)' : ''}`}
            onClick={() => choisir(k)}
          >
            {k + 1}
          </button>
        ))}
      </nav>
      <article className="card" key={e.id}>
        <div className="eyebrow">
          Étape {i + 1} sur {ch.etapes.length}
        </div>
        <h2>{e.titre}</h2>
        <div className="phase">
          <h4>Intuition</h4>
          <Html r={e.intuition} />
        </div>
        <div className="phase">
          <h4>Exemple chiffré</h4>
          <Html r={e.exemple} />
        </div>
        <div className="phase">
          <h4>Énoncé rigoureux</h4>
          <div className="callout">
            <Html r={e.enonce} />
          </div>
        </div>
        <div className="phase">
          <h4>Piège</h4>
          <div className="callout warn">
            <Html r={e.piege} />
          </div>
        </div>
        {e.viz && (
          <p className="small">
            Visualisation associée :{' '}
            <button type="button" className="btn" onClick={() => aller('viz')}>
              {vizTitre ?? e.viz}
            </button>
          </p>
        )}
        <QuestionView
          key={e.question.id}
          q={e.question}
          onResult={(ok) => {
            setRepondu((r) => ({ ...r, [e.id]: ok }));
            majChapitre(id, (c) => ({ ...c, etapes: { ...c.etapes, [e.id]: ok || c.etapes[e.id] === true } }));
          }}
        />
        <div className="btn-row">
          {i > 0 && (
            <button type="button" className="btn" onClick={() => choisir(i - 1)}>
              ← Étape précédente
            </button>
          )}
          {i < ch.etapes.length - 1 ? (
            <button type="button" className="btn primary" disabled={!debloque} onClick={() => choisir(i + 1)}>
              Étape suivante →
            </button>
          ) : (
            <button type="button" className="btn primary" disabled={!debloque} onClick={() => aller('methodes')}>
              Passer aux méthodes →
            </button>
          )}
          {!debloque && <span className="small muted">Réponds à la question pour continuer.</span>}
        </div>
      </article>
    </div>
  );
}

function TestSortie({ ch, aller }: { ch: Chapitre; aller: Aller }) {
  const id = ch.meta.id;
  const p = useProgress();
  const dernier = p.chapitres[id]?.sortie;
  const [res, setRes] = useState<Record<string, boolean> | null>(null);
  const total = ch.sortie.length;
  const score = res ? Object.values(res).filter(Boolean).length : 0;
  const etapesRatees = res
    ? [...new Set(ch.sortie.filter((q) => !res[q.id]).map((q) => q.etape!))].map((eid) => ({
        k: ch.etapes.findIndex((e) => e.id === eid),
        titre: ch.etapes.find((e) => e.id === eid)?.titre ?? eid,
      }))
    : [];
  return (
    <div>
      {dernier && !res && (
        <p className="callout">
          Dernier passage : {dernier.score}/{dernier.total} ({Math.round((100 * dernier.score) / dernier.total)} %) le{' '}
          {new Date(dernier.date).toLocaleDateString('fr-FR')}.
        </p>
      )}
      <Examen
        questions={ch.sortie}
        titre={`${total} questions, sans indice. Il faut ${Math.round(SEUIL_SORTIE * 100)} % pour valider le chapitre.`}
        onFin={(r) => {
          setRes(r);
          const s = Object.values(r).filter(Boolean).length;
          majChapitre(id, (c) => ({
            ...c,
            sortie: { score: s, total, date: new Date().toISOString(), rates: ch.sortie.filter((q) => !r[q.id]).map((q) => q.id) },
          }));
        }}
      />
      {res && (
        <div className={`callout ${score / total >= SEUIL_SORTIE ? 'ok' : 'err'}`} role="status">
          <p>
            <strong>
              {score}/{total} ({Math.round((100 * score) / total)} %).
            </strong>{' '}
            {score / total >= SEUIL_SORTIE ? 'Chapitre validé.' : `Pas encore validé : il faut ${Math.ceil(SEUIL_SORTIE * total)} bonnes réponses.`}
          </p>
          {etapesRatees.length > 0 && (
            <>
              <p>Étapes à revoir :</p>
              <ul>
                {etapesRatees.map((e) => (
                  <li key={e.k}>
                    <button type="button" className="btn" onClick={() => aller('cours', { etape: String(e.k) })}>
                      Étape {e.k + 1} : {e.titre}
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
