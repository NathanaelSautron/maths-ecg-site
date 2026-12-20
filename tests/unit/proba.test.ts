import { describe, expect, it } from 'vitest';
import { binomPmf, geomPmf, moments, poissonPmf, quantile, uniformPmf } from '../../src/lib/proba';

const somme = (a: number[]) => a.reduce((x, y) => x + y, 0);

describe('lois discrètes', () => {
  it('binomiale : somme 1, moments np et np(1-p)', () => {
    const pmf = binomPmf(100, 0.02);
    expect(somme(pmf)).toBeCloseTo(1, 12);
    const m = moments(pmf.map((_, k) => k), pmf);
    expect(m.e).toBeCloseTo(2, 10);
    expect(m.v).toBeCloseTo(1.96, 10);
    expect(binomPmf(10, 0.3)[0]).toBeCloseTo(0.7 ** 10, 14);
  });
  it('seuil à 99 % du portefeuille de 100 prêts = 6 défauts', () => {
    const pmf = binomPmf(100, 0.02);
    expect(somme(pmf.slice(0, 6))).toBeCloseTo(0.98451, 4);
    expect(somme(pmf.slice(0, 7))).toBeCloseTo(0.99594, 4);
    expect(quantile(pmf, 0.99)).toBe(6);
  });
  it('Poisson et géométrique', () => {
    expect(somme(poissonPmf(4, 60))).toBeCloseTo(1, 12);
    expect(poissonPmf(1, 2)[2]).toBeCloseTo(Math.exp(-1) / 2, 14);
    const g = geomPmf(0.2, 400);
    expect(somme(g)).toBeCloseTo(1, 12);
    expect(moments(g.map((_, i) => i + 1), g).e).toBeCloseTo(5, 8);
  });
  it('uniforme sur [[0, 9]] : variance 8,25', () => {
    const u = uniformPmf(0, 9);
    expect(moments(u.map((_, i) => i), u).v).toBeCloseTo(8.25, 12);
  });
  it('cas limites p = 0, p = 1 et lambda = 0', () => {
    expect(binomPmf(3, 0)).toEqual([1, 0, 0, 0]);
    expect(binomPmf(3, 1)).toEqual([0, 0, 0, 1]);
    expect(poissonPmf(0, 3)).toEqual([1, 0, 0, 0]);
  });
});
