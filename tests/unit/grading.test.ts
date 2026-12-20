import { describe, expect, it } from 'vitest';
import { corriger, parseNombre } from '../../src/lib/grading';
import type { Question } from '../../src/content/schema';

const r = (s: string) => ({ src: s, html: s });

describe('parseNombre', () => {
  it('lit la virgule, le point, les fractions et les puissances', () => {
    expect(parseNombre('0,25')).toBe(0.25);
    expect(parseNombre(' 0.25 ')).toBe(0.25);
    expect(parseNombre('1/4')).toBe(0.25);
    expect(parseNombre('-3')).toBe(-3);
    expect(parseNombre('2e-3')).toBe(0.002);
    expect(parseNombre('1 000')).toBe(1000);
  });
  it('refuse le reste', () => {
    expect(parseNombre('')).toBeNull();
    expect(parseNombre('abc')).toBeNull();
    expect(parseNombre('1/0')).toBeNull();
    expect(parseNombre('1,2,3')).toBeNull();
  });
});

describe('corriger', () => {
  const num: Question = { id: 'n', type: 'numerique', enonce: r(''), explication: r(''), reponse: 2, tolerance: 0 };
  const qcm: Question = { id: 'q', type: 'qcm', enonce: r(''), explication: r(''), choix: [r('a'), r('b'), r('c')], reponses: [0, 2] };
  const vf: Question = { id: 'v', type: 'vraifaux', enonce: r(''), explication: r(''), reponse: false };
  it('numérique : valeur exacte, tolérance', () => {
    expect(corriger(num, { valeur: '2' })).toBe(true);
    expect(corriger(num, { valeur: '4/2' })).toBe(true);
    expect(corriger(num, { valeur: '1,75' })).toBe(false);
    expect(corriger({ ...num, tolerance: 0.01 }, { valeur: '2,009' })).toBe(true);
    expect(corriger({ ...num, tolerance: 0.01 }, { valeur: '2,02' })).toBe(false);
  });
  it('QCM : il faut toutes les bonnes réponses et seulement elles', () => {
    expect(corriger(qcm, { choix: [2, 0] })).toBe(true);
    expect(corriger(qcm, { choix: [0] })).toBe(false);
    expect(corriger(qcm, { choix: [0, 1, 2] })).toBe(false);
  });
  it('vrai/faux', () => {
    expect(corriger(vf, { bool: false })).toBe(true);
    expect(corriger(vf, { bool: true })).toBe(false);
    expect(corriger(vf, {})).toBe(false);
  });
});
