import type { Tag } from '../content/schema';

/** Un chapitre sans étiquette de programme (approfondies ou appliquées) est entièrement au-delà du programme ECG. */
export const auProgramme = (tags: Tag[]) => tags.includes('approfondies') || tags.includes('appliquees');

/** Début de la ligne « Programme officiel » : voie et semestres, ou mention « hors programme ». */
export function repereProgramme(tags: Tag[], semestres: number[]): string {
  if (!auProgramme(tags)) return 'Chapitre au-delà du programme ECG. Contenu :';
  const voies = [tags.includes('approfondies') && 'approfondies', tags.includes('appliquees') && 'appliquées'].filter(Boolean).join(' et ');
  const liste = semestres.length > 1 ? `${semestres.slice(0, -1).join(', ')} et ${semestres.at(-1)}` : String(semestres[0]);
  return `Maths ${voies}, semestre${semestres.length > 1 ? 's' : ''} ${liste} :`;
}
