import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { carte, chapitres as index, diagnostic } from '../../src/data';
import { corriger, type Reponse } from '../../src/lib/grading';
import { auProgramme, repereProgramme } from '../../src/lib/programme';
import type { Chapitre, Question } from '../../src/content/schema';

const lire = (f: string) => JSON.parse(readFileSync(`src/generated/${f}.json`, 'utf8'));
const chapitres: Chapitre[] = lire('content').chapitres;

const bonne = (q: Question): Reponse =>
  q.type === 'qcm' ? { choix: q.reponses } : q.type === 'numerique' ? { valeur: String(q.reponse) } : { bool: q.reponse };

describe('contenu compilé', () => {
  it('les fichiers chargés à la demande correspondent au contenu complet, dans le même ordre', () => {
    const ids = chapitres.map((c) => c.meta.id);
    expect(index.map((c) => c.meta.id)).toEqual(ids);
    expect(lire('flashcards')).toEqual(chapitres.map((c) => ({ id: c.meta.id, flashcards: c.flashcards })));
    expect(lire('syntheses')).toEqual(chapitres.map((c) => ({ id: c.meta.id, synthese: c.synthese })));
    for (const c of chapitres) expect(lire(`chapitres/${c.meta.id}`)).toEqual(c);
  });

  it('les titres sont du texte simple : une formule entre $ s’y afficherait telle quelle', () => {
    const titres: string[] = [];
    const parcourir = (x: unknown): void => {
      if (Array.isArray(x)) x.forEach(parcourir);
      else if (x && typeof x === 'object')
        for (const [k, v] of Object.entries(x)) {
          if (k === 'titre' && typeof v === 'string') titres.push(v);
          else parcourir(v);
        }
    };
    parcourir(chapitres);
    expect(titres.length).toBeGreaterThan(500);
    expect(titres.filter((t) => /[$\\]/.test(t))).toEqual([]);
  });

  it('des semestres sont annoncés seulement pour les chapitres au programme', () => {
    for (const c of chapitres) {
      const { tags } = carte.chapitres.find((x) => x.id === c.meta.id)!;
      expect(c.meta.programme.semestres.length > 0, c.meta.id).toBe(auProgramme(tags));
    }
    expect(repereProgramme(['approfondies', 'finance'], [2, 3, 4])).toBe('Maths approfondies, semestres 2, 3 et 4 :');
    expect(repereProgramme(['au-dela', 'finance'], [])).toBe('Chapitre au-delà du programme ECG. Contenu :');
  });

  it('la carte contient les 10 modules et 50 chapitres avec sommaires, étiquettes et prérequis valides', () => {
    expect(carte.modules).toHaveLength(10);
    expect(carte.chapitres).toHaveLength(50);
    const modIds = new Set(carte.modules.map((m) => m.id));
    const chapIds = new Set(carte.chapitres.map((c) => c.id));
    for (const c of carte.chapitres) {
      expect(modIds.has(c.module), c.id).toBe(true);
      expect(c.tags.length, c.id).toBeGreaterThan(0);
      expect(c.sommaire.length, c.id).toBeGreaterThanOrEqual(2);
      for (const pr of c.prerequis) expect(chapIds.has(pr), `${c.id} -> ${pr}`).toBe(true);
    }
  });

  it('chaque chapitre rédigé est dans la carte et possède une fiche de synthèse', () => {
    expect(chapitres.length).toBeGreaterThan(0);
    for (const c of chapitres) {
      expect(carte.chapitres.some((x) => x.id === c.meta.id)).toBe(true);
      expect(c.synthese.sections.length, `${c.meta.id}/synthese`).toBeGreaterThan(0);
    }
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

  it('le diagnostic renvoie uniquement à des chapitres de la carte et rend les formules', () => {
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
    for (const c of chapitres) {
      for (const e of c.etapes) for (const champ of [e.intuition, e.exemple, e.enonce, e.piege]) expect(champ.html, `${c.meta.id}/${e.id}`).not.toMatch(/(^|[^\\])\$/);
      for (const s of c.synthese.sections) expect(s.contenu.html, `${c.meta.id}/synthese/${s.titre}`).not.toMatch(/(^|[^\\])\$/);
    }
  });

  it('aucune mention de planning, de semaine ou du 28 février dans le contenu compilé', () => {
    const brut = JSON.stringify({ carte, diagnostic });
    expect(brut).not.toMatch(/planning|28 février|compte à rebours|heuresSemaine/i);
  });
});
