/**
 * Valide le contenu (Zod + compilation KaTeX) et produit src/generated/content.json.
 *   npx tsx scripts/build-content.ts              → valide tout et écrit le JSON
 *   npx tsx scripts/build-content.ts --check <f>  → valide seulement le chapitre contenant <f> (hook PostToolUse)
 */
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { parse } from 'yaml';
import { CarteSchema, ChapitreSchema, DiagnosticSchema, type Carte, type Chapitre, type ChapitreIndex, type Diagnostic } from '../src/content/schema';
import { auProgramme } from '../src/lib/programme';
import { VIZ_IDS } from '../src/viz/ids';

const ROOT = resolve(import.meta.dirname, '..');
const CONTENT = join(ROOT, 'content');
const FILES = ['chapitre', 'cours', 'exercices', 'code', 'pont', 'flashcards', 'tests', 'synthese'] as const;

function readYaml(path: string): unknown {
  try {
    return parse(readFileSync(path, 'utf8'));
  } catch (e) {
    throw new Error(`${relative(ROOT, path)} : YAML invalide\n${(e as Error).message}`);
  }
}

function formatIssues(file: string, issues: { path: PropertyKey[]; message: string }[]): string {
  return issues.map((i) => `  ${file} › ${i.path.map(String).join('.') || '(racine)'} : ${i.message}`).join('\n');
}

export function loadCarte(): Carte {
  const r = CarteSchema.safeParse(readYaml(join(CONTENT, 'carte.yaml')));
  if (!r.success) throw new Error('content/carte.yaml invalide\n' + formatIssues('carte.yaml', r.error.issues));
  const modIds = new Set<string>();
  const chapIds = new Set<string>();
  const errs: string[] = [];
  for (const m of r.data.modules) {
    if (modIds.has(m.id)) errs.push(`  carte.yaml › module en double : ${m.id}`);
    modIds.add(m.id);
  }
  for (const c of r.data.chapitres) {
    if (chapIds.has(c.id)) errs.push(`  carte.yaml › chapitre en double : ${c.id}`);
    chapIds.add(c.id);
    if (!modIds.has(c.module)) errs.push(`  carte.yaml › ${c.id} : module inconnu ${c.module}`);
  }
  for (const c of r.data.chapitres)
    for (const p of c.prerequis) if (!chapIds.has(p)) errs.push(`  carte.yaml › ${c.id} : prérequis inconnu ${p}`);
  if (errs.length) throw new Error('content/carte.yaml incohérente\n' + errs.join('\n'));
  return r.data;
}

export function loadDiagnostic(carte: Carte): Diagnostic {
  const r = DiagnosticSchema.safeParse(readYaml(join(CONTENT, 'diagnostic.yaml')));
  if (!r.success) throw new Error('content/diagnostic.yaml invalide\n' + formatIssues('diagnostic.yaml', r.error.issues));
  const known = new Set(carte.chapitres.map((c) => c.id));
  const errs: string[] = [];
  for (const q of r.data.questions)
    if (!known.has(q.chapitre)) errs.push(`  diagnostic.yaml › ${q.id} : chapitre inconnu ${q.chapitre}`);
  if (errs.length) throw new Error('content/diagnostic.yaml incohérent\n' + errs.join('\n'));
  return r.data;
}

export function loadChapitre(dir: string, carte: Carte): Chapitre {
  const id = dir.split(sep).pop()!;
  const raw: Record<string, unknown> = {};
  for (const f of FILES) {
    const p = join(dir, `${f}.yaml`);
    if (!existsSync(p)) {
      if (f === 'code') continue;
      throw new Error(`content/${id}/${f}.yaml manquant`);
    }
    const data = readYaml(p);
    if (f === 'chapitre') raw.meta = data;
    else if (f === 'synthese') raw.synthese = data;
    else Object.assign(raw, data as object);
  }
  const r = ChapitreSchema.safeParse(raw);
  if (!r.success) throw new Error(`content/${id} invalide\n` + formatIssues(id, r.error.issues));
  const c = r.data;
  const errs: string[] = [];
  if (c.meta.id !== id) errs.push(`  ${id} › meta.id (${c.meta.id}) ≠ nom du dossier`);
  const prevu = carte.chapitres.find((x) => x.id === id);
  if (!prevu) errs.push(`  ${id} : absent de carte.yaml`);
  if (prevu && auProgramme(prevu.tags) !== c.meta.programme.semestres.length > 0)
    errs.push(`  ${id} › programme.semestres : à remplir si le chapitre est au programme, à omettre sinon`);
  const known = new Set(carte.chapitres.map((x) => x.id));
  for (const p of c.meta.prerequis) if (!known.has(p)) errs.push(`  ${id} › prérequis inconnu ${p}`);
  for (const v of c.meta.visualisations)
    if (!VIZ_IDS.includes(v.id as (typeof VIZ_IDS)[number])) errs.push(`  ${id} › visualisation non enregistrée dans src/viz/ids.ts : ${v.id}`);
  if (errs.length) throw new Error(`content/${id} incohérent\n` + errs.join('\n'));
  return c;
}

function chapterDirs(): string[] {
  return readdirSync(CONTENT)
    .map((d) => join(CONTENT, d))
    .filter((d) => statSync(d).isDirectory() && existsSync(join(d, 'chapitre.yaml')));
}

/** Ce dont les pages générales ont besoin (titres, identifiants, paliers), sans les textes rendus. */
function versIndex(c: Chapitre): ChapitreIndex {
  return {
    meta: { id: c.meta.id, numero: c.meta.numero, titre: c.meta.titre },
    etapes: c.etapes.map(({ id, titre }) => ({ id, titre })),
    exercices: c.exercices.map(({ id, titre, palier, minutes }) => ({ id, titre, palier, minutes })),
    code: c.code.map(({ id, titre }) => ({ id, titre })),
    flashcards: c.flashcards.map(({ id, type }) => ({ id, type })),
  };
}

function main() {
  const args = process.argv.slice(2);
  const carte = loadCarte();
  if (args[0] === '--check') {
    const target = resolve(args[1] ?? '');
    const rel = relative(CONTENT, target);
    if (rel.startsWith('..')) return;
    const top = rel.split(sep)[0];
    if (top === 'carte.yaml' || !top) return console.log('carte.yaml valide');
    if (top === 'diagnostic.yaml') {
      loadDiagnostic(carte);
      return console.log('diagnostic.yaml valide (schéma + KaTeX)');
    }
    const dir = join(CONTENT, top);
    if (!existsSync(join(dir, 'chapitre.yaml'))) return console.log(`content/${top} : chapitre.yaml absent, validation reportée`);
    loadChapitre(dir, carte);
    return console.log(`content/${top} valide (schéma + KaTeX)`);
  }
  const diagnostic = loadDiagnostic(carte);
  const ordre = new Map(carte.chapitres.map((c, i) => [c.id, i]));
  const chapitres = chapterDirs()
    .map((d) => loadChapitre(d, carte))
    .sort((a, b) => (ordre.get(a.meta.id) ?? 999) - (ordre.get(b.meta.id) ?? 999));
  const out = join(ROOT, 'src', 'generated');
  mkdirSync(out, { recursive: true });
  // Contenu complet : tests, contrôle du code et fichier unique.
  writeFileSync(join(out, 'content.json'), JSON.stringify({ carte, chapitres, diagnostic }));
  // Site GitHub Pages : un index léger chargé d'emblée, puis un fichier par chapitre chargé à la demande.
  writeFileSync(join(out, 'index.json'), JSON.stringify({ carte, chapitres: chapitres.map(versIndex), diagnostic }));
  writeFileSync(join(out, 'flashcards.json'), JSON.stringify(chapitres.map((c) => ({ id: c.meta.id, flashcards: c.flashcards }))));
  writeFileSync(join(out, 'syntheses.json'), JSON.stringify(chapitres.map((c) => ({ id: c.meta.id, synthese: c.synthese }))));
  const parChapitre = join(out, 'chapitres');
  rmSync(parChapitre, { recursive: true, force: true });
  mkdirSync(parChapitre);
  for (const c of chapitres) writeFileSync(join(parChapitre, `${c.meta.id}.json`), JSON.stringify(c));
  console.log(`Contenu valide : ${chapitres.length} chapitre(s) rédigé(s) sur ${carte.chapitres.length} (${carte.modules.length} modules), diagnostic (${diagnostic.questions.length} questions).`);
}

try {
  main();
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
