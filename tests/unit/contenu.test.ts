import { describe, expect, it } from 'vitest';
import { carte, chapitres } from '../../src/data';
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
  });
  it('identifiants de flashcards uniques sur tout le site', () => {
    const ids = chapitres.flatMap((c) => c.flashcards.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('les formules sont rendues (aucun dollar résiduel dans le HTML)', () => {
    const json = JSON.stringify(chapitres);
    expect(json).toContain('class=\\"katex');
    for (const c of chapitres)
      for (const e of c.etapes) for (const champ of [e.intuition, e.exemple, e.enonce, e.piege]) expect(champ.html, `${c.meta.id}/${e.id}`).not.toMatch(/(^|[^\\])\$/);
  });
});
