import { describe, expect, it } from 'vitest';
import { carte, chapitres, diagnostic } from '../../src/data';
import { corriger, type Reponse } from '../../src/lib/grading';
import type { Question } from '../../src/content/schema';

const bonne = (q: Question): Reponse =>
  q.type === 'qcm' ? { choix: q.reponses } : q.type === 'numerique' ? { valeur: String(q.reponse) } : { bool: q.reponse };

describe('contenu compilé', () => {
  it('chaque chapitre rédigé est dans la carte', () => {
    expect(chapitres.length).toBeGreaterThan(0);
    for (const c of chapitres) expect(carte.chapitres.some((x) => x.id === c.meta.id)).toBe(true);
  });
  it('la réponse attendue de chaque question est acceptée par le correcteur', () => {
    for (const c of chapitres)
      for (const q of [...c.entree, ...c.etapes.map((e) => e.question), ...c.sortie]) expect(corriger(q, bonne(q)), `${c.meta.id}/${q.id}`).toBe(true);
    for (const q of diagnostic.questions) expect(corriger(q, bonne(q)), `diagnostic/${q.id}`).toBe(true);
  });
  it('identifiants de flashcards uniques sur tout le site', () => {
    const ids = chapitres.flatMap((c) => c.flashcards.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('le diagnostic couvre tous les chapitres du programme et rend les formules', () => {
    expect(diagnostic.questions.length).toBeGreaterThanOrEqual(24);
    for (const q of diagnostic.questions) {
      expect(carte.chapitres.some((c) => c.id === q.chapitre), q.id).toBe(true);
      expect(q.enonce.html, q.id).not.toMatch(/(^|[^\\])\$/);
      expect(q.explication.html, q.id).not.toMatch(/(^|[^\\])\$/);
    }
  });
  it('les formules sont rendues (aucun dollar résiduel dans le HTML)', () => {
    const json = JSON.stringify(chapitres);
    expect(json).toContain('class=\\"katex');
    for (const c of chapitres)
      for (const e of c.etapes) for (const champ of [e.intuition, e.exemple, e.enonce, e.piege]) expect(champ.html, `${c.meta.id}/${e.id}`).not.toMatch(/(^|[^\\])\$/);
  });
});
