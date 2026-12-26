import { use, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { fsrs, Rating, type Grade } from 'ts-fsrs';
import { chargerFlashcards } from '../charge';
import { chapitres as rediges, planifieById } from '../data';
import { Html } from '../components/Html';
import { versCard, versEtat } from '../components/Flashcards';
import { ajouterMinutes, majCarte, useProgress } from '../store/progress';
import { toutesLesCartes } from '../lib/session';

const scheduler = fsrs();

const NOTES: { g: Grade; touche: string; label: string }[] = [
  { g: Rating.Again, touche: '1', label: 'À revoir' },
  { g: Rating.Hard, touche: '2', label: 'Difficile' },
  { g: Rating.Good, touche: '3', label: 'Correct' },
  { g: Rating.Easy, touche: '4', label: 'Facile' },
];
const TYPES = {
  definition: 'Définition',
  formule: 'Formule',
  hypotheses: 'Hypothèses',
  methode: 'Réflexe de méthode',
} as const;
type TypeCarte = keyof typeof TYPES;

export function FlashcardsPage() {
  const textes = use(chargerFlashcards());
  const chapitres = useMemo(() => rediges.map((ch, i) => ({ meta: ch.meta, flashcards: textes[i].flashcards })), [textes]);
  const p = useProgress();
  const [filtreChap, setFiltreChap] = useState<string>('tous');
  const [filtreType, setFiltreType] = useState<string>('tous');
  const [sessionId, setSessionId] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const toutes = useMemo(() => toutesLesCartes(p, chapitres, now), [p, chapitres, now]);
  const filtrees = useMemo(
    () =>
      toutes.filter(
        (c) => (filtreChap === 'tous' || c.chapitreId === filtreChap) && (filtreType === 'tous' || c.carte.type === filtreType),
      ),
    [toutes, filtreChap, filtreType],
  );

  // File figée pour la session en cours (ne saute pas quand on note une carte)
  const file = useMemo(
    () => filtrees.filter((c) => c.estDue),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [filtreChap, filtreType, sessionId],
  );

  const [index, setIndex] = useState(0);
  const [verso, setVerso] = useState(false);
  const [faites, setFaites] = useState(0);

  useEffect(() => {
    setIndex(0);
    setVerso(false);
  }, [filtreChap, filtreType, sessionId]);

  const courante = file[index];

  const noter = (g: Grade) => {
    if (!courante) return;
    const maintenant = new Date();
    const next = scheduler.next(versCard(p.cartes[courante.carte.id], maintenant), maintenant, g);
    majCarte(courante.carte.id, versEtat(next.card));
    const nb = faites + 1;
    setFaites(nb);
    if (nb % 4 === 0) ajouterMinutes(1);
    setVerso(false);
    setIndex((i) => i + 1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement || e.target instanceof HTMLTextAreaElement) return;
      if (!courante) return;
      if (!verso && (e.code === 'Space' || e.key === 'Enter')) {
        e.preventDefault();
        setVerso(true);
      } else if (verso) {
        const note = NOTES.find((n) => n.touche === e.key);
        if (note) {
          e.preventDefault();
          noter(note.g);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const nbDues = toutes.filter((c) => c.estDue).length;
  const nbNouvelles = toutes.filter((c) => c.estNouvelle).length;
  const nbApprises = toutes.length - nbNouvelles;
  const prochaineEcheance = toutes
    .filter((c) => !c.estDue && c.due)
    .map((c) => new Date(c.due!).getTime())
    .sort((a, b) => a - b)[0];

  const relancer = () => {
    setNow(new Date());
    setSessionId((s) => s + 1);
  };

  return (
    <div className="page narrow">
      <div className="eyebrow">Répétition espacée FSRS · tous chapitres rédigés</div>
      <h1>Flashcards</h1>
      <p className="muted">
        Révision quotidienne de toutes les cartes dues ({chapitres.length} chapitre{chapitres.length > 1 ? 's' : ''} rédigé
        {chapitres.length > 1 ? 's' : ''}, {toutes.length} cartes au total). Raccourcis : <kbd>Espace</kbd> pour retourner, <kbd>1</kbd>–
        <kbd>4</kbd> pour noter.
      </p>

      <div className="stats">
        <div className="stat">
          <div className="label">Dues maintenant</div>
          <div className="value">{nbDues}</div>
        </div>
        <div className="stat">
          <div className="label">Nouvelles</div>
          <div className="value">{nbNouvelles}</div>
        </div>
        <div className="stat">
          <div className="label">Déjà vues</div>
          <div className="value">{nbApprises}</div>
        </div>
        <div className="stat">
          <div className="label">Révisées (séance)</div>
          <div className="value">{faites}</div>
        </div>
      </div>

      <div className="filters" role="region" aria-label="Filtres des flashcards">
        <label>
          Chapitre
          <select value={filtreChap} onChange={(e) => setFiltreChap(e.target.value)}>
            <option value="tous">Tous les chapitres ({toutes.length})</option>
            {chapitres.map((ch) => (
              <option key={ch.meta.id} value={ch.meta.id}>
                {planifieById(ch.meta.id)?.code ?? ch.meta.numero} · {ch.meta.titre}
              </option>
            ))}
          </select>
        </label>
        <label>
          Type
          <select value={filtreType} onChange={(e) => setFiltreType(e.target.value)}>
            <option value="tous">Tous les types</option>
            {(Object.keys(TYPES) as TypeCarte[]).map((k) => (
              <option key={k} value={k}>
                {TYPES[k]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {courante ? (
        <div style={{ marginTop: 18 }}>
          <div className="chap-head" style={{ alignItems: 'center', marginBottom: 8 }}>
            <span className="small muted">
              Carte {index + 1} sur {file.length} dues
            </span>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <Link className="tag" to={`/chapitre/${courante.chapitreId}?onglet=flashcards`}>
                {courante.chapitreCode} · {courante.chapitreTitre}
              </Link>
              <span className="tag">{TYPES[courante.carte.type]}</span>
            </div>
          </div>

          <div className="card flashcard" aria-live="polite">
            <Html r={courante.carte.recto} />
            {verso && (
              <>
                <hr style={{ border: 0, borderTop: '1px solid var(--border)', width: '100%', margin: '14px 0' }} />
                <Html r={courante.carte.verso} />
              </>
            )}
          </div>

          {!verso ? (
            <div className="btn-row">
              <button type="button" className="btn primary" onClick={() => setVerso(true)} autoFocus>
                Afficher la réponse
              </button>
            </div>
          ) : (
            <div className="rating" role="group" aria-label="Évaluer ta réponse">
              {NOTES.map((n) => (
                <button key={n.g} type="button" className="btn" onClick={() => noter(n.g)}>
                  <span className="mono small muted">{n.touche}</span> {n.label}
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="card" style={{ marginTop: 18 }}>
          <h2>Aucune carte due pour ce filtre</h2>
          <p className="muted">
            {faites > 0
              ? `Séance terminée (${faites} carte${faites > 1 ? 's' : ''} révisée${faites > 1 ? 's' : ''}).`
              : 'Toutes les cartes correspondant à ce filtre sont à jour.'}{' '}
            {prochaineEcheance && `Prochaine révision prévue le ${new Date(prochaineEcheance).toLocaleDateString('fr-FR')}.`}
          </p>
          <div className="btn-row">
            <button type="button" className="btn" onClick={relancer}>
              Actualiser la file
            </button>
            <Link className="btn primary" to="/">
              Retour à l’accueil
            </Link>
          </div>
          {filtrees.length > 0 && (
            <details style={{ marginTop: 14 }}>
              <summary>Voir le calendrier des {filtrees.length} cartes</summary>
              <div className="small muted" style={{ marginTop: 8 }}>
                {filtrees.map((c) => {
                  const s = p.cartes[c.carte.id];
                  return (
                    <div key={c.carte.id} style={{ padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
                      <strong>{c.chapitreCode}</strong> · {TYPES[c.carte.type]} ·{' '}
                      {s ? `prochaine révision le ${new Date(s.due).toLocaleDateString('fr-FR')} (${s.reps} rép.)` : 'nouvelle'}
                    </div>
                  );
                })}
              </div>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
