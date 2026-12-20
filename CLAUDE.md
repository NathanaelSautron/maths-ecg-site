# maths-ecg — instructions pour Claude

Plateforme web d'apprentissage des **mathématiques appliquées et informatique de prépa ECG** (1re et 2e année),
fil rouge finance. Un seul utilisateur, en français, sans serveur ni compte ni clé API.
L'utilisateur vient d'ECT, vise la gestion d'actifs, l'ingénierie financière et le ML ; ~10 h/semaine jusqu'au 28/02/2027.

## Règles absolues (dans cet ordre)
1. **Une erreur mathématique est le pire défaut possible.** Elle passe avant le design et la vitesse.
2. **Le programme officiel fixe le périmètre** (`source/programme-officiel-1.pdf`, `-2.pdf`). Le manuel guide l'ordre, les méthodes et le niveau.
3. **Ne recopie jamais le manuel.** Explications, exemples, exercices sont rédigés par nous. Définitions et théorèmes
   reformulés sans perdre une hypothèse. On indique la page du manuel à consulter (`meta.manuel`).
4. **Rien de `source/` dans le site** (ni PDF ni texte extrait) : `npm run check:source` le vérifie. `source/` est en lecture seule (hook).
5. Manuel et programme se contredisent, ou extraction douteuse (formules) : **regarder la page en image** (`pdftoppm -f N -l N -png`).
   Si le doute persiste, **le dire à l'utilisateur. Ne jamais inventer.**
6. Pas de concours ni d'année attribués à un sujet sans le PDF dans `source/annales/` : écrire « type concours ».
7. **N'annonce jamais qu'un point est vérifié sans l'avoir exécuté.** S'il reste un doute, l'écrire.
8. **L'auteur ne valide jamais son propre travail** : `verificateur-maths` contrôle chaque chapitre. Au plus deux chapitres en parallèle.
9. Hors programme → étiquette « Hors programme ECG » (`horsProgramme: true` ou `<span class="hp-label">`). Ce qui relève de la 2e année
   dans un chapitre de 1re année → « complément 2e année » (ce n'est pas hors programme ECG).
10. Toujours distinguer **probabilité historique** et **risque-neutre** ; toujours signaler les **limites des modèles** (indépendance, queues épaisses…).
11. Python : uniquement ce que l'annexe informatique du programme autorise (pas de `math.comb`, compréhensions avec `sum(1 for …)`, `%`…),
    sauf bloc marqué `horsProgramme: true`.
12. Design sobre (thème hub de finance-prep). Pas de confettis, pas de gamification enfantine.
13. Ne jamais modifier le dépôt `NathanaelSautron/finance-prep` : il sert seulement de référence visuelle.

## Sources (`source/`, lecture seule)
- `programme-officiel-1.pdf`, `programme-officiel-2.pdf` : maths appliquées ECG (BO 2021). `programme-ect.pdf` : pour savoir ce qui est déjà vu.
- `manuel-2.pdf` : Ellipses, maths appliquées ECG 2e année. **Page PDF = page imprimée + 7.** Le tome 1 est absent : `manuel: []`.
- `complements-approfondies.pdf` : scan sans texte (Method' approfondies), décalage de pages variable ; pour le chapitre HP « compléments ».
- `annales/repertoires/*.xlsx` : répertoires d'annales Major Prépa (titres et thèmes seulement, pas de sujets).
- Texte extrait déjà prêt : `pdftotext -layout source/x.pdf -` ; images : `pdftoppm -r 110 -f N -l N -png`.

## Architecture
- `content/carte.yaml` : les 25 chapitres et 6 projets (id, niveau A/B/C/HP, heures, prérequis, semaine).
- `content/<id>/` : `chapitre.yaml` (meta), `cours.yaml` (etapes + methodes), `exercices.yaml`, `code.yaml`, `pont.yaml`,
  `flashcards.yaml`, `tests.yaml` (entree ×5, sortie ≥10). Markdown + `$…$` / `$$…$$` (KaTeX, macros `\E \V \Cov \Prob \R \N \llbracket`).
  Dans une chaîne YAML entre guillemets doubles, doubler les antislashs (`\\frac`) ; préférer les blocs `|`.
- `src/content/schema.ts` : schéma Zod (11 parties, contrôles croisés). `scripts/build-content.ts` compile en `src/generated/content.json`.
- `src/viz/` : visualisations SVG ; tout nouvel id va dans `ids.ts` **et** `registry.tsx`.
- `src/store/progress.ts` : état local (localStorage `mecg_progress_v1`), export/import JSON validé, FSRS (`ts-fsrs`).
- `src/lib/pyodide.ts` : Pyodide 314.0.8 auto-hébergé dans `public/pyodide/` (`scripts/fetch-pyodide.sh`, gitignoré).
  Le fichier unique le charge depuis GitHub Pages puis le CDN.
- Routes (HashRouter) : `/`, `/parcours`, `/chapitre/:id?onglet=…&etape=…`, `/ingenierie`, `/sauvegarde`, pages provisoires.

## Commandes
- `npm run dev` · `npm run content` (valide tout le contenu) · `npx tsx scripts/build-content.ts --check content/<id>/x.yaml`
- `npm run check` = contenu + exécution réelle du code (`check:code`, CPython) + types + tests unitaires + build Pages
  + build fichier unique + `check:source`. **Doit passer avant tout commit.**
- `npm run build && npm run build:single && npm run e2e -- --screens` : parcours Chromium complet (Pyodide réel), captures dans `test-results/`.

## Hooks (`.claude/settings.json`)
- SessionStart : `npm ci` si besoin, Pyodide, paquets Python du vérificateur, affiche `PROGRESS.md`.
- PreToolUse : refuse toute écriture dans `source/` (Edit/Write et commandes Bash évidentes).
- PostToolUse : valide le chapitre modifié dans `content/` (Zod + KaTeX) ; en cas d'erreur, corrige avant de continuer.
- Stop : `npm run check` si le dépôt a changé ; code 2 en cas d'échec ; une seule relance (`stop_hook_active`).

## Skills et agents
- Skills : `nouveau-chapitre`, `redaction-maths`, `sujet-concours`, `audit-chapitre` (`.claude/skills/`).
- Agents : `lecteur-source` (lecture seule), `auteur-chapitre`, `verificateur-maths` (énoncés sans corrections, SymPy/NumPy/simulation),
  `testeur-interface` (Playwright).
- MCP : uniquement Playwright (`.mcp.json`, Chromium de `/opt/pw-browsers`). N'ajoute aucun autre MCP sans l'expliquer à l'utilisateur.

## Définition de « chapitre terminé »
Toutes les notions du programme couvertes · `verificateur-maths` retrouve 100 % des résultats, écarts corrigés
· 3 indices + correction rédigée comme une copie + barème pour chaque exercice · le code s'exécute réellement
· `npm run check` passe · `PROGRESS.md` à jour.

## Phases et sessions
0 cadrage · 1 config + app + chapitre pilote (va-discretes) · 2 diagnostic, planning, flashcards globales, carnet, tableau de bord
· 3 contenu, **un commit par chapitre** · 4 projets P1–P6 (priorité P1–P3) et mode concours.
Une phase par session. Fin de session : commit, push sur `main`, bilan de 5 lignes maximum.
Commits : `git -c user.name=NathanaelSautron -c user.email=NathanaelSautron@users.noreply.github.com commit`.

## Style
Interface et contenu en français, tutoiement, phrases courtes. Notations du programme (`\hookrightarrow`, `\llbracket`, `\leqslant`).
Nombres décimaux à la française dans le texte (`0{,}02`). Corrections rédigées comme une copie de concours :
on annonce l'existence avant chaque calcul, on cite le théorème et ses hypothèses.
