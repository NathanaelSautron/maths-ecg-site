import { describe, expect, it } from 'vitest';
import { carte, chapitres, diagnostic } from '../../src/data';
import { carnetDuJour, construireAccueil, toutesLesCartes } from '../../src/lib/session';
import { notionsARevoir } from '../../src/lib/diagnostic';
import { statutChapitre } from '../../src/lib/statut';
import type { Progress } from '../../src/store/progress';

const base = (): Progress => ({ version: 1, chapitres: {}, cartes: {}, carnet: [], journal: {} });

describe('accueil, révisions dues et diagnostic', () => {
  it('liste toutes les cartes dues et les entrées du carnet échues', () => {
    const p = base();
    const now = new Date('2026-12-25T12:00:00Z');
    p.carnet = [
      { chapitre: 'va-discretes', exercice: 'ex-1', types: ['calcul'], date: '2026-12-20T10:00:00Z', retour: '2026-12-23T10:00:00Z', resolu: false },
      { chapitre: 'va-discretes', exercice: 'ex-2', types: ['cours'], date: '2026-12-24T10:00:00Z', retour: '2026-12-27T10:00:00Z', resolu: false },
      { chapitre: 'va-discretes', exercice: 'ex-3', types: ['methode'], date: '2026-12-20T10:00:00Z', retour: '2026-12-23T10:00:00Z', resolu: true },
    ];
    const dues = carnetDuJour(p, now);
    expect(dues).toHaveLength(1);
    expect(dues[0].exercice).toBe('ex-1');

    const cartes = toutesLesCartes(p, chapitres, now);
    expect(cartes.length).toBeGreaterThanOrEqual(8);
    expect(cartes.every((c) => c.estNouvelle && c.estDue)).toBe(true);
  });

  it('propose de reprendre le chapitre en cours puis la prochaine étape du cours', () => {
    const p = base();
    const a1 = construireAccueil(p, chapitres, new Date('2026-12-21T10:00:00Z'));
    expect(a1.diagnosticAFaire).toBe(true);
    expect(a1.reprendre?.action.kind).toBe('entree');

    // Après test d'entrée non parfait sur va-discretes -> priorise le chapitre en cours
    p.diagnostic = {
      date: '2026-12-21T11:00:00Z',
      dureeSecondes: 2000,
      score: 20,
      total: 25,
      reponses: { 'diag-matrices': false, 'diag-suites': true },
    };
    p.chapitres['va-discretes'] = {
      entree: { score: 3, total: 5, date: '2026-12-21T12:00:00Z', rates: ['e-geom'] },
      etapes: {},
      exercices: {},
      code: {},
    };
    const a2 = construireAccueil(p, chapitres, new Date('2026-12-21T12:30:00Z'));
    expect(a2.diagnosticAFaire).toBe(false);
    expect(a2.reprendre?.chapitre.meta.id).toBe('va-discretes');
    expect(a2.reprendre?.action.kind).toBe('etape');
    if (a2.reprendre?.action.kind === 'etape') expect(a2.reprendre.action.etapeIndex).toBe(0);

    // Le diagnostic conseille seulement les notions à revoir
    const conseil = notionsARevoir(p, carte, diagnostic);
    expect(conseil.some((x) => x.chapitre.id === 'matrices')).toBe(true);
    expect(conseil.some((x) => x.chapitre.id === 'suites')).toBe(false);

    // Un chapitre non rédigé est marqué non-redige (sans aucun verrou)
    const nonRedige = carte.chapitres.find((c) => !chapitres.some((ch) => ch.meta.id === c.id))?.id ?? 'chapitre-a-venir';
    expect(statutChapitre(p, nonRedige)).toBe('non-redige');
  });
});
