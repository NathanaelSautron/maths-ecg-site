import raw from './generated/index.json';
import type { Carte, CarteChapitre, ChapitreIndex, Diagnostic, ModuleCarte, Tag } from './content/schema';

const data = raw as unknown as { carte: Carte; chapitres: ChapitreIndex[]; diagnostic: Diagnostic };

export const carte = data.carte;
export const modules: ModuleCarte[] = data.carte.modules;
export const chapitresCarte: CarteChapitre[] = data.carte.chapitres;
/** Chapitres rédigés, version légère ; les textes se chargent avec `src/charge.ts`. */
export const chapitres = data.chapitres;
export const diagnostic = data.diagnostic;

export const chapitreById = (id: string) => chapitres.find((c) => c.meta.id === id);
export const planifieById = (id: string) => carte.chapitres.find((c) => c.id === id);
export const moduleById = (id: string) => carte.modules.find((m) => m.id === id);

export const TAG_LABELS: Record<Tag, string> = {
  'rappel-ect': 'Rappel ECT',
  appliquees: 'Appliquées',
  approfondies: 'Approfondies',
  'au-dela': 'Au-delà',
  finance: 'Finance',
};

export const ALL_TAGS: Tag[] = ['rappel-ect', 'appliquees', 'approfondies', 'au-dela', 'finance'];
