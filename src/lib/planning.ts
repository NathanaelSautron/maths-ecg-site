import type { Carte, Diagnostic } from '../content/schema';
import type { Progress } from '../store/progress';
import { avancement, chapitreValide } from './statut';

export const DATE_DEBUT = new Date('2026-12-21T00:00:00');
export const DATE_FIN = new Date('2027-02-28T23:59:59');
export const NB_SEMAINES = 10;
export const HEURES_DEFAUT_SEMAINE = 10;
/** ~35 min par semaine réservées aux révisions espacées FSRS (6 h sur 10 semaines). */
export const HEURES_FSRS_SEMAINE = 0.6;

export type DiagStatut = 'acquis' | 'partiel' | 'a-travailler';

export function semaineCourante(maintenant = new Date()): number {
  const s = Math.floor((maintenant.getTime() - DATE_DEBUT.getTime()) / (7 * 24 * 3600 * 1000)) + 1;
  return Math.min(NB_SEMAINES, Math.max(1, s));
}

export function joursRestants(maintenant = new Date()): number {
  return Math.max(0, Math.ceil((DATE_FIN.getTime() - maintenant.getTime()) / 86400000));
}

export function datesSemaine(numero: number): { debut: Date; fin: Date } {
  const debut = new Date(DATE_DEBUT.getTime() + (numero - 1) * 7 * 86400000);
  const fin = new Date(debut.getTime() + 6 * 86400000);
  return { debut, fin };
}

export function formaterPlageSemaine(numero: number): string {
  const { debut, fin } = datesSemaine(numero);
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  return `${fmt(debut)} – ${fmt(fin)}`;
}

/** Résultat du diagnostic initial pour un chapitre donné. */
export function statutDiagnosticChapitre(p: Progress, diag: Diagnostic, chapId: string): { statut: DiagStatut; bonnes: number; total: number } | null {
  if (!p.diagnostic) return null;
  const qs = diag.questions.filter((q) => q.chapitre === chapId);
  if (qs.length === 0) return null;
  const bonnes = qs.filter((q) => p.diagnostic!.reponses[q.id] === true).length;
  const statut: DiagStatut = bonnes === qs.length ? 'acquis' : bonnes > 0 ? 'partiel' : 'a-travailler';
  return { statut, bonnes, total: qs.length };
}

/** Résultat du diagnostic initial par bloc thématique. */
export function bilanDiagnosticBlocs(p: Progress, diag: Diagnostic) {
  return diag.blocs.map((b) => {
    const qs = diag.questions.filter((q) => q.bloc === b.id);
    const bonnes = p.diagnostic ? qs.filter((q) => p.diagnostic!.reponses[q.id] === true).length : 0;
    const taux = qs.length ? bonnes / qs.length : 0;
    const statut: DiagStatut = taux >= 0.8 ? 'acquis' : taux >= 0.5 ? 'partiel' : 'a-travailler';
    return { bloc: b, bonnes, total: qs.length, taux, statut };
  });
}

const arrondirDemi = (h: number) => Math.round(h * 2) / 2;

/** Calcule les heures restantes et éventuellement économisées pour un chapitre. */
export function heuresRestantesChapitre(
  p: Progress,
  diag: Diagnostic,
  chap: Carte['chapitres'][number],
): { heures: number; economie: number; raison?: string } {
  if (chapitreValide(p, chap.id)) return { heures: 0, economie: 0, raison: 'Validé' };

  let cible = chap.heures;
  let economie = 0;
  let raison: string | undefined;

  const entree = p.chapitres[chap.id]?.entree;
  const diagRes = statutDiagnosticChapitre(p, diag, chap.id);

  if (entree && entree.score === entree.total) {
    cible = Math.max(0.5, arrondirDemi(chap.heures * 0.5));
    economie = Math.max(0, chap.heures - cible);
    raison = 'Test d’entrée 5/5 : cours allégé, priorité aux exercices';
  } else if (diagRes?.statut === 'acquis') {
    const coef = chap.niveau === 'C' ? 0.5 : chap.niveau === 'B' ? 0.65 : 0.75;
    cible = Math.max(0.5, arrondirDemi(chap.heures * coef));
    economie = Math.max(0, chap.heures - cible);
    raison = 'Acquis au diagnostic : heures libérées pour les exercices';
  } else if (diagRes?.statut === 'a-travailler' && chap.niveau === 'A') {
    raison = 'Prioritaire d’après le diagnostic';
  }

  const prog = avancement(p, chap.id);
  const restantes = prog > 0 ? Math.max(0.5, arrondirDemi(cible * (1 - prog))) : cible;
  return { heures: restantes, economie, raison };
}

export type ChapitrePlanifie = Carte['chapitres'][number] & {
  semaineCalculee: number;
  heuresRestantes: number;
  economie: number;
  diagStatut: DiagStatut | null;
  raison?: string;
  valide: boolean;
};

export type SemainePlanifiee = {
  numero: number;
  plage: string;
  chapitres: ChapitrePlanifie[];
  projets: Carte['projets'];
  heuresChapitres: number;
  heuresProjets: number;
  heuresFsrs: number;
  heuresTotal: number;
};

export type PlanningResult = {
  semaineActuelle: number;
  budgetHebdo: number;
  semaines: SemainePlanifiee[];
  chapitres: ChapitrePlanifie[];
  heuresInitiales: number;
  heuresRestantes: number;
  heuresEconomisees: number;
  heuresFaites: number;
  semainesRestantes: number;
  rythmeNecessaire: number;
  enRetard: boolean;
  recalcule: boolean;
};

/**
 * Recalcule le planning sur 10 semaines en respectant les prérequis.
 * - Sans diagnostic ni progression et avec le budget par défaut (10 h/sem.), conserve le planning initial du cadrage.
 * - Dès qu'il y a un diagnostic, un chapitre avancé/validé ou un budget modifié, répartit les heures restantes
 *   à partir de la semaine courante jusqu'à la semaine 10.
 */
export function calculerPlanning(
  p: Progress,
  carte: Carte,
  diag: Diagnostic,
  maintenant = new Date(),
): PlanningResult {
  const semAct = semaineCourante(maintenant);
  const budgetHebdo = p.heuresSemaine ?? HEURES_DEFAUT_SEMAINE;
  const heuresFaites = Object.values(p.journal).reduce((a, b) => a + b, 0) / 60;
  const aProgression =
    !!p.diagnostic ||
    Object.keys(p.chapitres).length > 0 ||
    (p.heuresSemaine !== undefined && p.heuresSemaine !== HEURES_DEFAUT_SEMAINE) ||
    semAct > 1;

  const details = carte.chapitres.map((c) => {
    const valide = chapitreValide(p, c.id);
    const diagRes = statutDiagnosticChapitre(p, diag, c.id);
    const { heures, economie, raison } = heuresRestantesChapitre(p, diag, c);
    return { ...c, valide, diagStatut: diagRes?.statut ?? null, heuresRestantes: heures, economie, raison, semaineCalculee: c.semaine };
  });

  const heuresInitiales = carte.chapitres.reduce((a, c) => a + c.heures, 0);
  const heuresRestantes = details.reduce((a, c) => a + c.heuresRestantes, 0);
  const heuresEconomisees = details.reduce((a, c) => a + c.economie, 0);

  if (aProgression) {
    // Charge disponible par semaine pour chapitres + projets (hors révisions FSRS)
    const cap = Math.max(2, budgetHebdo - HEURES_FSRS_SEMAINE);
    const charge = new Map<number, number>();
    for (let s = 1; s <= NB_SEMAINES; s++) charge.set(s, 0);

    const semAssignee = new Map<string, number>();
    // Les chapitres déjà validés restent sur leur semaine d'origine (0 h restante).
    for (const c of details) {
      if (c.valide) semAssignee.set(c.id, c.semaine);
    }

    // Place les chapitres non validés en ordre topologique (ordre carte.yaml), en respectant les prérequis.
    const restants = details.filter((c) => !c.valide);
    for (const c of restants) {
      let minSem = semAct;
      for (const pr of c.prerequis) {
        const sPr = semAssignee.get(pr);
        if (sPr !== undefined && sPr > minSem) minSem = sPr;
      }
      let choisie = minSem;
      while (choisie < NB_SEMAINES && (charge.get(choisie) ?? 0) + c.heuresRestantes > cap + 0.5 && (charge.get(choisie) ?? 0) > 0) {
        choisie++;
      }
      c.semaineCalculee = choisie;
      semAssignee.set(c.id, choisie);
      charge.set(choisie, (charge.get(choisie) ?? 0) + c.heuresRestantes);
    }
  }

  // Semaine des projets : au moins celle de tous leurs prérequis (et >= semaine initiale si rien n'est recalculé).
  const semChap = new Map(details.map((c) => [c.id, c.semaineCalculee]));
  const semProj = new Map<string, number>();
  for (const pr of carte.projets) {
    let s = aProgression ? semAct : pr.semaine;
    for (const req of pr.prerequis) {
      const sReq = semChap.get(req) ?? semProj.get(req);
      if (sReq !== undefined && sReq > s) s = sReq;
    }
    semProj.set(pr.id, Math.min(NB_SEMAINES, s));
  }

  const semaines: SemainePlanifiee[] = Array.from({ length: NB_SEMAINES }, (_, idx) => {
    const numero = idx + 1;
    const chs = details.filter((c) => c.semaineCalculee === numero);
    const prs = carte.projets.filter((pr) => semProj.get(pr.id) === numero);
    const heuresChapitres = chs.reduce((a, c) => a + c.heuresRestantes, 0);
    const heuresProjets = prs.reduce((a, pr) => a + pr.heures, 0);
    const heuresFsrs = numero >= semAct ? HEURES_FSRS_SEMAINE : 0;
    return {
      numero,
      plage: formaterPlageSemaine(numero),
      chapitres: chs,
      projets: prs,
      heuresChapitres,
      heuresProjets,
      heuresFsrs,
      heuresTotal: Math.round((heuresChapitres + heuresProjets + heuresFsrs) * 10) / 10,
    };
  });

  const semainesRestantes = Math.max(1, NB_SEMAINES - semAct + 1);
  const heuresProjetsRestants = carte.projets.reduce((a, pr) => a + pr.heures, 0);
  const rythmeNecessaire = Math.round(((heuresRestantes + heuresProjetsRestants) / semainesRestantes + HEURES_FSRS_SEMAINE) * 10) / 10;

  return {
    semaineActuelle: semAct,
    budgetHebdo,
    semaines,
    chapitres: details,
    heuresInitiales,
    heuresRestantes,
    heuresEconomisees,
    heuresFaites,
    semainesRestantes,
    rythmeNecessaire,
    enRetard: rythmeNecessaire > budgetHebdo + 0.5,
    recalcule: aProgression,
  };
}
