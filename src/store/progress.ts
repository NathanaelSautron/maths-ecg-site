import { useSyncExternalStore } from 'react';
import { z } from 'zod';

/**
 * Progression enregistrée dans le navigateur (localStorage), exportable en JSON.
 * Le schéma est versionné : toute importation est validée avant d'écraser quoi que ce soit.
 */
export const STORAGE_KEY = 'mecg_progress_v1';

const CardStateSchema = z.object({
  due: z.string(),
  stability: z.number(),
  difficulty: z.number(),
  elapsed_days: z.number(),
  scheduled_days: z.number(),
  reps: z.number(),
  lapses: z.number(),
  learning_steps: z.number().default(0),
  state: z.number(),
  last_review: z.string().optional(),
});
export type CardState = z.infer<typeof CardStateSchema>;

export const ERREUR_TYPES = ['calcul', 'methode', 'cours', 'redaction'] as const;
export type ErreurType = (typeof ERREUR_TYPES)[number];
export const ERREUR_LIBELLES: Record<ErreurType, string> = {
  calcul: 'Calcul',
  methode: 'Méthode',
  cours: 'Cours',
  redaction: 'Rédaction',
};

const ExerciceEtatSchema = z.object({
  points: z.number(),
  max: z.number(),
  coches: z.array(z.number()),
  indices: z.number().int().min(0).max(3),
  erreurs: z.array(z.enum(ERREUR_TYPES)),
  date: z.string(),
});

const TestSchema = z.object({ score: z.number(), total: z.number(), date: z.string(), rates: z.array(z.string()) });

const ChapEtatSchema = z.object({
  entree: TestSchema.optional(),
  sortie: TestSchema.optional(),
  etapes: z.record(z.string(), z.boolean()).default({}),
  exercices: z.record(z.string(), ExerciceEtatSchema).default({}),
  code: z.record(z.string(), z.boolean()).default({}),
});
export type ChapEtat = z.infer<typeof ChapEtatSchema>;

const CarnetEntreeSchema = z.object({
  chapitre: z.string(),
  exercice: z.string(),
  types: z.array(z.enum(ERREUR_TYPES)),
  date: z.string(),
  /** Date à partir de laquelle l'exercice revient dans la session du jour. */
  retour: z.string(),
  resolu: z.boolean().default(false),
});
export type CarnetEntree = z.infer<typeof CarnetEntreeSchema>;

const DiagnosticEtatSchema = z.object({
  date: z.string(),
  dureeSecondes: z.number().int().min(0),
  score: z.number().int().min(0),
  total: z.number().int().positive(),
  /** Résultat par identifiant de question (true = juste, false = faux). */
  reponses: z.record(z.string(), z.boolean()),
});
export type DiagnosticEtat = z.infer<typeof DiagnosticEtatSchema>;

export const ProgressSchema = z.object({
  version: z.literal(1),
  chapitres: z.record(z.string(), ChapEtatSchema).default({}),
  cartes: z.record(z.string(), CardStateSchema).default({}),
  carnet: z.array(CarnetEntreeSchema).default([]),
  /** Minutes travaillées par jour (AAAA-MM-JJ). */
  journal: z.record(z.string(), z.number()).default({}),
  diagnostic: DiagnosticEtatSchema.optional(),
  /** Budget cible en heures par semaine (10 h par défaut). */
  heuresSemaine: z.number().min(2).max(40).optional(),
  dernierExport: z.string().optional(),
});
export type Progress = z.infer<typeof ProgressSchema>;

const vide = (): Progress => ({ version: 1, chapitres: {}, cartes: {}, carnet: [], journal: {} });

function lire(): Progress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return vide();
    const r = ProgressSchema.safeParse(JSON.parse(raw));
    return r.success ? r.data : vide();
  } catch {
    return vide();
  }
}

let etat: Progress = lire();
const abonnes = new Set<() => void>();

function ecrire(next: Progress) {
  etat = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* stockage plein ou indisponible : l'état reste en mémoire pour la session */
  }
  abonnes.forEach((f) => f());
}

export function useProgress(): Progress {
  return useSyncExternalStore(
    (f) => {
      abonnes.add(f);
      return () => abonnes.delete(f);
    },
    () => etat,
  );
}
export const getProgress = () => etat;

export function majChapitre(id: string, f: (c: ChapEtat) => ChapEtat) {
  const courant = etat.chapitres[id] ?? { etapes: {}, exercices: {}, code: {} };
  ecrire({ ...etat, chapitres: { ...etat.chapitres, [id]: f(courant) } });
}

export function majCarte(id: string, c: CardState) {
  ecrire({ ...etat, cartes: { ...etat.cartes, [id]: c } });
}

export function ajouterCarnet(e: z.input<typeof CarnetEntreeSchema>) {
  const autres = etat.carnet.filter((x) => !(x.chapitre === e.chapitre && x.exercice === e.exercice && !x.resolu));
  ecrire({ ...etat, carnet: [...autres, CarnetEntreeSchema.parse(e)] });
}

export function resoudreCarnet(chapitre: string, exercice: string) {
  ecrire({
    ...etat,
    carnet: etat.carnet.map((x) => (x.chapitre === chapitre && x.exercice === exercice ? { ...x, resolu: true } : x)),
  });
}

export function rouvrirCarnet(chapitre: string, exercice: string, retour = new Date().toISOString()) {
  ecrire({
    ...etat,
    carnet: etat.carnet.map((x) => (x.chapitre === chapitre && x.exercice === exercice ? { ...x, resolu: false, retour } : x)),
  });
}

export function reporterCarnet(chapitre: string, exercice: string, jours = 3, depuis = new Date()) {
  const retour = new Date(depuis.getTime() + jours * 86400000).toISOString();
  ecrire({
    ...etat,
    carnet: etat.carnet.map((x) => (x.chapitre === chapitre && x.exercice === exercice && !x.resolu ? { ...x, retour } : x)),
  });
}

export function enregistrerDiagnostic(d: DiagnosticEtat) {
  ecrire({ ...etat, diagnostic: DiagnosticEtatSchema.parse(d) });
}

export function majHeuresSemaine(h: number) {
  const val = Math.min(40, Math.max(2, Math.round(h * 2) / 2));
  ecrire({ ...etat, heuresSemaine: val });
}

export function ajouterMinutes(minutes: number, jour = new Date().toISOString().slice(0, 10)) {
  if (!Number.isFinite(minutes) || minutes <= 0) return;
  ecrire({ ...etat, journal: { ...etat.journal, [jour]: (etat.journal[jour] ?? 0) + Math.round(minutes) } });
}

export function exporter(): string {
  const next = { ...etat, dernierExport: new Date().toISOString() };
  ecrire(next);
  return JSON.stringify(next, null, 2);
}

/** Importe une sauvegarde JSON. Renvoie un message d'erreur, ou null si tout s'est bien passé. */
export function importer(texte: string): string | null {
  let brut: unknown;
  try {
    brut = JSON.parse(texte);
  } catch {
    return 'Ce fichier n’est pas du JSON valide.';
  }
  const r = ProgressSchema.safeParse(brut);
  if (!r.success) return 'Sauvegarde non reconnue : ' + r.error.issues[0]?.message;
  ecrire(r.data);
  return null;
}

export function reinitialiser() {
  ecrire(vide());
}

/** Vrai si le dernier export date de plus de 7 jours (ou n'a jamais eu lieu alors qu'il y a des données). */
export function exportEnRetard(p: Progress, maintenant = new Date()): boolean {
  const aDesDonnees =
    Object.keys(p.chapitres).length > 0 ||
    Object.keys(p.cartes).length > 0 ||
    !!p.diagnostic ||
    Object.keys(p.journal).length > 0;
  if (!aDesDonnees) return false;
  if (!p.dernierExport) return true;
  return maintenant.getTime() - new Date(p.dernierExport).getTime() > 7 * 24 * 3600 * 1000;
}
