# Avancement

Dernière mise à jour : 20 décembre 2026, fin de la phase 1.

## Phases
| Phase | État |
|---|---|
| 0. Cadrage | ✅ validé (`docs/cadrage-phase0.md`) |
| 1. Config Claude Code + application + chapitre pilote | ✅ livré, **en attente du test de l'utilisateur** |
| 2. Diagnostic, planning recalculé, flashcards globales, carnet, tableau de bord | à faire |
| 3. Contenu (24 chapitres, un commit par chapitre) | à faire |
| 4. Projets P1–P6 et mode concours | à faire |

## Chapitres (1 rédigé sur 25)
| Chapitre | Niveau | Rédigé | Vérifié (verificateur-maths) | Code exécuté | Notes |
|---|---|---|---|---|---|
| va-discretes (ch. 11) | A | ✅ | ✅ 55/56 au 1er passage ; corrections contre-vérifiées (12/12), 3 remarques résiduelles corrigées | ✅ CPython + Pyodide | pilote ; tome 1 absent → pas de page de manuel |
| 24 autres | | — | — | — | voir `content/carte.yaml` |

## Ce qui marche (exécuté le 20/12/2026)
- `npm run check` : contenu, exécution du code (CPython), types, 18 tests unitaires, build Pages, build fichier unique, absence de `source/`.
- `npm run e2e` : 18 vérifications Chromium (test d'entrée, cours bloquant, visualisation, exercice + carnet, Python dans Pyodide,
  FSRS, test de sortie validé/non validé, export/import, thème sombre, mobile 390 px, fichier unique hors ligne).
- Hooks testés chacun avec un cas qui passe et un qui échoue. MCP Playwright testé (navigation sur le site local).

## Limites connues / doutes
- Python dans le **fichier unique** : nécessite internet (Pyodide chargé depuis GitHub Pages puis jsDelivr). Non testé en ligne
  depuis le bac à sable (réseau fermé).
- GitHub Pages sur un dépôt **privé** exige un compte GitHub payant (Pro) ; sinon rendre le dépôt public ou n'utiliser que le fichier unique.
- Barèmes des exercices de totaux différents (10 à 20 points) : assumé, le score est affiché en points et en pourcentage.
- Libellés des axes des visualisations petits sur mobile.

## Prochaine session (phase 2)
Diagnostic d'environ 45 min, planning recalculé, session du jour, révision FSRS de toutes les cartes, carnet d'erreurs, tableau de bord.
