import raw from './generated/content.json';
import type { Carte, CarteChapitre, Chapitre, Diagnostic, ModuleCarte, Tag } from './content/schema';

const data = raw as unknown as { carte: Carte; chapitres: Chapitre[]; diagnostic: Diagnostic };

export const carte = data.carte;
export const modules: ModuleCarte[] = data.carte.modules;
export const chapitresCarte: CarteChapitre[] = data.carte.chapitres;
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
