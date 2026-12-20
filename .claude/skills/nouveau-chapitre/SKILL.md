---
name: nouveau-chapitre
description: Rédiger un chapitre complet de content/<id>/ (11 parties) à partir du programme officiel et du manuel, puis le faire vérifier. À utiliser pour « rédige le chapitre X », « chapitre suivant », phase 3.
---

# Nouveau chapitre

Au plus **deux chapitres en parallèle**. Un commit par chapitre terminé.

## 1. Cadrer (agent `lecteur-source`, lecture seule)
- Lire `content/carte.yaml` : id, niveau (A/B/C/HP), heures, prérequis, semaine.
- Demander à `lecteur-source` : les rubriques exactes du programme officiel (année, semestre, contenus, commentaires,
  notations, ce qui est « admis », « hors programme »), l'annexe Python correspondante, les pages du manuel
  (page imprimée = page PDF − 7 pour `manuel-2.pdf`), ce que le programme ECT couvrait déjà.
- Formules douteuses à l'extraction : faire regarder la page en image. Doute persistant : le signaler à l'utilisateur, ne pas trancher seul.

## 2. Rédiger (agent `auteur-chapitre`, skill `redaction-maths`)
Fichiers à créer dans `content/<id>/`, sur le modèle de `content/va-discretes/` :
- `chapitre.yaml` (`meta`) : objectif (≥ 3 savoir-faire), programme, manuel, problème finance + résolution, visualisations.
- `cours.yaml` : ≥ 3 étapes (intuition, exemple chiffré, énoncé rigoureux, piège, question) et ≥ 3 méthodes « si… alors… ».
- `exercices.yaml` : ≥ 4 exercices, les 4 paliers, 3 indices progressifs, correction rédigée comme une copie, barème.
  Sujets inspirés d'annales : `origine: type concours` (jamais de concours/année sans PDF dans `source/annales/`).
- `code.yaml` : Python (ou SQL) avec code à compléter, solution, test d'assertions robuste (tolérances ≥ 5 écarts-types).
- `pont.yaml` : finance et ML ; `horsProgramme: true` sur tout ce qui sort du programme ; probabilité historique vs risque-neutre ;
  limites du modèle.
- `flashcards.yaml` (≥ 8) et `tests.yaml` (entrée : exactement 5 ; sortie : ≥ 10, chacune liée à une `etape`).
- Nouvelle visualisation : composant dans `src/viz/`, id dans `ids.ts` et `registry.tsx`.

Valider à chaque fichier (le hook PostToolUse le fait) : `npx tsx scripts/build-content.ts --check content/<id>/cours.yaml`.

## 3. Vérifier (agent `verificateur-maths`, jamais l'auteur)
- Préparer `enonces.md` **sans** corrections ni réponses (questions, exemples à recalculer, exercices, énoncés des tests)
  et, à part, `reponses-chapitre.md`.
- Le vérificateur résout seul, puis compare, avec SymPy/NumPy/simulation. Exigence : **100 % des résultats retrouvés**.
- Corriger chaque écart, puis refaire vérifier les points corrigés.

## 4. Clore
- Skill `audit-chapitre` (conformité au programme, hypothèses, étiquettes HP, Python autorisé).
- `npm run check` puis `npm run build && npm run e2e` si l'interface est touchée.
- Mettre à jour `PROGRESS.md` (ligne du chapitre : rédigé, vérifié, code exécuté, notes) et commiter :
  `feat(contenu): chapitre <n> <titre>`.
