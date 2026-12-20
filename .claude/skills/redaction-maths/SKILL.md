---
name: redaction-maths
description: Règles de rédaction mathématique du site (énoncés rigoureux, corrections comme une copie, notations ECG, KaTeX dans le YAML). À utiliser dès qu'on écrit ou corrige du contenu dans content/.
---

# Rédaction mathématique

## Rigueur
- Chaque théorème avec **toutes** ses hypothèses (existence, convergence absolue, indépendance, positivité, $p \in ]0,1[$…).
  Reformuler, ne jamais recopier le manuel. Ce que le programme admet : écrire « (admis) ».
- Respecter le périmètre de l'année : un outil de 2e année dans un chapitre de 1re année → « complément 2e année »
  ou contourner (sommes partielles, série harmonique au lieu de Riemann/équivalents). Hors du programme ECG → « Hors programme ECG ».
- Notations du programme : $X \hookrightarrow \mathcal{B}(n,p)$, $\llbracket a, b \rrbracket$ avec $(a,b) \in \N^2$ si le programme le dit,
  $\leqslant$, $\E$, $\V$, $\Cov$.
- Tout nombre affiché doit être **recalculé** (SymPy, fractions exactes) avant d'être écrit. Arrondis : préciser « à $10^{-3}$ près ».

## Pédagogie (profil : ancien ECT, vise la finance)
- Étape = intuition (une image concrète) → exemple chiffré → énoncé rigoureux → piège fréquent → une question auto-corrigée.
- Méthodes « Si on me demande X, je fais Y », numérotées, applicables en copie.
- Exercices : palier 1 application directe, 2 classique, 3 type concours, 4 défi. Indices progressifs : le 1er oriente,
  le 3e donne presque la clé.
- Corrections rédigées comme une **copie de concours** : annoncer l'existence avant le calcul, citer le théorème,
  conclure par une phrase. Barème de critères vérifiables (cases à cocher).
- Finance : chiffres réalistes, distinguer probabilité **historique** et **risque-neutre**, dire les **limites** du modèle.

## Format YAML + Markdown + KaTeX
- Préférer les blocs `|` : les antislashs y sont littéraux (`$\frac12$`). Entre guillemets doubles, les doubler (`"$\\frac12$"`).
- Décimaux à la française dans les formules : `0{,}02`. Dans le texte : 0,02.
- Questions numériques : `reponse` en décimal (le correcteur accepte virgule, point, fraction `a/b`), `tolerance` adaptée
  à la précision demandée dans l'énoncé.
- QCM : `reponses` = indices à partir de 0 ; plusieurs bonnes réponses possibles (l'élève doit toutes les cocher).
- Python : seulement les fonctions de l'annexe du programme (`numpy`, `numpy.random as rd`, `matplotlib.pyplot`, boucles,
  `range`, `len`…). Pas de `math.comb`, ni de compréhensions avec `sum(1 for …)`, ni de `%` si l'annexe ne les cite pas.
