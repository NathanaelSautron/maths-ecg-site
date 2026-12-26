# Cadrage du programme — Maths approfondies & finance de marché

Mis à jour le 20 décembre 2026. Ce document remplace l'ancien cadrage à calendrier (`cadrage-phase0.md`, supprimé).

## 1. Objectif et profil
- **Objectif** : maîtriser les mathématiques approfondies ECG et leurs usages concrets en finance de marché et en gestion d'actifs, en allant au-delà du programme ECG lorsque la finance l'exige.
- **Profil** : ancien élève d'ECT qui maîtrisait très bien son programme mais dont les bases sont rouillées. Répartition cible : ~15 % rappels ECT, ~60 % maths approfondies, ~25 % au-delà et finance.
- **Principes d'accès** : aucun calendrier, aucun budget d'heures, aucun chapitre verrouillé. Les prérequis sont de simples conseils cliquables.

## 2. Audit BO spécial n°1 du 11 février 2021 (Annexe 2 — Mathématiques approfondies)
Vérification des modules 1 à 6 par rapport à l'annexe 2 (approfondies) et aux programmes d'appliquées / ECT :
- **Spécifiques aux appliquées (absents de l'annexe 2 approfondies)** : équations différentielles linéaires (`3.4`), chaînes de Markov (`5.4`), maximum de vraisemblance (`6.2`), SQL (`9.6`), graphes et Dijkstra (`9.7`).
- **Au-delà du programme ECG** : risque quadratique (explicitement exclu de l'annexe 2 et absent d'appliquées), méthode de Newton, complexité formelle, descente de gradient / `scipy.optimize`, multiplicateurs de Lagrange sous contraintes non linéaires, espérance conditionnelle continue, ainsi que les modules 7 et 8 (sauf `8.1` obligations, accessible dès le programme ECG).
- **Compléments signalés comme tels dans les chapitres (absents de l'annexe 2)** : notation $O$, composition et intégration des développements limités (la composition est explicitement hors programme), règle de d'Alembert et comparaison série-intégrale, écriture par blocs, règle de la chaîne générale, fonctions convexes de $n$ variables, quantiles, fonctions génératrices, quotient de Rayleigh, listes et dictionnaires Python.
- **Non exigible en approfondies (signalé dans les sommaires)** : procédé de Gram-Schmidt (les matrices orthogonales se limitent à $P^{-1} = {}^t P$), régression linéaire (présente en TP Python et comme application non exigible de la projection orthogonale). `pandas` est présent en ECT et appliquées, absent d'approfondies.
- **Notions d'annexe 2 intégrées aux sommaires** : espaces vectoriels abstraits ($\R_n[X]$, $\mathcal{M}_{n,p}(\R)$), base incomplète, projecteurs, hyperplans, binôme pour matrices qui commutent ; produit scalaire $\operatorname{tr}({}^t A B)$, orthogonal $F^\perp$, endomorphismes symétriques ; borne supérieure, fonctions trigonométriques / $\arctan$, sommes de Riemann, Rolle, prolongement $\mathcal{C}^1$, convexité et Jensen, changement de variable $\mathcal{C}^1$, convergence absolue ; topologie de $\R^n$, bornes atteintes, Schwarz, règle de la chaîne, DL d'ordre 1 et 2, lignes de niveau ; limite monotone, événements négligeables, espérance totale, fonction $\Gamma$ et lois $\gamma(\nu)$, lemme des coalitions, lois du min/max, couples discrets ; approximations de lois, inégalités de Markov et Bienaymé-Tchebychev, LGN, convergence en probabilité vs en loi, intervalles de confiance exacts et asymptotiques.

### Contrôle du 26 décembre 2026
Arrêté du 5 janvier 2021 (NOR ESRS2035776A), publié sur education.gouv.fr. L'annexe 2 a été lue sur des copies en ligne du texte officiel, car le fichier du ministère n'était lisible que jusqu'à l'annexe 1. Lecture par extraction automatique : en cas de doute sur une ligne, revenir au PDF officiel.

Notions du programme encore absentes des cours, ou seulement partielles :
- **Semestre 1** : formule du crible pour trois événements ; $\cos(a+b)$ et $\sin(a+b)$ ; fonction partie entière ; image d'un segment par une fonction continue ; matrices antisymétriques (vues seulement en exercice).
- **Semestre 2** : formule de Leibniz ; égalité du rang d'une matrice et de sa transposée.
- **Semestre 3** : éléments propres de $Q(f)$ pour un polynôme $Q$ ; espérance conditionnelle sachant un événement quelconque (le cours ne traite que $[X = x]$).
- **Semestre 4** : convergence de $f(X_n)$ vers $f(X)$ pour $f$ continue, en probabilité quand la limite $X$ est aléatoire (le cours ne traite que la limite constante) et en loi.
- **Travaux pratiques Python** : simulation de la loi de Cauchy par inversion ; fonction `ndtr` de `scipy.special`.

## 3. Carte des 10 modules (50 chapitres)
La référence exécutable est `content/carte.yaml` :
- **Module 0 — Remise à niveau ECT** (8 chapitres : `0.1` à `0.8`, dont 5 déjà rédigés ; SQL est en `9.6`).
- **Module 1 — Algèbre linéaire** (4 chapitres : `1.1` à `1.4`).
- **Module 2 — Algèbre bilinéaire** (3 chapitres : `2.1` à `2.3`, priorité haute).
- **Module 3 — Analyse** (4 chapitres : `3.1` à `3.4`, rédigés au besoin).
- **Module 4 — Fonctions de n variables et optimisation** (3 chapitres : `4.1` à `4.3`, priorité haute).
- **Module 5 — Probabilités approfondies** (4 chapitres : `5.1` à `5.4`, priorité haute).
- **Module 6 — Convergences et statistique** (3 chapitres : `6.1` à `6.3`, priorité haute).
- **Module 7 — Au-delà du programme ECG** (6 chapitres : `7.1` à `7.6`).
- **Module 8 — Finance** (7 chapitres : `8.1` à `8.7`).
- **Module 9 — Informatique** (8 chapitres : `9.1` à `9.8`, avec exercices exécutables et corrigés automatiquement).

## 4. Ordre de rédaction (Étape C)
1. `9.1 info-python` et `9.3 info-numpy` avant le Module 2.
2. Modules 1, 2, 4, 5, 6, 7, 8 dans cet ordre (sauf prérequis manquant).
3. Module 3 au fur et à mesure des besoins ; fiches courtes du Module 0 (`fonctions`, `integration`, `probabilites`) ; chapitres restants du Module 9 quand un module en a besoin.
