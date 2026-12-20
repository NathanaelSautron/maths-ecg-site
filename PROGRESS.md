# Avancement

Dernière mise à jour : 20 décembre 2026, fin de la phase 2.

## Phases
| Phase | État |
|---|---|
| 0. Cadrage | ✅ validé (`docs/cadrage-phase0.md`) |
| 1. Config + application + chapitre pilote | ✅ livré |
| 2. Diagnostic, planning recalculé, session du jour, flashcards globales, carnet, tableau de bord | ✅ livré et vérifié |
| 3. Contenu (24 chapitres, un commit par chapitre) | à faire |
| 4. Projets P1–P6 et mode concours | à faire |

## Chapitres (1 rédigé sur 25) + Diagnostic
| Contenu | Niveau | Rédigé | Vérifié (`verificateur-maths`) | Code exécuté | Notes |
|---|---|---|---|---|---|
| diagnostic initial (25 questions, 24 ch.) | — | ✅ | ✅ 25/25 (SymPy, Python 3, SQLite3) ; tolérances et remarques mineures intégrées | ✅ | 7 blocs thématiques, chrono indicatif 45 min, calibre le planning |
| va-discretes (ch. 11) | A | ✅ | ✅ 55/56 au 1er passage ; corrections contre-vérifiées (12/12), 3 remarques résiduelles corrigées | ✅ CPython + Pyodide | pilote ; tome 1 absent → pas de page de manuel |
| 24 autres chapitres | | — | — | — | voir `content/carte.yaml` |

## Ce qui marche (exécuté le 20/12/2026)
- `npm run check` : contenu (chapitre pilote + diagnostic 25 questions), exécution du code (CPython), types, 26 tests unitaires, build Pages, build fichier unique, contrôle `check:source` (aucun fichier de `source/` suivi par git, 65 766 suites de 12 mots contrôlées).
- `npm run e2e -- --screens` : 21 vérifications Chromium (session du jour en 3 temps, diagnostic 25 questions + recalcul du planning, parcours 25 chapitres, test d'entrée, cours bloquant, visualisation, exercice + carnet d'erreurs + résolution, Python dans Pyodide, flashcards chapitre + page globale FSRS, tableau de bord + saisie manuelle + budget hebdo, test de sortie validé/non validé, export/import JSON, thème sombre, mobile 390 px sans débordement, fichier unique hors ligne).
- Séparation locale des sources : `source/` ignoré par git, `scripts/fetch-sources.sh` ajouté, `scripts/check-no-source.mjs` interdit tout fichier suivi dans `source/` ou PDF/tableur.

## Limites connues / doutes
- Python dans le **fichier unique** : nécessite internet (Pyodide chargé depuis GitHub Pages puis jsDelivr). Non testé en ligne.
- `NathanaelSautron/maths-ecg` sur GitHub : le jeton de cet environnement n'a pas l'accès écriture/admin sur ce dépôt (403) ; la branche locale `main` propre sans `source/` est prête à pousser après séparation manuelle sur GitHub (`maths-ecg-sources` privé + nouveau `maths-ecg` public).
- Barèmes des exercices de totaux différents (10 à 20 points) : assumé, le score est affiché en points et en pourcentage.

## Prochaine session (phase 3)
Rédaction des 24 chapitres restants de `content/carte.yaml` dans l'ordre du planning (un commit par chapitre, au plus 2 en parallèle, vérification indépendante `verificateur-maths` obligatoire).
