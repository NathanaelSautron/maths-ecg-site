import type { Carte, Chapitre, Diagnostic, Exercice, Flashcard } from '../content/schema';
import type { CarnetEntree, Progress } from '../store/progress';
import { calculerPlanning } from './planning';
import { chapitreValide, statutChapitre } from './statut';

export type CarteAvecChapitre = {
  chapitreId: string;
  chapitreNumero: number;
  chapitreTitre: string;
  carte: Flashcard;
  estNouvelle: boolean;
  estDue: boolean;
  due?: string;
};

/** Liste toutes les flashcards de tous les chapitres rédigés, avec leur état FSRS. */
export function toutesLesCartes(p: Progress, chapitres: Chapitre[], maintenant = new Date()): CarteAvecChapitre[] {
  const out: CarteAvecChapitre[] = [];
  for (const ch of chapitres) {
    for (const c of ch.flashcards) {
      const etat = p.cartes[c.id];
      const estNouvelle = !etat;
      const estDue = !etat || new Date(etat.due) <= maintenant;
      out.push({
        chapitreId: ch.meta.id,
        chapitreNumero: ch.meta.numero,
        chapitreTitre: ch.meta.titre,
        carte: c,
        estNouvelle,
        estDue,
        due: etat?.due,
      });
    }
  }
  return out;
}

/** Entrées du carnet d'erreurs non résolues dont la date de retour est atteinte. */
export function carnetDuJour(p: Progress, maintenant = new Date()): CarnetEntree[] {
  return p.carnet
    .filter((e) => !e.resolu && new Date(e.retour) <= maintenant)
    .sort((a, b) => new Date(a.retour).getTime() - new Date(b.retour).getTime());
}

export type ActionSession =
  | { kind: 'entree'; chapitreId: string; chapitreTitre: string; minutes: number }
  | { kind: 'etape'; chapitreId: string; chapitreTitre: string; etapeIndex: number; etapeTitre: string; faites: number; total: number; minutes: number }
  | { kind: 'exercice'; chapitreId: string; chapitreTitre: string; exercice: Exercice; minutes: number }
  | { kind: 'code'; chapitreId: string; chapitreTitre: string; blocId: string; blocTitre: string; minutes: number }
  | { kind: 'sortie'; chapitreId: string; chapitreTitre: string; minutes: number };

export type SessionDuJour = {
  diagnosticAFaire: boolean;
  flashcardsDues: CarteAvecChapitre[];
  carnetDus: CarnetEntree[];
  minutesRevisions: number;
  chapitreActif: Chapitre | null;
  nouveauContenu: ActionSession | null;
  pratique: ActionSession | null;
  minutesTotales: number;
};

/** Construit la session du jour en 3 temps : révisions dues, nouveau contenu, pratique. */
export function construireSessionDuJour(
  p: Progress,
  carte: Carte,
  chapitres: Chapitre[],
  diag: Diagnostic,
  maintenant = new Date(),
): SessionDuJour {
  const planning = calculerPlanning(p, carte, diag, maintenant);
  const cartes = toutesLesCartes(p, chapitres, maintenant);
  const flashcardsDues = cartes.filter((c) => c.estDue);
  const carnetDus = carnetDuJour(p, maintenant);

  const minutesFlashcards = Math.min(20, flashcardsDues.length > 0 ? Math.max(5, Math.ceil(flashcardsDues.length * 1.2)) : 0);
  const minutesCarnet = carnetDus.slice(0, 2).length * 15;
  const minutesRevisions = minutesFlashcards + minutesCarnet;

  // Chapitre actif : reprend d'abord un chapitre déjà commencé, sinon le premier chapitre rédigé non validé du planning
  const byId = new Map(chapitres.map((c) => [c.meta.id, c]));
  const ordrePlan = [...planning.chapitres].sort((a, b) => a.semaineCalculee - b.semaineCalculee || a.numero - b.numero);
  const candidats = ordrePlan.map((c) => byId.get(c.id)).filter((ch): ch is Chapitre => !!ch && !chapitreValide(p, ch.meta.id));
  const chapitreActif = candidats.find((ch) => statutChapitre(p, ch.meta.id) === 'en-cours') ?? candidats[0] ?? null;

  let nouveauContenu: ActionSession | null = null;
  let pratique: ActionSession | null = null;

  if (chapitreActif) {
    const id = chapitreActif.meta.id;
    const titre = chapitreActif.meta.titre;
    const etat = p.chapitres[id];
    const entreeParfaite = !!etat?.entree && etat.entree.score === etat.entree.total;

    if (!etat?.entree) {
      nouveauContenu = { kind: 'entree', chapitreId: id, chapitreTitre: titre, minutes: 10 };
    } else if (!entreeParfaite) {
      const idx = chapitreActif.etapes.findIndex((e) => etat.etapes[e.id] === undefined);
      const faites = chapitreActif.etapes.filter((e) => etat.etapes[e.id] !== undefined).length;
      if (idx >= 0) {
        nouveauContenu = {
          kind: 'etape',
          chapitreId: id,
          chapitreTitre: titre,
          etapeIndex: idx,
          etapeTitre: chapitreActif.etapes[idx].titre,
          faites,
          total: chapitreActif.etapes.length,
          minutes: 20,
        };
      }
    }

    const exNonFait = [...chapitreActif.exercices]
      .sort((a, b) => a.palier - b.palier)
      .find((x) => !etat?.exercices[x.id]);
    const codeNonFait = chapitreActif.code.find((b) => !etat?.code[b.id]);

    if (exNonFait) {
      pratique = { kind: 'exercice', chapitreId: id, chapitreTitre: titre, exercice: exNonFait, minutes: exNonFait.minutes };
    } else if (codeNonFait) {
      pratique = { kind: 'code', chapitreId: id, chapitreTitre: titre, blocId: codeNonFait.id, blocTitre: codeNonFait.titre, minutes: 20 };
    } else {
      pratique = { kind: 'sortie', chapitreId: id, chapitreTitre: titre, minutes: 20 };
    }
  }

  const minutesTotales =
    minutesRevisions + (nouveauContenu?.minutes ?? 0) + (pratique?.minutes ?? 0) + (!p.diagnostic ? 45 : 0);

  return {
    diagnosticAFaire: !p.diagnostic,
    flashcardsDues,
    carnetDus,
    minutesRevisions,
    chapitreActif,
    nouveauContenu,
    pratique,
    minutesTotales,
  };
}
