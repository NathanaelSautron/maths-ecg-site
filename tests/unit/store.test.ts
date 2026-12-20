import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  localStorage.clear();
  vi.resetModules();
});

describe('sauvegarde', () => {
  it('export puis import restitue le même état', async () => {
    const s = await import('../../src/store/progress');
    s.majChapitre('va-discretes', (c) => ({ ...c, etapes: { ...c.etapes, loi: true } }));
    s.ajouterMinutes(12, '2026-12-21');
    s.ajouterCarnet({ chapitre: 'va-discretes', exercice: 'ex-de-gain', types: ['calcul'], date: '2026-12-21T10:00:00Z', retour: '2026-12-24T10:00:00Z' });
    const json = s.exporter();
    s.reinitialiser();
    expect(s.getProgress().chapitres).toEqual({});
    expect(s.importer(json)).toBeNull();
    const p = s.getProgress();
    expect(p.chapitres['va-discretes'].etapes.loi).toBe(true);
    expect(p.journal['2026-12-21']).toBe(12);
    expect(p.carnet).toHaveLength(1);
    expect(p.dernierExport).toBeDefined();
  });

  it('refuse un fichier invalide sans écraser les données', async () => {
    const s = await import('../../src/store/progress');
    s.ajouterMinutes(5, '2026-12-21');
    expect(s.importer('pas du json')).toMatch(/JSON/);
    expect(s.importer(JSON.stringify({ version: 2 }))).toMatch(/non reconnue/);
    expect(s.getProgress().journal['2026-12-21']).toBe(5);
  });

  it('persiste dans localStorage sous mecg_progress_v1 et relit au chargement', async () => {
    const s = await import('../../src/store/progress');
    expect(s.STORAGE_KEY).toBe('mecg_progress_v1');
    s.ajouterMinutes(7, '2026-12-22');
    expect(localStorage.getItem('mecg_progress_v1')).toContain('2026-12-22');
    vi.resetModules();
    const s2 = await import('../../src/store/progress');
    expect(s2.getProgress().journal['2026-12-22']).toBe(7);
  });

  it('rappel d’export après 7 jours', async () => {
    const { exportEnRetard } = await import('../../src/store/progress');
    const base = { version: 1 as const, chapitres: {}, cartes: {}, carnet: [], journal: {} };
    expect(exportEnRetard(base)).toBe(false);
    const avec = { ...base, chapitres: { x: { etapes: {}, exercices: {}, code: {} } } };
    expect(exportEnRetard(avec)).toBe(true);
    const now = new Date('2026-12-30T00:00:00Z');
    expect(exportEnRetard({ ...avec, dernierExport: '2026-12-25T00:00:00Z' }, now)).toBe(false);
    expect(exportEnRetard({ ...avec, dernierExport: '2026-12-20T00:00:00Z' }, now)).toBe(true);
  });

  it('importe une ancienne sauvegarde JSON v1 complète (avec heuresSemaine) sans perte', async () => {
    const ancienneSauvegarde = {
      version: 1,
      heuresSemaine: 12,
      dernierExport: '2026-12-22T10:00:00Z',
      chapitres: {
        'va-discretes': {
          entree: { score: 4, total: 5, date: '2026-12-21T09:00:00Z', rates: ['e-geom'] },
          etapes: { loi: true, esperance: true },
          exercices: {
            'ex-de-gain': { points: 3, max: 4, coches: [0, 1, 2], indices: 1, erreurs: ['calcul'], date: '2026-12-21T10:00:00Z' },
          },
          code: { 'simu-binomiale': true },
          sortie: { score: 9, total: 10, date: '2026-12-22T09:00:00Z', rates: [] },
        },
      },
      cartes: {
        'fc-bernoulli': {
          due: '2026-12-25T10:00:00Z',
          stability: 2.5,
          difficulty: 5,
          elapsed_days: 1,
          scheduled_days: 3,
          reps: 2,
          lapses: 0,
          learning_steps: 0,
          state: 2,
          last_review: '2026-12-22T10:00:00Z',
        },
      },
      carnet: [
        { chapitre: 'va-discretes', exercice: 'ex-de-gain', types: ['calcul'], date: '2026-12-21T10:00:00Z', retour: '2026-12-24T10:00:00Z', resolu: false },
      ],
      journal: { '2026-12-21': 45, '2026-12-22': 30 },
      diagnostic: {
        date: '2026-12-21T08:00:00Z',
        dureeSecondes: 1800,
        score: 18,
        total: 25,
        reponses: { 'diag-suites': true, 'diag-matrices': false },
      },
    };

    const s = await import('../../src/store/progress');
    expect(s.importer(JSON.stringify(ancienneSauvegarde))).toBeNull();
    const p = s.getProgress();
    expect(p.chapitres['va-discretes'].sortie?.score).toBe(9);
    expect(p.chapitres['va-discretes'].exercices['ex-de-gain'].points).toBe(3);
    expect(p.cartes['fc-bernoulli'].reps).toBe(2);
    expect(p.carnet).toHaveLength(1);
    expect(p.journal['2026-12-21']).toBe(45);
    expect(p.diagnostic?.score).toBe(18);
    expect(p.dernierExport).toBe('2026-12-22T10:00:00Z');

    // Relit aussi un ancien localStorage brut sous mecg_progress_v1
    localStorage.setItem('mecg_progress_v1', JSON.stringify(ancienneSauvegarde));
    vi.resetModules();
    const s2 = await import('../../src/store/progress');
    expect(s2.getProgress().chapitres['va-discretes'].etapes.loi).toBe(true);
    expect(s2.getProgress().diagnostic?.score).toBe(18);
  });

  it('enregistre diagnostic et actions du carnet', async () => {
    const s = await import('../../src/store/progress');
    s.enregistrerDiagnostic({ date: '2026-12-21T09:00:00Z', dureeSecondes: 1800, score: 18, total: 25, reponses: { 'diag-suites': true } });
    s.ajouterCarnet({ chapitre: 'va-discretes', exercice: 'ex-1', types: ['calcul'], date: '2026-12-21T10:00:00Z', retour: '2026-12-24T10:00:00Z' });
    s.reporterCarnet('va-discretes', 'ex-1', 5, new Date('2026-12-24T00:00:00Z'));
    expect(s.getProgress().carnet[0].retour.startsWith('2026-12-29')).toBe(true);
    s.resoudreCarnet('va-discretes', 'ex-1');
    expect(s.getProgress().carnet[0].resolu).toBe(true);
    s.rouvrirCarnet('va-discretes', 'ex-1', '2026-12-25T00:00:00Z');
    expect(s.getProgress().carnet[0].resolu).toBe(false);
    expect(s.getProgress().diagnostic?.score).toBe(18);
  });
});
