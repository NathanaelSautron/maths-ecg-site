import raw from './generated/content.json';
import type { Carte, Chapitre, Diagnostic } from './content/schema';

/** Contenu validé par scripts/build-content.ts (Zod + KaTeX), figé au build. */
const data = raw as unknown as { carte: Carte; chapitres: Chapitre[]; diagnostic: Diagnostic };

export const carte = data.carte;
export const chapitres = data.chapitres;
export const diagnostic = data.diagnostic;
export const chapitreById = (id: string) => chapitres.find((c) => c.meta.id === id);
export const planifieById = (id: string) => carte.chapitres.find((c) => c.id === id);
