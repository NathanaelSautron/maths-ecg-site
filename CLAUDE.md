# maths-ecg — instructions pour les agents

Plateforme web statique centrée sur les **mathématiques approfondies ECG** et leurs usages en **finance de marché et gestion d'actifs**, au-delà du seul programme ECG. Un seul utilisateur, en français, sans serveur ni compte ni clé API, **sans calendrier ni planning**, accès immédiat à tout le programme sans verrou.

Profil utilisateur : ancien élève d'ECT qui maîtrisait très bien le programme mais dont les bases sont rouillées. Répartition cible des contenus : ~15 % rappels ECT, ~60 % maths approfondies, ~25 % au-delà du programme et finance.

## Règles absolues (dans cet ordre)
1. **Zéro erreur mathématique.** Elle passe avant le design et la vitesse. Refaire tous les calculs avec SymPy ou NumPy et exiger une relecture indépendante (`verificateur-maths`).
2. **Contenu original** : ne recopie ni ne paraphrase de près les livres. Aucun PDF, tableur ou extrait dans ce dépôt public (`NathanaelSautron/maths-ecg-site`). `npm run check:source` le vérifie.
3. **Ne jamais modifier `source/`, `NathanaelSautron/maths-ecg-sources` ni `NathanaelSautron/finance-prep`.**
4. **Ne jamais annoncer « vérifié » sans l'avoir exécuté.** Signaler tout doute.
5. **Périmètre et étiquettes honnêtes** : vérifier les modules 1 à 6 avec l'annexe 2 (mathématiques approfondies) du BO spécial n°1 du 11 février 2021. Étiquettes utilisées dans `content/carte.yaml` : `rappel-ect`, `appliquees`, `approfondies`, `au-dela`, `finance`. Préciser explicitement ce qui est démontré, admis ou simplifié.
6. Pas de concours ni d'année attribués à un sujet sans le PDF dans `source/annales/` : écrire « type concours ».
7. Toujours distinguer **probabilité historique** et **risque-neutre** ; toujours signaler les **limites des modèles** (indépendance, queues épaisses, absence de coûts de transaction…).
8. Design sobre (thème hub éditorial). Pas de confettis, pas de gamification enfantine.
9. **Aucun verrou, aucun planning** : pas de mention de calendrier, de budget d'heures ou d'échéance. Les prérequis sont de simples conseils avec lien. Un chapitre non rédigé affiche son sommaire détaillé et « À venir », jamais un faux contenu.
10. **Rétrocompatibilité progression** : conserver la clé `localStorage` `mecg_progress_v1` et la compatibilité d'import des sauvegardes JSON v1.

## Architecture
- `content/carte.yaml` : 10 modules (0 à 9) et 50 chapitres (`id`, `code`, `module`, `titre`, `tags`, `prerequis`, `finance`, `sommaire`).
- `content/<id>/` : `chapitre.yaml` (meta), `cours.yaml` (etapes + methodes), `exercices.yaml`, `code.yaml`, `pont.yaml`, `flashcards.yaml`, `tests.yaml` (entree ×5, sortie ≥10), `synthese.yaml` (fiche de synthèse). Markdown + `$…$` / `$$…$$` (KaTeX, macros `\E \V \Cov \Prob \R \N \llbracket`).
- `src/content/schema.ts` : schéma Zod (12 onglets, contrôles croisés). `scripts/build-content.ts` compile en `src/generated/content.json`.
- `src/viz/` : visualisations SVG ; tout nouvel id va dans `ids.ts` **et** `registry.tsx`.
- `src/store/progress.ts` : état local (`mecg_progress_v1`), export/import JSON validé, FSRS (`ts-fsrs`).
- `src/lib/pyodide.ts` : Pyodide auto-hébergé dans `public/pyodide/` (`scripts/fetch-pyodide.sh`, gitignoré).
- Routes (HashRouter) : `/` (Accueil : Reprendre, Révisions dues, Explorer le programme), `/programme`, `/formulaire`, `/diagnostic`, `/chapitre/:id?onglet=…&etape=…`, `/flashcards`, `/carnet`, `/tableau`, `/sauvegarde`.

## Format de chaque chapitre rédigé (Étape C)
- Rappel ECT utile en 5 minutes maximum, puis entrée directe dans le nouveau.
- Intuition, définitions, théorèmes avec toutes leurs hypothèses, démonstrations utiles, méthodes, pièges.
- Exemple de finance concret et chiffré, code Python exécutable dans la page et vérifié.
- Exercices progressifs (4 paliers) jusqu'au niveau concours approfondies, corrigés en détail avec barème, puis flashcards, test de sortie et fiche de synthèse.
- Mention explicite de ce qui est démontré, admis ou simplifié.

## Ordre de rédaction (Étape C)
1. Informatique socle avant le module 2 : `9.1 info-python`, `9.3 info-numpy`.
2. Modules prioritaires : Module 1 (algèbre linéaire), Module 2 (algèbre bilinéaire), Module 4 (optimisation), Module 5 (probabilités approfondies), Module 6 (convergences et statistique), Module 7 (au-delà ECG), Module 8 (finance).
3. Module 3 (analyse) au fur et à mesure des besoins ; Module 0 (remise à niveau ECT : `fonctions`, `integration`, `probabilites`) sous forme de fiches courtes ; autres chapitres du Module 9 quand un module en a besoin.

## Commandes & vérifications
- `npm run dev` · `npm run content` · `npx tsx scripts/build-content.ts --check content/<id>/x.yaml`
- `npm run check` = contenu + exécution réelle du code (`check:code`, CPython) + types + tests unitaires + build Pages + build fichier unique + `check:source`. **Doit passer avant tout commit.**
- `npm run build && npm run build:single && npm run e2e -- --screens` : parcours Chromium complet (Pyodide réel) après tout changement d'interface.
- **Un commit par chapitre.** Après chaque push sur `site main` (`NathanaelSautron/maths-ecg-site`), vérifier que le déploiement GitHub Pages est vert et que le site s'ouvre.

## Style
Interface et contenu en français, tutoiement, phrases courtes. Notations du programme (`\hookrightarrow`, `\llbracket`, `\leqslant`). Nombres décimaux à la française dans le texte (`0{,}02`). Corrections rédigées comme une copie de concours : on annonce l'existence avant chaque calcul, on cite le théorème et ses hypothèses.
