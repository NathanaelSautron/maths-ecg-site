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
  it('persiste dans localStorage et relit au chargement', async () => {
    const s = await import('../../src/store/progress');
    s.ajouterMinutes(7, '2026-12-22');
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
  it('enregistre diagnostic, budget hebdo et actions du carnet (et reste rétrocompatible v1)', async () => {
    const s = await import('../../src/store/progress');
    const ancienV1 = JSON.stringify({ version: 1, chapitres: {}, cartes: {}, carnet: [], journal: { '2026-12-21': 15 } });
    expect(s.importer(ancienV1)).toBeNull();
    expect(s.getProgress().journal['2026-12-21']).toBe(15);

    s.enregistrerDiagnostic({ date: '2026-12-21T09:00:00Z', dureeSecondes: 1800, score: 18, total: 25, reponses: { 'diag-suites': true } });
    s.majHeuresSemaine(12);
    s.ajouterCarnet({ chapitre: 'va-discretes', exercice: 'ex-1', types: ['calcul'], date: '2026-12-21T10:00:00Z', retour: '2026-12-24T10:00:00Z' });
    s.reporterCarnet('va-discretes', 'ex-1', 5, new Date('2026-12-24T00:00:00Z'));
    expect(s.getProgress().carnet[0].retour.startsWith('2026-12-29')).toBe(true);
    s.resoudreCarnet('va-discretes', 'ex-1');
    expect(s.getProgress().carnet[0].resolu).toBe(true);
    s.rouvrirCarnet('va-discretes', 'ex-1', '2026-12-25T00:00:00Z');
    expect(s.getProgress().carnet[0].resolu).toBe(false);
    expect(s.getProgress().diagnostic?.score).toBe(18);
    expect(s.getProgress().heuresSemaine).toBe(12);
  });
});
