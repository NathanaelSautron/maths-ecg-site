import { useMemo, useState } from 'react';
import { createEmptyCard, fsrs, Rating, type Card, type Grade } from 'ts-fsrs';
import type { Flashcard } from '../content/schema';
import { Html } from './Html';
import { majCarte, useProgress, type CardState } from '../store/progress';

const scheduler = fsrs();

export function versCard(s: CardState | undefined, now: Date): Card {
  if (!s) return createEmptyCard(now);
  return { ...s, due: new Date(s.due), last_review: s.last_review ? new Date(s.last_review) : undefined } as Card;
}
export function versEtat(c: Card): CardState {
  return {
    due: c.due.toISOString(),
    stability: c.stability,
    difficulty: c.difficulty,
    elapsed_days: c.elapsed_days,
    scheduled_days: c.scheduled_days,
    reps: c.reps,
    lapses: c.lapses,
    learning_steps: c.learning_steps,
    state: c.state,
    last_review: c.last_review?.toISOString(),
  };
}

const NOTES: { g: Grade; label: string }[] = [
  { g: Rating.Again, label: 'À revoir' },
  { g: Rating.Hard, label: 'Difficile' },
  { g: Rating.Good, label: 'Correct' },
  { g: Rating.Easy, label: 'Facile' },
];
const TYPES = { definition: 'Définition', formule: 'Formule', hypotheses: 'Hypothèses', methode: 'Réflexe de méthode' } as const;

/** Révision des cartes dues (répétition espacée FSRS). Une carte jamais vue est due. */
export function Flashcards({ cartes }: { cartes: Flashcard[] }) {
  const p = useProgress();
  const [now] = useState(() => new Date());
  const dues = useMemo(
    () => cartes.filter((c) => !p.cartes[c.id] || new Date(p.cartes[c.id].due) <= now),
    // la liste est figée à l'ouverture : on ne retire pas une carte de la file pendant qu'on la note
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cartes, now],
  );
  const [i, setI] = useState(0);
  const [verso, setVerso] = useState(false);
  const carte = dues[i];

  if (!carte)
    return (
      <div className="card">
        <p>
          <strong>Aucune carte due.</strong> {cartes.length} cartes dans ce chapitre ; la prochaine révision est programmée par l’algorithme FSRS.
        </p>
        <div className="small muted">
          {cartes.map((c) => {
            const s = p.cartes[c.id];
            return s ? (
              <div key={c.id}>
                {TYPES[c.type]} · prochaine révision le {new Date(s.due).toLocaleDateString('fr-FR')}
              </div>
            ) : null;
          })}
        </div>
      </div>
    );

  const noter = (g: Grade) => {
    const next = scheduler.next(versCard(p.cartes[carte.id], new Date()), new Date(), g);
    majCarte(carte.id, versEtat(next.card));
    setVerso(false);
    setI(i + 1);
  };

  return (
    <div>
      <p className="small muted">
        Carte {i + 1} sur {dues.length} dues · {TYPES[carte.type]}
      </p>
      <div className="card flashcard" aria-live="polite">
        <Html r={carte.recto} />
        {verso && (
          <>
            <hr style={{ border: 0, borderTop: '1px solid var(--border)', width: '100%', margin: '14px 0' }} />
            <Html r={carte.verso} />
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
              {n.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
