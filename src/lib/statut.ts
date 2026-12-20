import { chapitreById } from '../data';
import type { Progress } from '../store/progress';
import { SEUIL_SORTIE } from './grading';

export type Statut = 'valide' | 'en-cours' | 'a-faire' | 'non-redige';

export function chapitreValide(p: Progress, id: string): boolean {
  const s = p.chapitres[id]?.sortie;
  return !!s && s.score / s.total >= SEUIL_SORTIE;
}

export function statutChapitre(p: Progress, id: string): Statut {
  if (!chapitreById(id)) return 'non-redige';
  if (chapitreValide(p, id)) return 'valide';
  const c = p.chapitres[id];
  return c && (c.entree || Object.keys(c.etapes).length || Object.keys(c.exercices).length) ? 'en-cours' : 'a-faire';
}

export function avancement(p: Progress, id: string): number {
  const ch = chapitreById(id);
  if (!ch) return 0;
  const c = p.chapitres[id];
  if (!c) return 0;
  if (chapitreValide(p, id)) return 1;
  const parts = [
    Object.values(c.etapes).filter(Boolean).length / ch.etapes.length,
    Object.keys(c.exercices).length / ch.exercices.length,
    c.entree ? 1 : 0,
  ];
  return Math.min(0.95, parts.reduce((a, b) => a + b, 0) / parts.length);
}
