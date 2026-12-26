# Avancement

Dernière mise à jour : 20 décembre 2026 — Étape B livrée et déployée sur GitHub Pages (`NathanaelSautron/maths-ecg-site`).

## Étapes du projet
| Étape | État |
|---|---|
| Étape A. Audit BO 2021 Annexe 2 et carte détaillée (10 modules, 50 chapitres) | ✅ validé (`docs/cadrage-programme.md`) |
| Étape B. Suppression complète du calendrier, Accueil libre, Programme (50 sommaires), Formulaire général, 5 fiches de synthèse | ✅ livré, testé et déployé |
| Étape C. Rédaction des chapitres (un commit par chapitre) | ✅ 50 / 50 rédigés et vérifiés (Modules 0, 1, 2, 3, 4, 5, 6, 7, 8, 9 complets) |

## Chapitres rédigés (50 / 50) + Diagnostic
| Contenu | Code | Rédigé | Vérifié (`verificateur-maths`) | Code exécuté | Notes |
|---|---|---|---|---|---|
| diagnostic initial (25 questions) | — | ✅ | ✅ 25/25 (SymPy, Python 3, SQLite3) | ✅ | 7 blocs, conseille seulement les notions à revoir |
| `raisonnement` | 0.1 | ✅ | ✅ 37/37 + synthèse SymPy | ✅ CPython | Module 0 · viz `sommes-recurrence` + fiche synthèse |
| `polynomes` | 0.2 | ✅ | ✅ 57/57 + synthèse SymPy | ✅ CPython | Module 0 · viz `polynome-racines` + fiche synthèse |
| `suites` | 0.3 | ✅ | ✅ 52/52 + synthèse SymPy | ✅ CPython | Module 0 · viz `suites-recurrentes` + fiche synthèse |
| `matrices` | 0.6 | ✅ | ✅ 63/63 + synthèse SymPy | ✅ CPython | Module 0 · viz `replication-matrice` + fiche synthèse |
| `va-discretes` | 0.8 | ✅ | ✅ 55/56 puis 12/12 + synthèse SymPy | ✅ CPython + Pyodide | Module 0 · viz `lois-discretes` + `pertes-credit` + fiche synthèse |
| `espaces-vectoriels` | 1.1 | ✅ | ✅ 38/38 (0 écart) | ✅ CPython (3 blocs) | Module 1 · viz `base-plan` + fiche synthèse |
| `applications-lineaires` | 1.2 | ✅ | ✅ 36/36 (0 écart) | ✅ CPython (3 blocs) | Module 1 · viz `application-lineaire` + fiche synthèse |
| `sommes-directes-trace` | 1.3 | ✅ | ✅ 46/46 (0 écart) | ✅ CPython (3 blocs) | Module 1 · viz `projecteur-plan` + fiche synthèse |
| `diagonalisation` | 1.4 | ✅ | ✅ 30/30 (0 écart) | ✅ CPython (3 blocs) | Module 1 · viz `directions-propres` + fiche synthèse |
| `produit-scalaire` | 2.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 2 · viz `cauchy-schwarz` + fiche synthèse |
| `projection-orthogonale` | 2.2 | ✅ | ✅ vérifié (note $R^2$ corrigée) | ✅ CPython (3 blocs) | Module 2 · viz `projection-orthogonale` + fiche synthèse |
| `theoreme-spectral` | 2.3 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 2 · viz `theoreme-spectral` + fiche synthèse |
| `developpements-limites` | 3.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 3 · viz `taylor-approx` + fiche synthèse |
| `series` | 3.2 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 3 · viz `serie-somme-partielle` + fiche synthèse |
| `calcul-diff-rn` | 4.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 4 · viz `gradient-niveau` + fiche synthèse |
| `hessienne-extrema` | 4.2 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 4 · viz `hessienne-extrema` + fiche synthèse |
| `optimisation-contraintes` | 4.3 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 4 · viz `lagrange-contrainte` + fiche synthèse |
| `densites` | 5.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 5 · viz `densite-quantile` + fiche synthèse |
| `vecteurs-aleatoires` | 5.2 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 5 · viz `covariance-correlation` + fiche synthèse |
| `sommes-convolution` | 5.3 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 5 · viz `convolution-somme` + fiche synthèse |
| `markov` | 5.4 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 5 · viz `chaine-markov` + fiche synthèse |
| `convergences` | 6.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 6 · viz `tlc-convergence` + fiche synthèse |
| `estimation` | 6.2 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 6 · viz `intervalle-confiance` + fiche synthèse |
| `regression-lineaire` | 6.3 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 6 · viz `regression-mco` + fiche synthèse |
| `vecteurs-gaussiens` | 7.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 7 · viz `vecteur-gaussien` + fiche synthèse |
| `acp-svd-cholesky` | 7.2 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 7 · viz `acp-axes` + fiche synthèse |
| `kkt-prog-quadratique` | 7.3 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 7 · viz `kkt-contraintes` + fiche synthèse |
| `tests-regression-multiple` | 7.4 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 7 · viz `test-hypothese` + fiche synthèse |
| `calcul-stochastique` | 7.5 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 7 · viz `brownien-ito` + fiche synthèse |
| `series-temporelles` | 7.6 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 7 · viz `garch-volatilite` + fiche synthèse |
| `fin-obligations` | 8.1 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 8 · viz `obligation-convexite` + fiche synthèse |
| `fin-markowitz` | 8.2 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 8 · viz `frontiere-markowitz` + fiche synthèse |
| `fin-capm-facteurs` | 8.3 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 8 · viz `sml-alpha-beta` + fiche synthèse |
| `fin-var-es` | 8.4 | ✅ | ✅ 100 % exact (0 erreur) | ✅ CPython (3 blocs) | Module 8 · viz `var-expected-shortfall` + fiche synthèse |
| `info-python` | 9.1 | ✅ | ✅ 76/76 (0 écart) | ✅ CPython (4 blocs) | Module 9 · viz `courbe-rendements` + fiche synthèse |
| `info-numpy` | 9.3 | ✅ | ✅ 45/45 (0 écart) | ✅ CPython (4 blocs) | Module 9 · viz `lignes-niveau` + fiche synthèse |
| `info-simulation` | 9.4 | ✅ | ✅ 40/40 (0 écart de calcul, 2 formulations corrigées) | ✅ CPython (3 blocs) | Module 9 · viz `monte-carlo-convergence` + fiche synthèse |
| `fin-binomial-mc` | 8.5 | ✅ | ✅ 27/27 (6 corrections de cours appliquées) | ✅ CPython (3 blocs) | Module 8 · viz `arbre-binomial` + fiche synthèse |
| `fin-black-scholes` | 8.6 | ✅ | ✅ 40/41 puis écart d'arrondi corrigé, 7 formulations précisées | ✅ CPython (3 blocs) | Module 8 · viz `black-scholes-grecques` + fiche synthèse |
| `fin-structures-couverture` | 8.7 | ✅ | ✅ 27/27 (0 écart, 8 précisions apportées) | ✅ CPython (3 blocs) | Module 8 · viz `delta-hedging-pnl` + fiche synthèse |
| `fonctions` | 0.4 | ✅ | ✅ 40/40 (0 écart de valeur, 14 précisions apportées) | ✅ CPython (3 blocs) | Module 0 · viz `jensen-convexite` + fiche synthèse |
| `integration` | 0.5 | ✅ | ✅ 40/40 (0 écart de valeur, 9 précisions apportées) | ✅ CPython (3 blocs) | Module 0 · viz `sommes-riemann` + fiche synthèse |
| `integrales-generalisees` | 3.3 | ✅ | ✅ 43/43 (0 écart de valeur, 14 précisions apportées) | ✅ CPython (3 blocs) | Module 3 · viz `integrale-riemann` + fiche synthèse |
| `equations-differentielles` | 3.4 | ✅ | ✅ 42/42 (1 affirmation fausse et 12 précisions corrigées) | ✅ CPython (3 blocs) | Module 3 · viz `portrait-phase` + fiche synthèse |
| `probabilites` | 0.7 | ✅ | ✅ 41/41 (0 écart de valeur, 12 précisions apportées) | ✅ CPython (3 blocs) | Module 0 · viz `bayes-population` + fiche synthèse |
| `info-algo` | 9.2 | ✅ | ✅ 42/42 (16 corrections et précisions) | ✅ CPython (3 blocs) | Module 9 · viz `newton-dichotomie` + fiche synthèse |
| `info-pandas` | 9.5 | ✅ | ✅ 43/43 (0 écart de valeur, 9 précisions apportées) | ✅ CPython (3 blocs) | Module 9 · viz `volatilite-glissante` + fiche synthèse |
| `sql` | 9.6 | ✅ | ✅ 46/46 (2 formulations de cours corrigées, 7 précisions apportées) | ✅ sql.js dans Chromium (4 requêtes) | Module 9 · viz `jointure-tables` + fiche synthèse |
| `graphes` | 9.7 | ✅ | ✅ 43/43 (0 écart de valeur, 1 contre-exemple corrigé, 7 précisions apportées) | ✅ CPython (3 blocs) | Module 9 · viz `parcours-graphe` + fiche synthèse |
| `info-optimisation` | 9.8 | ✅ | ✅ 43/43 (0 écart de valeur, 2 explications corrigées, 8 précisions apportées) | ✅ CPython (3 blocs) | Module 9 · viz `descente-gradient` + fiche synthèse |
| — | — | — | — | — | Les 50 chapitres sont rédigés |

## Ce qui marche (exécuté le 20/12/2026)
- `npm run check` : 5 chapitres + 5 fiches de synthèse + carte 50 chapitres/10 modules + diagnostic validés (Zod + KaTeX), 14 blocs Python exécutés/compilés (CPython), types TypeScript, tests unitaires (y compris import d'une ancienne sauvegarde JSON v1 sous `mecg_progress_v1`), build Pages, build fichier unique, `check:source` (0 fichier suivi dans `source/`, 65 766 suites de 12 mots contrôlées).
- `npm run e2e -- --screens` : 23/23 réussis dans Chromium (Accueil, Diagnostic, Programme 50 chapitres + recherche/filtres + chapitre à venir, 12 onglets dont Fiche de synthèse, Formulaire général, 5 chapitres + visualisations, carnet d'erreurs, Python Pyodide, flashcards FSRS, tableau de bord par module/étiquette, export/import, thème sombre, mobile 390 px, fichier unique hors ligne).
- Déploiement GitHub Pages vert sur `NathanaelSautron/maths-ecg-site` (`https://nathanaelsautron.github.io/maths-ecg-site/` → HTTP 200).

## Limites connues / doutes
- Python dans le **fichier unique** : nécessite internet (Pyodide chargé depuis GitHub Pages puis jsDelivr).
- Les 5 fiches de synthèse ajoutées à l'Étape B ont été vérifiées par SymPy sur les formules clés ; elles n'ont pas encore fait l'objet d'un passage séparé par `verificateur-maths`.

## Prochaine étape (Étape C)
1. Rédiger `9.1 info-python` puis `9.3 info-numpy` (prérequis informatiques avant le Module 2).
2. Enchaîner sur le Module 1 (`1.1 espaces-vectoriels`, `1.2 applications-lineaires`, `1.3 sommes-directes-trace`, `1.4 diagonalisation`), puis Modules 2, 4, 5, 6, 7, 8 (Module 3 au besoin, Module 0 en fiches courtes).
