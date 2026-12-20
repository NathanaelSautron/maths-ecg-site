# maths-ecg

Plateforme web statique (sans serveur, sans compte, sans clé API) pour maîtriser le programme de **mathématiques appliquées et informatique de prépa ECG** (1re et 2e années), avec la **finance** comme fil rouge.

## Fonctionnalités
- **Diagnostic initial (~45 min)** : 25 questions couvrant les 24 chapitres du programme officiel ECG pour calibrer automatiquement le planning sur 10 semaines.
- **Session du jour & planning recalculé** : révisions dues (flashcards FSRS + retours du carnet d'erreurs à J+3), nouveau contenu et pratique guidée.
- **Chapitres en 11 onglets** : Objectif, Test d'entrée, Pourquoi en finance, Cours interactif par étapes, Visualisations SVG interactives, Méthodes, Exercices sur 4 paliers (3 indices, correction rédigée comme une copie, barème à cocher), Python exécutable dans le navigateur (Pyodide), Pont Finance & ML (avec étiquettes *Hors programme ECG*), Flashcards FSRS et Test de sortie (validation à 80 %).
- **Carnet d'erreurs & tableau de bord** : suivi par catégorie d'erreur, temps travaillé (automatique + saisie manuelle papier), rythme requis et sauvegarde/restauration JSON validée.
- **Double build** : site GitHub Pages (`dist/`) et fichier HTML unique portable (`dist-single/index.html`).

## Démarrage local

```bash
npm ci
bash scripts/fetch-pyodide.sh   # optionnel : Python hors ligne dans public/pyodide/
npm run dev
```

## Vérifications

```bash
npm run check                   # schéma Zod + KaTeX, exécution Python/SQL, types, tests unitaires, 2 builds, contrôle anti-source
npm run e2e -- --screens        # parcours complet Chromium + Pyodide
```

> Les sources officielles et manuels PDF (`source/`) ne sont jamais suivis par ce dépôt public. Voir `scripts/fetch-sources.sh` et `PROGRESS.md` pour l'avancement.
