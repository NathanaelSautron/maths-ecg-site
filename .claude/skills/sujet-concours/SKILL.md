---
name: sujet-concours
description: Créer un sujet ou une partie « type concours » (mode concours, exercices de palier 3-4), avec barème et corrigé, en respectant la règle d'attribution des annales. À utiliser pour le mode concours (phase 4) et les exercices type concours.
---

# Sujet type concours

## Règle d'attribution (absolue)
- Un sujet n'est attribué à un concours et une année (« ECRICOME 2024 », « EML 2023 »…) **que si son PDF est dans
  `source/annales/`**. Sinon : `origine: type concours`. Les tableurs `source/annales/repertoires/*.xlsx` donnent des
  titres et thèmes, **pas** les sujets : ils ne suffisent pas à attribuer.
- Si un PDF d'annale est présent : s'en inspirer pour la structure et le niveau, mais rédiger un énoncé original
  (pas de recopie). Indiquer « inspiré de <concours> <année> » seulement dans ce cas.

## Construction
1. Choisir les thèmes selon leur fréquence dans les annales (cadrage, § 9 : Python, suites, densités, discrètes et couples,
   graphes, diagonalisation…) et les chapitres validés par l'utilisateur.
2. Un fil conducteur (si possible finance), 3 à 5 parties progressives, questions intermédiaires qui donnent les résultats
   (« Montrer que… ») pour ne pas bloquer.
3. Au moins une question Python, rédigée dans le style des sujets (compléter une fonction).
4. Durée annoncée, barème sur 20 par critères vérifiables, corrigé rédigé comme une copie.
5. Faire vérifier par `verificateur-maths` (énoncé sans corrigé), corriger les écarts, exécuter le code (`npm run check`).
