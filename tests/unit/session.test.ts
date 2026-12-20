import { describe, expect, it } from 'vitest';
import { carte, chapitres, diagnostic } from '../../src/data';
import { carnetDuJour, construireSessionDuJour, toutesLesCartes } from '../../src/lib/session';
import type { Progress } from '../../src/store/progress';

const base = (): Progress => ({ version: 1, chapitres: {}, cartes: {}, carnet: [], journal: {} });

describe('session du jour et agrégations', () => {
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

  it('propose le diagnostic puis le test d’entrée et les étapes sur le chapitre actif', () => {
    const p = base();
    const s1 = construireSessionDuJour(p, carte, chapitres, diagnostic, new Date('2026-12-21T10:00:00Z'));
    expect(s1.diagnosticAFaire).toBe(true);
    expect(s1.nouveauContenu?.kind).toBe('entree');
    expect(s1.pratique?.kind).toBe('exercice');

    // Après test d'entrée non parfait -> propose la première étape du cours
    p.diagnostic = { date: '2026-12-21T11:00:00Z', dureeSecondes: 2000, score: 15, total: 25, reponses: {} };
    p.chapitres['va-discretes'] = {
      entree: { score: 3, total: 5, date: '2026-12-21T12:00:00Z', rates: ['e-geom'] },
      etapes: {},
      exercices: {},
      code: {},
    };
    const s2 = construireSessionDuJour(p, carte, chapitres, diagnostic, new Date('2026-12-21T12:30:00Z'));
    expect(s2.diagnosticAFaire).toBe(false);
    expect(s2.nouveauContenu?.kind).toBe('etape');
    if (s2.nouveauContenu?.kind === 'etape') expect(s2.nouveauContenu.etapeIndex).toBe(0);
  });
});
