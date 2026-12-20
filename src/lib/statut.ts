import { carte, chapitreById } from '../data';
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

/** Un projet est débloqué quand tous ses prérequis (chapitres ou projets) sont validés. */
export function projetDebloque(p: Progress, id: string): { ok: boolean; manquants: string[] } {
  const projet = carte.projets.find((x) => x.id === id);
  if (!projet) return { ok: false, manquants: [] };
  // Un prérequis peut être un projet : il compte comme acquis quand ce projet est lui-même débloqué.
  const manquants = projet.prerequis.filter((pr) =>
    carte.projets.some((x) => x.id === pr) ? !projetDebloque(p, pr).ok : !chapitreValide(p, pr),
  );
  return { ok: manquants.length === 0, manquants };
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

export const LIBELLE_ECT = { vu: 'déjà vu en ECT', partiel: 'en partie vu en ECT', nouveau: 'nouveau' } as const;

/** Durée en heures écrite à la française : 3,5 h. */
export const heures = (h: number) => `${h.toLocaleString('fr-FR')} h`;
