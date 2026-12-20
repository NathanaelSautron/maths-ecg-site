# maths-ecg

Plateforme web statique (sans serveur, sans compte, sans clé API) centrée sur les **mathématiques approfondies ECG** et leurs usages en **finance de marché et gestion d'actifs**, au-delà du seul programme ECG. Accès immédiat à tout le programme, sans calendrier ni verrou.

## Fonctionnalités
- **Accueil libre** : trois entrées directes — *Reprendre*, *Révisions dues* (flashcards FSRS + carnet d'erreurs) et *Explorer le programme*.
- **Programme complet (10 modules, 50 chapitres)** : tous les chapitres visibles avec étiquettes (*Rappel ECT*, *Appliquées*, *Approfondies*, *Au-delà*, *Finance*), sommaire détaillé, lien finance, prérequis conseillés avec liens, recherche et filtres. Les chapitres non encore rédigés affichent leur sommaire détaillé et « À venir ».
- **Formulaire général & fiches de synthèse** : chaque chapitre rédigé dispose d'une fiche de synthèse (avec mention *Démontré*, *Admis* ou *Simplifié*), regroupée dans le formulaire général imprimable et filtrable.
- **Chapitres en 12 onglets** : Objectif, Test d'entrée, Pourquoi en finance, Cours interactif par étapes, Visualisations SVG interactives, Méthodes, Exercices sur 4 paliers (3 indices, correction rédigée comme une copie, barème à cocher), Python exécutable dans le navigateur (Pyodide), Finance et ML, Flashcards FSRS, Test de sortie (validation à 80 %) et Fiche de synthèse.
- **Diagnostic initial (~45 min, optionnel)** : 25 questions qui conseillent les notions à revoir sans rien verrouiller.
- **Carnet d'erreurs, tableau de bord & sauvegarde** : suivi par module, étiquette et catégorie d'erreur, temps travaillé (automatique + saisie manuelle papier), stockage `localStorage` (`mecg_progress_v1`) et export/import JSON validé.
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

> Aucun PDF, tableur ou extrait de manuel n'est présent dans ce dépôt public. Voir `PROGRESS.md` et `docs/cadrage-programme.md` pour l'avancement et la carte du programme.
