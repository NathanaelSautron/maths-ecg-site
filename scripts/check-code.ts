// Exécute réellement chaque bloc de code du contenu :
// - Python : la solution puis le test (assertions) avec CPython, matplotlib en mode Agg ;
//   on vérifie aussi que le code à compléter s'exécute sans erreur de syntaxe (compile()).
// - SQL : la solution avec sql.js sur les données du test, comparée au résultat attendu.
// Les blocs Python des corrections d'exercices (```python) sont aussi compilés.
// Usage : tsx scripts/check-code.ts   (après npm run content)
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import initSqlJs from 'sql.js';

type Bloc = { id: string; langage: 'python' | 'sql'; code: string; solution: string; test?: string; attendu?: unknown[][] };
type Ch = { meta: { id: string }; code: Bloc[]; exercices: { id: string; correction: { src: string } }[] };

const racine = join(import.meta.dirname, '..');
const data = JSON.parse(readFileSync(join(racine, 'src/generated/content.json'), 'utf8')) as { chapitres: Ch[] };

const python = (src: string) =>
  spawnSync('python3', ['-I', '-c', src], { encoding: 'utf8', env: { ...process.env, MPLBACKEND: 'Agg', PYTHONHASHSEED: '0' }, timeout: 120_000 });

const erreurs: string[] = [];
let n = 0;
const SQL = await initSqlJs();

for (const ch of data.chapitres) {
  for (const b of ch.code) {
    const nom = `${ch.meta.id}/${b.id}`;
    n++;
    if (b.langage === 'python') {
      const prog = `${b.solution}\n\n# --- test ---\n${b.test ?? ''}\n`;
      const r = python(prog);
      if (r.status !== 0) erreurs.push(`${nom} : la solution ou son test échoue\n${(r.stderr || r.error?.message || '').trim().split('\n').slice(-6).join('\n')}`);
      const c = python(`compile(${JSON.stringify(b.code)}, '<code>', 'exec')`);
      if (c.status !== 0) erreurs.push(`${nom} : le code à compléter ne compile pas\n${c.stderr.trim().split('\n').slice(-3).join('\n')}`);
    } else {
      try {
        const db = new SQL.Database();
        if (b.test) db.run(b.test);
        const res = db.exec(b.solution);
        const lignes = res.length ? res[res.length - 1].values : [];
        if (b.attendu && JSON.stringify(lignes) !== JSON.stringify(b.attendu))
          erreurs.push(`${nom} : résultat SQL ${JSON.stringify(lignes)} ≠ attendu ${JSON.stringify(b.attendu)}`);
        db.close();
      } catch (e) {
        erreurs.push(`${nom} : erreur SQL ${(e as Error).message}`);
      }
    }
  }
  for (const x of ch.exercices) {
    for (const m of x.correction.src.matchAll(/```python\n([\s\S]*?)```/g)) {
      n++;
      const code = m[1];
      const r = python(`compile(${JSON.stringify(code)}, '<correction>', 'exec')`);
      if (r.status !== 0) erreurs.push(`${ch.meta.id}/${x.id} : le code de la correction ne compile pas\n${r.stderr.trim()}`);
    }
  }
}

if (erreurs.length) {
  console.error(`check-code : ${erreurs.length} échec(s)\n` + erreurs.join('\n\n'));
  process.exit(1);
}
console.log(`check-code : OK (${n} blocs exécutés ou compilés).`);
