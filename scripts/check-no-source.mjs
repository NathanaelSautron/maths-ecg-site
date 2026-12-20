// Vérifie que rien de source/ ne se retrouve dans les builds (dist/ et dist-single/).
// 1. Aucun fichier PDF, tableur ou texte extrait (.pdf .xlsx .xls .txt issus de source/).
// 2. Aucun fichier identique (même empreinte SHA-256) à un fichier de source/.
// 3. Aucune suite de 12 mots consécutifs du texte des PDF de source/ dans le HTML, le JS ou le JSON du build.
// Usage : node scripts/check-no-source.mjs [dossier ...]   (par défaut dist dist-single)
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const racine = new URL('..', import.meta.url).pathname;
const SOURCE = join(racine, 'source');
const cibles = (process.argv.slice(2).length ? process.argv.slice(2) : ['dist', 'dist-single']).map((d) => join(racine, d));
const N = 12;

const fichiers = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? fichiers(join(dir, e.name)) : [join(dir, e.name)]));
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');
const mots = (t) =>
  t
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .split(/[^a-zà-öø-ÿœæ0-9]+/u)
    .filter((m) => m.length > 0);

const erreurs = [];

// 0. Aucun fichier suivi par git dans source/, ni aucun PDF ou tableur dans le dépôt.
try {
  const suivis = execFileSync('git', ['ls-files'], { cwd: racine, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean);
  for (const rel of suivis) {
    if (rel === 'source' || rel.startsWith('source/')) erreurs.push(`${rel} : fichier dans source/ suivi par git`);
    const ext = extname(rel).toLowerCase();
    if (['.pdf', '.xlsx', '.xls'].includes(ext)) erreurs.push(`${rel} : fichier ${ext} suivi par git`);
  }
} catch {
  /* hors dépôt git (ex. archive) */
}

const presentes = cibles.filter((c) => existsSync(c));
if (presentes.length === 0) {
  console.error('check-no-source : aucun dossier de build trouvé (lance vite build avant).');
  process.exit(1);
}

// Empreintes et texte de source/
const sources = existsSync(SOURCE) ? fichiers(SOURCE).filter((f) => statSync(f).size > 0) : [];
const empreintes = new Map(sources.map((f) => [sha(f), relative(racine, f)]));
const shingles = new Set();
for (const f of sources.filter((f) => extname(f).toLowerCase() === '.pdf')) {
  // Le texte extrait est mis en cache (hors du dépôt, dans node_modules/.cache) pour garder le contrôle rapide.
  const cache = join(racine, 'node_modules', '.cache', 'check-no-source', sha(f) + '.txt');
  let texte = '';
  if (existsSync(cache)) texte = readFileSync(cache, 'utf8');
  else {
    try {
      texte = execFileSync('pdftotext', ['-q', '-enc', 'UTF-8', f, '-'], { maxBuffer: 1 << 28 }).toString('utf8');
      mkdirSync(join(cache, '..'), { recursive: true });
      writeFileSync(cache, texte);
    } catch {
      console.warn(`check-no-source : texte illisible dans ${relative(racine, f)} (pdftotext absent) ; seul le contrôle d'empreinte s'applique.`);
      continue;
    }
  }
  const m = mots(texte);
  for (let i = 0; i + N <= m.length; i++) {
    const s = m.slice(i, i + N);
    // On ignore les suites presque sans lettres (tableaux, formules mal extraites) et les lignes de code Python,
    // que le programme officiel et le site partagent forcément (import numpy as np, ...).
    if (s.includes('import')) continue;
    if (s.filter((x) => /[a-zà-ÿ]{3,}/u.test(x)).length >= 8) shingles.add(s.join(' '));
  }
}

for (const cible of presentes) {
  for (const f of fichiers(cible)) {
    const rel = relative(racine, f);
    const ext = extname(f).toLowerCase();
    if (['.pdf', '.xlsx', '.xls', '.docx'].includes(ext)) erreurs.push(`${rel} : fichier ${ext} interdit dans le build`);
    const h = sha(f);
    if (empreintes.has(h)) erreurs.push(`${rel} : copie de ${empreintes.get(h)}`);
    if (['.html', '.js', '.json', '.css', '.txt', '.md'].includes(ext) && !rel.includes('/pyodide/')) {
      const m = mots(readFileSync(f, 'utf8'));
      const vus = new Set();
      for (let i = 0; i + N <= m.length; i++) {
        const s = m.slice(i, i + N).join(' ');
        if (shingles.has(s) && !vus.has(s)) {
          vus.add(s);
          if (vus.size <= 5) erreurs.push(`${rel} : texte repris de source/ : « ${s} »`);
        }
      }
    }
  }
}

if (erreurs.length) {
  console.error(`check-no-source : ${erreurs.length} problème(s)\n  ` + erreurs.join('\n  '));
  process.exit(1);
}
console.log(
  `check-no-source : OK (${presentes.map((c) => relative(racine, c)).join(', ')} ; ${sources.length} fichiers de source/, ${shingles.size} suites de ${N} mots contrôlées).`,
);
