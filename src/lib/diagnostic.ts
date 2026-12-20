import type { Carte, CarteChapitre, Diagnostic } from '../content/schema';
import type { Progress } from '../store/progress';

export type DiagStatut = 'acquis' | 'partiel' | 'a-travailler';

/** Résultat du diagnostic initial pour un chapitre donné. */
export function statutDiagnosticChapitre(
  p: Progress,
  diag: Diagnostic,
  chapId: string,
): { statut: DiagStatut; bonnes: number; total: number } | null {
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

/** Liste les chapitres conseillés à revoir d'après les erreurs du diagnostic (aucun verrouillage). */
export function notionsARevoir(
  p: Progress,
  carte: Carte,
  diag: Diagnostic,
): Array<{ chapitre: CarteChapitre; statut: DiagStatut; bonnes: number; total: number }> {
  if (!p.diagnostic) return [];
  const out: Array<{ chapitre: CarteChapitre; statut: DiagStatut; bonnes: number; total: number }> = [];
  for (const c of carte.chapitres) {
    const res = statutDiagnosticChapitre(p, diag, c.id);
    if (res && res.statut !== 'acquis') {
      out.push({ chapitre: c, ...res });
    }
  }
  return out.sort((a, b) => (a.statut === 'a-travailler' ? 0 : 1) - (b.statut === 'a-travailler' ? 0 : 1));
}
