// Parcours de bout en bout dans Chromium (Playwright), sur le build dist/ servi par vite preview,
// puis sur le fichier unique dist-single/index.html ouvert en file://.
// Usage : npm run build && npm run build:single && npm run e2e     (option --screens pour garder des captures)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
let playwright;
try {
  playwright = require('playwright');
} catch {
  playwright = require('/opt/node-tools/node_modules/playwright');
}
const racine = join(import.meta.dirname, '..', '..');
const SCREENS = process.argv.includes('--screens') ? join(racine, 'test-results') : null;
if (SCREENS) mkdirSync(SCREENS, { recursive: true });
const { chapitres, diagnostic } = JSON.parse(readFileSync(join(racine, 'src/generated/content.json'), 'utf8'));
const ch = chapitres.find((c) => c.meta.id === 'va-discretes');
const PORT = 4179;
const BASE = `http://localhost:${PORT}/`;

let ok = 0;
const echecs = [];
async function etape(nom, f) {
  try {
    await f();
    ok++;
    console.log(`  ✓ ${nom}`);
  } catch (e) {
    echecs.push(nom);
    console.log(`  ✗ ${nom}\n    ${String(e.message).split('\n').slice(0, 4).join('\n    ')}`);
  }
}
const attendre = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

async function repondre(page, q, juste = true) {
  const bloc = page.locator(`[data-question="${q.id}"]`);
  if (q.type === 'qcm') {
    const idx = juste ? q.reponses : [q.reponses[0] === 0 ? 1 : 0];
    for (const i of idx) await bloc.locator('.choice').nth(i).click();
  } else if (q.type === 'numerique') {
    await bloc.locator('input').fill(juste ? String(q.reponse).replace('.', ',') : String(q.reponse + 1000));
  } else {
    await bloc.getByRole('button', { name: (juste ? q.reponse : !q.reponse) ? 'Vrai' : 'Faux', exact: true }).click();
  }
  await bloc.getByRole('button', { name: 'Valider' }).click();
}

// ---------- serveur ----------
const serveur = spawn(process.execPath, [join(racine, 'node_modules/vite/bin/vite.js'), 'preview', '--port', String(PORT), '--strictPort'], { cwd: racine, stdio: 'pipe' });
await new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error('vite preview ne démarre pas')), 30000);
  serveur.stdout.on('data', (d) => String(d).includes(String(PORT)) && (clearTimeout(t), res()));
});

const navigateur = await playwright.chromium.launch();
const erreursConsole = [];
try {
  const ctx = await navigateur.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on('console', (m) => m.type() === 'error' && erreursConsole.push(m.text()));
  page.on('pageerror', (e) => erreursConsole.push(String(e)));

  console.log('Site (dist/ via vite preview)');
  await etape('accueil : Reprendre, Révisions dues et Explorer le programme', async () => {
    await page.goto(BASE);
    await page.getByRole('heading', { level: 1, name: /^Accueil$/ }).waitFor();
    attendre((await page.locator('.session-step').count()) === 3, '3 blocs accueil');
    await page.getByText('Reprendre', { exact: true }).waitFor();
    await page.getByText('Révisions dues', { exact: true }).waitFor();
    await page.getByText('Explorer le programme', { exact: true }).waitFor();
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'accueil.png') });
  });
  await etape('diagnostic : 25 questions, enregistrement et conseils de notions à revoir', async () => {
    await page.goto(BASE + '#/diagnostic');
    await page.getByRole('button', { name: /Commencer le diagnostic/ }).click();
    for (const [idx, q] of diagnostic.questions.entries()) await repondre(page, q, idx % 5 !== 0);
    await page.getByRole('button', { name: /Terminer le diagnostic/ }).click();
    await page.getByText(/Diagnostic enregistré : 20\/25/).waitFor();
    await page.getByRole('button', { name: 'Voir le bilan par thème' }).click();
    await page.getByText('Notions conseillées à revoir').waitFor();
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'diagnostic.png') });
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mecg_progress_v1')));
    attendre(p.diagnostic && p.diagnostic.score === 20, 'diagnostic non enregistré');
  });
  await etape('chapitres socles : les 4 autres chapitres affichent cours KaTeX et visualisation SVG', async () => {
    for (const id of ['raisonnement', 'polynomes', 'suites', 'matrices']) {
      await page.goto(BASE + `#/chapitre/${id}?onglet=cours`);
      await page.locator('.katex').first().waitFor();
      await page.getByRole('tab', { name: 'Visualiser' }).click();
      await page.locator('.viz svg').first().waitFor();
    }
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'matrices-viz.png') });
  });
  await etape('programme : 50 chapitres, recherche, filtre et chapitre à venir avec sommaire', async () => {
    await page.goto(BASE + '#/programme');
    await page.getByRole('heading', { level: 1, name: /Programme complet/ }).waitFor();
    const cartes = page.locator('.chap-card');
    attendre((await cartes.count()) === 50, `${await cartes.count()} cartes au lieu de 50`);
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'programme.png') });
    await page.locator('input[type="search"]').fill('Markowitz');
    attendre((await cartes.count()) >= 1 && (await cartes.count()) < 10, 'filtre recherche Markowitz');
    await page.locator('input[type="search"]').fill('');
    await page.getByLabel('Filtrer par état').selectOption('a-venir');
    if ((await cartes.count()) > 0) {
      await cartes.first().locator('a').first().click();
      await page.getByText('Sommaire détaillé', { exact: true }).waitFor();
      await page.getByText('À venir', { exact: true }).waitFor();
      await page.goto(BASE + '#/programme');
    }
    await page.getByLabel('Filtrer par état').selectOption('redige');
    attendre((await cartes.count()) === chapitres.length, `attendu ${chapitres.length} rédigés, trouvé ${await cartes.count()}`);
    await page.getByRole('link', { name: 'Variables aléatoires discrètes et lois usuelles', exact: true }).click();
    await page.getByRole('tab', { name: 'Objectif' }).waitFor();
  });
  await etape('chapitre : 12 onglets dont Fiche de synthèse, formules KaTeX rendues', async () => {
    attendre((await page.getByRole('tab').count()) === 12, `nombre d’onglets : ${await page.getByRole('tab').count()}`);
    await page.getByRole('tab', { name: 'Fiche de synthèse' }).click();
    await page.getByRole('heading', { name: 'Fiche de synthèse' }).waitFor();
    attendre((await page.locator('.katex').count()) > 3, 'pas de KaTeX dans la synthèse');
    await page.getByRole('tab', { name: 'Cours' }).click();
    await page.getByRole('heading', { name: ch.etapes[0].titre }).waitFor();
    attendre((await page.locator('.katex').count()) > 5, 'pas de KaTeX');
  });
  await etape('formulaire général : regroupe les 5 fiches de synthèse et filtre par recherche', async () => {
    await page.goto(BASE + '#/formulaire');
    await page.getByRole('heading', { level: 1, name: /Formulaire général/ }).waitFor();
    attendre((await page.locator('.synthese-section').count()) >= 15, 'sections de synthèse');
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'formulaire.png') });
    await page.goto(BASE + '#/chapitre/va-discretes');
  });
  await etape('test d’entrée réussi (5/5) : accès direct aux exercices proposé', async () => {
    await page.getByRole('tab', { name: 'Test d’entrée' }).click();
    for (const q of ch.entree) await repondre(page, q);
    await page.getByRole('button', { name: 'Terminer et voir la correction' }).click();
    await page.getByText('5 sur 5.').waitFor();
    await page.getByRole('button', { name: 'Aller aux exercices' }).click();
    await page.getByText('Quatre paliers').waitFor();
  });
  await etape('cours : l’étape suivante se débloque après la réponse', async () => {
    await page.getByRole('tab', { name: 'Cours' }).click();
    const suivante = page.getByRole('button', { name: 'Étape suivante →' });
    attendre(await suivante.isDisabled(), 'bouton déjà actif');
    await repondre(page, ch.etapes[0].question, false);
    await page.getByText('Pas tout à fait.').waitFor();
    attendre(!(await suivante.isDisabled()), 'bouton toujours bloqué');
    await suivante.click();
    await page.getByRole('heading', { name: ch.etapes[1].titre }).waitFor();
    await repondre(page, ch.etapes[1].question, true);
    await page.getByText('Juste.').waitFor();
  });
  await etape('visualisation : changer de loi redessine le diagramme', async () => {
    await page.getByRole('tab', { name: 'Visualiser' }).click();
    const svg = page.locator('.viz svg').first();
    await svg.waitFor();
    const avant = await svg.innerHTML();
    await page.locator('.viz select').first().selectOption('poisson');
    attendre((await svg.innerHTML()) !== avant, 'SVG inchangé');
  });
  await etape('exercice : 3 indices, correction, barème, type d’erreur obligatoire', async () => {
    await page.getByRole('tab', { name: 'Exercices' }).click();
    const ex = page.locator('.card').filter({ hasText: ch.exercices.find((x) => x.palier === 1).titre }).first();
    for (let i = 1; i <= 3; i++) await ex.getByRole('button', { name: `Indice ${i} sur 3` }).click();
    attendre((await ex.locator('details').count()) === 3, 'indices');
    await ex.getByRole('button', { name: /voir la correction/ }).click();
    await ex.getByLabel('Critère 1').check();
    const enreg = ex.getByRole('button', { name: /Enregistrer/ });
    attendre(await enreg.isDisabled(), 'enregistrement possible sans type d’erreur');
    await ex.getByLabel('Calcul').check();
    await enreg.click();
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mecg_progress_v1')));
    attendre(p.carnet.length === 1 && p.carnet[0].types[0] === 'calcul', 'carnet non rempli');
  });
  await etape('carnet d’erreurs : consultation, filtre et résolution', async () => {
    await page.goto(BASE + '#/carnet');
    await page.getByRole('heading', { level: 1, name: /Carnet d’erreurs/ }).waitFor();
    await page.getByText(ch.exercices.find((x) => x.palier === 1).titre).waitFor();
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'carnet.png') });
    await page.getByRole('button', { name: 'Marquer résolu' }).click();
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mecg_progress_v1')));
    attendre(p.carnet[0].resolu === true, 'carnet non marqué résolu');
  });
  await etape('Python : la solution s’exécute dans Pyodide et ses tests passent', async () => {
    await page.goto(BASE + '#/chapitre/va-discretes?onglet=code');
    for (const b of ch.code) {
      const bloc = page.locator(`[data-code="${b.id}"]`);
      await bloc.locator('textarea').fill(b.solution);
      await bloc.getByRole('button', { name: 'Exécuter et vérifier' }).click();
      await bloc.getByText('Les vérifications passent.').waitFor({ timeout: 180000 });
      if (b.solution.includes('plt.show')) attendre((await bloc.locator('img.code-img').count()) > 0, `${b.id} : pas de figure`);
    }
  });
  await etape('Python : un test qui échoue est signalé', async () => {
    const b = ch.code[0];
    const bloc = page.locator(`[data-code="${b.id}"]`);
    await bloc.getByRole('button', { name: 'Réinitialiser' }).click();
    await bloc.getByRole('button', { name: 'Exécuter et vérifier' }).click();
    await bloc.locator('.callout.err, .code-out .err').first().waitFor({ timeout: 60000 });
  });
  await etape('pont : étiquettes « Hors programme ECG »', async () => {
    await page.getByRole('tab', { name: 'Finance et ML' }).click();
    await page.getByRole('heading', { name: ch.pont.titre }).waitFor();
    attendre((await page.locator('.hp-label').count()) === ch.pont.sections.filter((s) => s.horsProgramme).length, 'étiquettes HP');
  });
  await etape('flashcards : révision FSRS dans le chapitre puis page globale', async () => {
    await page.getByRole('tab', { name: 'Flashcards' }).click();
    await page.getByRole('button', { name: 'Afficher la réponse' }).click();
    await page.getByRole('button', { name: 'Correct' }).click();
    await page.goto(BASE + '#/flashcards');
    await page.getByRole('heading', { level: 1, name: 'Flashcards' }).waitFor();
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'flashcards.png') });
    await page.getByRole('button', { name: 'Afficher la réponse' }).click();
    await page.getByRole('button', { name: /Facile/ }).click();
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mecg_progress_v1')));
    attendre(Object.keys(p.cartes).length === 2, `attendu 2 cartes enregistrées, trouvé ${Object.keys(p.cartes).length}`);
  });
  await etape('tableau de bord : saisie manuelle de temps et avancement par module', async () => {
    await page.goto(BASE + '#/tableau');
    await page.getByRole('heading', { level: 1, name: 'Tableau de bord' }).waitFor();
    await page.getByRole('heading', { name: 'Avancement par module' }).waitFor();
    await page.locator('.inline-form input[type="number"]').fill('45');
    await page.getByRole('button', { name: 'Ajouter au journal' }).click();
    await page.getByText(/45 min ajoutées/).waitFor();
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'tableau.png') });
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mecg_progress_v1')));
    attendre(Object.values(p.journal).reduce((a, b) => a + b, 0) >= 45, 'tableau non persisté');
  });
  await etape('test de sortie à 75 % : non validé, renvoi aux étapes ratées', async () => {
    await page.goto(BASE + '#/chapitre/va-discretes?onglet=sortie');
    for (const [i, q] of ch.sortie.entries()) await repondre(page, q, i >= 3);
    await page.getByRole('button', { name: 'Terminer et voir la correction' }).click();
    await page.getByText('Pas encore validé').waitFor();
    const lien = page.getByRole('button', { name: /^Étape \d+ :/ }).first();
    const nom = await lien.innerText();
    await lien.click();
    await page.getByRole('heading', { name: nom.replace(/^Étape \d+ : /, '') }).waitFor();
  });
  await etape('test de sortie à 83 % : chapitre validé', async () => {
    await page.getByRole('tab', { name: 'Test de sortie' }).click();
    for (const [i, q] of ch.sortie.entries()) await repondre(page, q, i >= 2);
    await page.getByRole('button', { name: 'Terminer et voir la correction' }).click();
    await page.getByText('Chapitre validé.').waitFor();
    attendre((await page.locator('.tabs .done').count()) >= 2, 'onglets non cochés');
  });
  await etape('sauvegarde : export JSON téléchargé puis réimporté', async () => {
    await page.goto(BASE + '#/sauvegarde');
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Télécharger la sauvegarde/ }).click()]);
    const chemin = await dl.path();
    const json = JSON.parse(readFileSync(chemin, 'utf8'));
    attendre(json.chapitres['va-discretes'].sortie.score === 10 && json.diagnostic.score === 20, 'score exporté');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.locator('input[type=file]').setInputFiles(chemin);
    await page.waitForFunction(() => !!localStorage.getItem('mecg_progress_v1'));
    const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mecg_progress_v1')));
    attendre(p.chapitres['va-discretes'].sortie.score === 10 && p.diagnostic.score === 20, 'import');
  });
  await etape('thème sombre et clavier', async () => {
    await page.goto(BASE + '#/chapitre/va-discretes?onglet=cours');
    await page.getByRole('heading', { name: ch.etapes[0].titre }).waitFor();
    await page.getByRole('button', { name: 'Changer de thème' }).first().click();
    attendre((await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark', 'thème');
    if (SCREENS) await page.screenshot({ path: join(SCREENS, 'cours-sombre.png') });
    await page.keyboard.press('Tab');
    attendre(await page.evaluate(() => document.activeElement && document.activeElement !== document.body), 'focus clavier');
  });
  await etape('chargement à la demande : l’accueil ne charge aucun chapitre, un chapitre charge le sien, une panne est signalée', async () => {
    const q = await navigateur.newPage();
    const vus = [];
    q.on('request', (r) => vus.push(r.url().split('/').pop()));
    await q.goto(BASE);
    await q.getByRole('heading', { name: /Chapitres rédigés/ }).waitFor();
    const deChapitre = () => vus.filter((u) => chapitres.some((c) => u.startsWith(c.meta.id + '-') && u.endsWith('.js')));
    attendre(deChapitre().length === 0, `accueil : ${deChapitre().join(', ')}`);
    await q.goto(BASE + '#/chapitre/va-discretes?onglet=cours');
    await q.getByRole('heading', { name: ch.etapes[0].titre }).waitFor();
    attendre(deChapitre().length === 1, `chapitre : ${deChapitre().join(', ')}`);
    await q.route(/\/graphes-[^/]*\.js$/, (r) => r.abort());
    await q.goto(BASE + '#/chapitre/graphes');
    await q.getByRole('heading', { name: 'Page non chargée' }).waitFor();
    await q.goto(BASE + '#/programme');
    await q.getByRole('heading', { name: 'Page non chargée' }).waitFor({ state: 'detached' });
    await q.close();
  });
  await etape('mobile (390 px) : pas de débordement horizontal', async () => {
    const m = await navigateur.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
    for (const url of ['', '#/programme', '#/formulaire', '#/diagnostic', '#/flashcards', '#/carnet', '#/tableau', '#/chapitre/va-discretes?onglet=cours', '#/chapitre/va-discretes?onglet=viz']) {
      await m.goto(BASE + url);
      await m.waitForTimeout(300);
      await m.getByText('Chargement…', { exact: true }).waitFor({ state: 'detached' });
      const largeur = await m.evaluate(() => document.documentElement.scrollWidth);
      attendre(largeur <= 392, `${url || 'accueil'} : largeur ${largeur}`);
    }
    if (SCREENS) await m.screenshot({ path: join(SCREENS, 'mobile-viz.png'), fullPage: false });
    await m.close();
  });
  await etape('aucune erreur dans la console', async () => {
    const vraies = erreursConsole.filter((e) => !/favicon/.test(e));
    attendre(vraies.length === 0, vraies.slice(0, 3).join('\n'));
  });

  console.log('Fichier unique (dist-single/index.html en file://)');
  const fichier = join(racine, 'dist-single', 'index.html');
  await etape('le fichier unique s’ouvre hors ligne et affiche un chapitre', async () => {
    attendre(existsSync(fichier), 'dist-single/index.html absent');
    const s = await navigateur.newPage();
    const errs = [];
    s.on('pageerror', (e) => errs.push(String(e)));
    await s.route(/^https?:/, (r) => r.abort());
    await s.goto('file://' + fichier + '#/chapitre/va-discretes?onglet=cours');
    await s.getByRole('heading', { name: ch.etapes[0].titre }).waitFor();
    attendre((await s.locator('.katex').count()) > 5, 'KaTeX');
    await s.getByRole('tab', { name: 'Visualiser' }).click();
    await s.locator('.viz svg').first().waitFor();
    attendre(errs.length === 0, errs.join('\n'));
    await s.close();
  });
} finally {
  await navigateur.close();
  serveur.kill();
}

console.log(`\n${ok} réussis, ${echecs.length} échoué(s)${echecs.length ? ' : ' + echecs.join(' ; ') : ''}`);
process.exit(echecs.length ? 1 : 0);
