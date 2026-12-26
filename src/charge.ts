import type { Chapitre, Flashcard, Synthese } from './content/schema';

/**
 * Chargement des textes à la demande.
 * - Site GitHub Pages : un fichier par chapitre, plus un pour les flashcards et un pour les synthèses.
 * - Fichier unique : tout est dans la page, une seule source pour ne rien dupliquer.
 */
type Module<T> = { default: T };
export type FlashcardsChapitre = { id: string; flashcards: Flashcard[] };
export type SyntheseChapitre = { id: string; synthese: Synthese };

const cache = new Map<string, Promise<unknown>>();

/** Même promesse à chaque rendu (exigé par `use`) ; un échec est gardé aussi, et la page propose de recharger. */
function memo<T>(cle: string, charger: () => Promise<T>): Promise<T> {
  let p = cache.get(cle) as Promise<T> | undefined;
  if (!p) {
    p = charger();
    cache.set(cle, p);
  }
  return p;
}

async function toutLeContenu(): Promise<Chapitre[]> {
  const m = import.meta.glob<Module<{ chapitres: Chapitre[] }>>('./generated/content.json');
  return (await m['./generated/content.json']()).default.chapitres;
}

export function chargerChapitre(id: string): Promise<Chapitre> {
  return memo(`chapitre:${id}`, async () => {
    if (__SINGLE_FILE__) {
      const ch = (await memo('tout', toutLeContenu)).find((c) => c.meta.id === id);
      if (!ch) throw new Error(`Chapitre absent : ${id}`);
      return ch;
    }
    const m = import.meta.glob<Module<Chapitre>>('./generated/chapitres/*.json');
    return (await m[`./generated/chapitres/${id}.json`]()).default;
  });
}

export function chargerFlashcards(): Promise<FlashcardsChapitre[]> {
  return memo('flashcards', async () => {
    if (__SINGLE_FILE__) return (await memo('tout', toutLeContenu)).map((c) => ({ id: c.meta.id, flashcards: c.flashcards }));
    const m = import.meta.glob<Module<FlashcardsChapitre[]>>('./generated/flashcards.json');
    return (await m['./generated/flashcards.json']()).default;
  });
}

export function chargerSyntheses(): Promise<SyntheseChapitre[]> {
  return memo('syntheses', async () => {
    if (__SINGLE_FILE__) return (await memo('tout', toutLeContenu)).map((c) => ({ id: c.meta.id, synthese: c.synthese }));
    const m = import.meta.glob<Module<SyntheseChapitre[]>>('./generated/syntheses.json');
    return (await m['./generated/syntheses.json']()).default;
  });
}
