import type { ChapitreIndex } from '../content/schema';
import { planifieById } from '../data';
import type { CarnetEntree, Progress } from '../store/progress';
import { chapitreValide, statutChapitre } from './statut';

type CarteIndex = ChapitreIndex['flashcards'][number];

export type CarteAvecChapitre<C extends CarteIndex = CarteIndex> = {
  chapitreId: string;
  chapitreCode: string;
  chapitreTitre: string;
  carte: C;
  estNouvelle: boolean;
  estDue: boolean;
  due?: string;
};

/** Liste toutes les flashcards de tous les chapitres rédigés, avec leur état FSRS. */
export function toutesLesCartes<C extends CarteIndex>(
  p: Progress,
  chapitres: { meta: ChapitreIndex['meta']; flashcards: C[] }[],
  maintenant = new Date(),
): CarteAvecChapitre<C>[] {
  const out: CarteAvecChapitre<C>[] = [];
  for (const ch of chapitres) {
    const code = planifieById(ch.meta.id)?.code ?? String(ch.meta.numero ?? '');
    for (const c of ch.flashcards) {
      const etat = p.cartes[c.id];
      const estNouvelle = !etat;
      const estDue = !etat || new Date(etat.due) <= maintenant;
      out.push({
        chapitreId: ch.meta.id,
        chapitreCode: code,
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

export type ActionReprise =
  | { kind: 'entree'; chapitreId: string; chapitreTitre: string }
  | { kind: 'etape'; chapitreId: string; chapitreTitre: string; etapeIndex: number; etapeTitre: string; faites: number; total: number }
  | { kind: 'exercice'; chapitreId: string; chapitreTitre: string; exercice: ChapitreIndex['exercices'][number] }
  | { kind: 'code'; chapitreId: string; chapitreTitre: string; blocId: string; blocTitre: string }
  | { kind: 'sortie'; chapitreId: string; chapitreTitre: string };

export type AccueilData = {
  diagnosticAFaire: boolean;
  flashcardsDues: CarteAvecChapitre[];
  carnetDus: CarnetEntree[];
  reprendre: { chapitre: ChapitreIndex; action: ActionReprise } | null;
};

/** Construit les données d'accueil sans planning : reprendre, révisions dues et exploration libre. */
export function construireAccueil(
  p: Progress,
  chapitres: ChapitreIndex[],
  maintenant = new Date(),
): AccueilData {
  const cartes = toutesLesCartes(p, chapitres, maintenant);
  const flashcardsDues = cartes.filter((c) => c.estDue);
  const carnetDus = carnetDuJour(p, maintenant);

  // Reprendre : priorité à un chapitre déjà commencé, sinon premier chapitre rédigé non validé.
  const candidats = chapitres.filter((ch) => !chapitreValide(p, ch.meta.id));
  const chapitreActif = candidats.find((ch) => statutChapitre(p, ch.meta.id) === 'en-cours') ?? candidats[0] ?? null;

  let reprendre: { chapitre: ChapitreIndex; action: ActionReprise } | null = null;
  if (chapitreActif) {
    const id = chapitreActif.meta.id;
    const titre = chapitreActif.meta.titre;
    const etat = p.chapitres[id];
    const entreeParfaite = !!etat?.entree && etat.entree.score === etat.entree.total;

    let action: ActionReprise;
    if (!etat?.entree) {
      action = { kind: 'entree', chapitreId: id, chapitreTitre: titre };
    } else if (!entreeParfaite) {
      const idx = chapitreActif.etapes.findIndex((e) => etat.etapes[e.id] === undefined);
      const faites = chapitreActif.etapes.filter((e) => etat.etapes[e.id] !== undefined).length;
      if (idx >= 0) {
        action = {
          kind: 'etape',
          chapitreId: id,
          chapitreTitre: titre,
          etapeIndex: idx,
          etapeTitre: chapitreActif.etapes[idx].titre,
          faites,
          total: chapitreActif.etapes.length,
        };
      } else {
        const exNonFait = [...chapitreActif.exercices].sort((a, b) => a.palier - b.palier).find((x) => !etat?.exercices[x.id]);
        const codeNonFait = chapitreActif.code.find((b) => !etat?.code[b.id]);
        if (exNonFait) action = { kind: 'exercice', chapitreId: id, chapitreTitre: titre, exercice: exNonFait };
        else if (codeNonFait) action = { kind: 'code', chapitreId: id, chapitreTitre: titre, blocId: codeNonFait.id, blocTitre: codeNonFait.titre };
        else action = { kind: 'sortie', chapitreId: id, chapitreTitre: titre };
      }
    } else {
      const exNonFait = [...chapitreActif.exercices].sort((a, b) => a.palier - b.palier).find((x) => !etat?.exercices[x.id]);
      const codeNonFait = chapitreActif.code.find((b) => !etat?.code[b.id]);
      if (exNonFait) action = { kind: 'exercice', chapitreId: id, chapitreTitre: titre, exercice: exNonFait };
      else if (codeNonFait) action = { kind: 'code', chapitreId: id, chapitreTitre: titre, blocId: codeNonFait.id, blocTitre: codeNonFait.titre };
      else action = { kind: 'sortie', chapitreId: id, chapitreTitre: titre };
    }

    reprendre = { chapitre: chapitreActif, action };
  }

  return {
    diagnosticAFaire: !p.diagnostic,
    flashcardsDues,
    carnetDus,
    reprendre,
  };
}
