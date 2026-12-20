# Avancement

Dernière mise à jour : 20 décembre 2026 — Phase 2 + Semaine 1 complète (5 chapitres sur 25) + déploiement GitHub Pages.

## Phases
| Phase | État |
|---|---|
| 0. Cadrage | ✅ validé (`docs/cadrage-phase0.md`) |
| 1. Config + application + chapitre pilote (`va-discretes`) | ✅ livré |
| 2. Diagnostic, planning recalculé, session du jour, flashcards globales, carnet, tableau de bord | ✅ livré et vérifié |
| 3. Contenu (25 chapitres, un commit par chapitre) | 🔄 5 / 25 rédigés et vérifiés (Semaine 1 complète + pilote) |
| 4. Projets P1–P6 et mode concours | à faire (prérequis de P2 rédigés : ch. 5 + ch. 11) |

## Chapitres (5 rédigés sur 25) + Diagnostic
| Contenu | Niveau | Rédigé | Vérifié (`verificateur-maths`) | Code exécuté | Notes |
|---|---|---|---|---|---|
| diagnostic initial (25 questions, 24 ch.) | — | ✅ | ✅ 25/25 (SymPy, Python 3, SQLite3) | ✅ | 7 blocs, chrono 45 min, calibre le planning |
| raisonnement (ch. 1) | C | ✅ | ✅ 37/37 (100 %) ; 3 retouches mineures intégrées | ✅ CPython | S1 ; viz `sommes-recurrence` ; tome 1 absent |
| polynomes (ch. 2) | C | ✅ | ✅ 57/57 (100 %) ; 3 retouches mineures intégrées | ✅ CPython | S1 ; viz `polynome-racines` (taux actuariel) |
| suites (ch. 3) | B | ✅ | ✅ 52/52 (71/71 sous-questions, 100 %) | ✅ CPython | S1 ; viz `suites-recurrentes` ; `manuel-2` ch. 6 p. 181-200 |
| matrices (ch. 5) | A | ✅ | ✅ 63/63 (100 %) ; 3 retouches mineures intégrées | ✅ CPython | S1 ; viz `replication-matrice` ; débloque P2 avec ch. 11 |
| va-discretes (ch. 11) | A | ✅ | ✅ 55/56 puis 12/12 contre-vérifiés | ✅ CPython + Pyodide | pilote ; viz `lois-discretes` + `pertes-credit` |
| 20 autres chapitres | | — | — | — | voir `content/carte.yaml` (prochaine vague : Semaine 2 — ch. 4, 6, 7, 8) |

## Ce qui marche (exécuté le 20/12/2026)
- `npm run check` : 5 chapitres + diagnostic validés (Zod + KaTeX), 14 blocs Python exécutés/compilés (CPython), types, 26 tests unitaires, build Pages, build fichier unique, `check:source` (0 fichier suivi dans `source/`, 65 766 suites de 12 mots contrôlées).
- `npm run e2e -- --screens` : parcours Chromium complet (session du jour, diagnostic 25 questions, planning recalculé, 5 chapitres + visualisations, carnet d'erreurs, Python Pyodide, flashcards FSRS globales, tableau de bord, export/import, thème sombre, mobile 390 px, fichier unique hors ligne).
- Séparation des dépôts : sources PDF sauvegardées dans le dépôt privé `NathanaelSautron/maths-ecg-sources`, site public propre sans `source/` sur GitHub Pages (`NathanaelSautron/maths-ecg-site`).

## Limites connues / doutes
- Python dans le **fichier unique** : nécessite internet (Pyodide chargé depuis GitHub Pages puis jsDelivr).
- Barèmes des exercices de totaux différents (10 à 20 points) : assumé, le score est affiché en points et en pourcentage.
- Ancien dépôt public `NathanaelSautron/maths-ecg` : contient encore les PDF initiaux (accès 403 depuis cet environnement) — à passer en privé ou supprimer côté GitHub maintenant que `maths-ecg-sources` (privé) et `maths-ecg-site` (public) sont en place.

## Prochaine session (phase 3 — suite)
Semaine 2 : ch. 4 (`fonctions`), ch. 6 (`integration`), ch. 7 (`series`), ch. 8 (`developpements-limites`), par vagues de 2 chapitres en parallèle avec `verificateur-maths` indépendant.
