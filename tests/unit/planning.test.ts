import { describe, expect, it } from 'vitest';
import { carte, diagnostic } from '../../src/data';
import { calculerPlanning, heuresRestantesChapitre, semaineCourante, statutDiagnosticChapitre } from '../../src/lib/planning';
import type { Progress } from '../../src/store/progress';

const base = (): Progress => ({ version: 1, chapitres: {}, cartes: {}, carnet: [], journal: {} });

describe('planning recalculé', () => {
  it('borne la semaine courante entre 1 et 10', () => {
    expect(semaineCourante(new Date('2026-12-15T12:00:00'))).toBe(1);
    expect(semaineCourante(new Date('2026-12-21T12:00:00'))).toBe(1);
    expect(semaineCourante(new Date('2026-12-28T12:00:00'))).toBe(2);
    expect(semaineCourante(new Date('2027-03-10T12:00:00'))).toBe(10);
  });

  it('conserve le planning initial tant qu’il n’y a ni diagnostic ni progression', () => {
    const res = calculerPlanning(base(), carte, diagnostic, new Date('2026-12-21T10:00:00'));
    expect(res.recalcule).toBe(false);
    expect(res.heuresEconomisees).toBe(0);
    for (const c of res.chapitres) {
      expect(c.semaineCalculee).toBe(c.semaine);
    }
  });

  it('allège les heures des chapitres acquis au diagnostic ou 5/5 en entrée', () => {
    const p = base();
    const reponses: Record<string, boolean> = {};
    for (const q of diagnostic.questions) reponses[q.id] = q.chapitre === 'suites' || q.chapitre === 'raisonnement';
    p.diagnostic = { date: '2026-12-21T10:00:00Z', dureeSecondes: 2400, score: 2, total: diagnostic.questions.length, reponses };
    p.chapitres['va-discretes'] = {
      entree: { score: 5, total: 5, date: '2026-12-21T11:00:00Z', rates: [] },
      etapes: {},
      exercices: {},
      code: {},
    };

    expect(statutDiagnosticChapitre(p, diagnostic, 'suites')?.statut).toBe('acquis');
    expect(statutDiagnosticChapitre(p, diagnostic, 'markov')?.statut).toBe('a-travailler');

    const chSuites = carte.chapitres.find((c) => c.id === 'suites')!;
    const hSuites = heuresRestantesChapitre(p, diagnostic, chSuites);
    expect(hSuites.heures).toBeLessThan(chSuites.heures);
    expect(hSuites.economie).toBeGreaterThan(0);

    const chVad = carte.chapitres.find((c) => c.id === 'va-discretes')!;
    const hVad = heuresRestantesChapitre(p, diagnostic, chVad);
    expect(hVad.economie).toBe(1.5); // 3,5 h -> cible 2 h après 5/5 en entrée
    expect(hVad.heures).toBe(1.5); // avancement 1/3 déjà fait (test d'entrée) -> 1,5 h restantes

    const plan = calculerPlanning(p, carte, diagnostic, new Date('2026-12-21T12:00:00'));
    expect(plan.recalcule).toBe(true);
    expect(plan.heuresEconomisees).toBeGreaterThan(0);
  });

  it('respecte toujours l’ordre des prérequis lors du recalcul', () => {
    const p = base();
    p.heuresSemaine = 12;
    p.chapitres['va-discretes'] = {
      sortie: { score: 11, total: 12, date: '2026-12-22T10:00:00Z', rates: [] },
      etapes: {},
      exercices: {},
      code: {},
    };
    const plan = calculerPlanning(p, carte, diagnostic, new Date('2026-12-28T12:00:00'));
    const semParId = new Map(plan.chapitres.map((c) => [c.id, c.semaineCalculee]));
    for (const c of plan.chapitres) {
      if (c.valide) continue;
      for (const pr of c.prerequis) {
        const sPr = semParId.get(pr)!;
        expect(sPr, `${pr} avant ${c.id}`).toBeLessThanOrEqual(c.semaineCalculee);
      }
    }
  });
});
