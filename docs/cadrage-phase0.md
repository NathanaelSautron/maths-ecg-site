# Phase 0 : cadrage

Rédigé le 20 décembre 2026. Rien n'est codé : ce document attend ton accord.

## 1. Sources : état de lecture

| Fichier | Contenu | Lisible | Usage |
|---|---|---|---|
| `source/programme-officiel-1.pdf` | Programme ECG maths appliquées, 1re année (BO 2021), 31 p. | Oui, texte | **Périmètre** S1 et S2 |
| `source/programme-officiel-2.pdf` | Programme ECG maths appliquées, 2e année (BO 2021), 26 p. | Oui, texte | **Périmètre** S3 et S4 |
| `source/programme-ect.pdf` | Programme ECT 1re et 2e années (BO 2021), 74 p. | Oui, texte | Mesure de l'écart ECT/ECG |
| `source/manuel-2.pdf` | Ellipses, *Maths appliquées – Informatique, ECG 2e année*, 4e éd. 2022, 806 p. | Oui, texte ; formules mal extraites (ℝ, ℳ, fractions perdus) | Ordre, méthodes, niveau pour la 2e année |
| `source/manuel-1.pdf` | **Absent** (tome 1 de 1re année de la même collection) | — | Pas de numéros de page pour la 1re année |
| `source/complements-approfondies.pdf` | Ellipses, *Method' maths approfondies ECG 1 et 2*, version allégée, 502 p. | **Scan sans texte** : lecture page par page en image | Source du ch. 25 (compléments hors programme) uniquement |
| `source/annales/repertoires/` | Répertoires Major Prépa (tableurs) : thèmes, difficulté et liens des annales appliquées et approfondies | Oui | Fréquence des thèmes ; liens vers de vraies annales. Aucun sujet PDF : nos sujets restent « type concours » |

Pages du manuel 2 : **page du PDF = page imprimée + 7**, vérifié en 5 points (p. 13, 23, 113, 443, 673). Les renvois du site donneront la page imprimée.

Method' allégé : le décalage entre pages n'est **pas constant** (PDF 170 = p. 164, PDF 390 = p. 390), car des pages ont été retirées. Chaque renvoi sera vérifié en image.

Non retenu : le *Formulaire maths approfondies* (autre option, sans méthodes, sans exemples).

## 2. Écart ECT → ECG appliquées (lu dans les deux programmes)

**Déjà vu en ECT**, à consolider : logique et ensembles, suites usuelles, fonctions (limites, continuité, dérivation, convexité), intégrale sur un segment et intégration par parties, systèmes et pivot de Gauss, puissances de matrices, diagonalisation **guidée** (valeurs propres par polynôme annulateur fourni, taille ≤ 3), intégrales sur [a, +∞[ par calcul direct, probabilités finies, couples **finis**, covariance, géométrique et Poisson (résultats admis), lois à densité usuelles, Markov et Bienaymé-Tchebychev, loi faible des grands nombres, intervalle de confiance par Bienaymé-Tchebychev, **SQL** (déjà au programme ECT de 1re année), Python de base.

**Nouveau en ECG appliquées** :
- Algèbre linéaire : ℝⁿ, sous-espaces vectoriels, familles libres, bases, dimension, rang, noyau, image, théorème du rang, espaces 𝓜ₙ,ₚ(ℝ) et ℝₙ[x], matrice d'une application linéaire, changement de base, matrices semblables, spectre, critère de diagonalisabilité, matrices symétriques.
- Analyse : négligeabilité et équivalents, développements limités à l'ordre 2, suites uₙ₊₁ = f(uₙ) et inégalité des accroissements finis, séries de Riemann, critères de comparaison (séries et intégrales), séries Σnqⁿ⁻¹, Σn(n−1)qⁿ⁻², série exponentielle, convergence absolue, équations différentielles linéaires (ordres 1 et 2), **systèmes différentiels** X′ = AX.
- Fonctions de deux variables : continuité, dérivées partielles, gradient, hessienne, théorème de Schwarz, points critiques, extrema par les valeurs propres de la hessienne, point col.
- Probabilités : espaces probabilisés généraux, variables discrètes infinies avec théorème de transfert, couples **infinis**, loi du min et du max, stabilité des lois binomiale et de Poisson, lemme des coalitions, théorème de transfert à densité, transformations (X², eˣ, −ln(1−U)/λ), **convergence en loi et théorème limite central**, approximations, estimateur du maximum de vraisemblance, intervalle de confiance asymptotique.
- Chaînes de Markov, graphes (matrice d'adjacence, chemins, connexité), statistiques univariées et bivariées avec régression.
- Informatique : algorithmes sur listes, dichotomie, glouton, Dijkstra, pandas, numpy.linalg, simulations, `odeint`.

## 3. Classement : ton tableau corrigé

Vérifié avec les deux programmes. Changements :

1. **SQL : de B à C.** Il est déjà au programme ECT, et le programme ECG n'exige que `SELECT … FROM … WHERE`, `INSERT`, `DELETE`, `UPDATE`, `INNER JOIN … ON` et `CREATE TABLE`.
2. **Graphes : en C, sauf les graphes probabilistes**, qui passent en A avec les chaînes de Markov dont ils sont le support. La matrice d'adjacence et les chemins sont un prérequis rapide.
3. **Intégrales généralisées, comparaison et DL, espaces vectoriels : en B mais placés tôt**, car ils sont prérequis de trois chapitres A (densités, diagonalisation, optimisation).
4. **Optimisation : le programme d'appliquées s'arrête aux extrema libres sur un ouvert de ℝ².** Pas de contrainte, pas de n variables. Pour l'allocation de portefeuille, j'ajoute un complément étiqueté « Hors programme ECG ».
5. **Couples : uniquement discrets en appliquées.** Pas de couples à densité ni de convolution. Les propriétés de l'espérance et de la variance des sommes sont admises pour des variables quelconques.

## 4. Carte des chapitres

Ordre = ordre d'étude (prérequis respectés). « M2 p. » = page imprimée du manuel 2 ; « tome 1 » = page inconnue tant que le manuel de 1re année manque. Heures = cours + exercices + code, révisions espacées non comprises.

| # | Chapitre | Niv. | Prérequis | ECT | Manuel | h | Pont finance | Projet débloqué |
|---|---|---|---|---|---|---|---|---|
| 1 | Raisonnement, ensembles, sommes, récurrence | C | — | vu | tome 1 | 1 | — | — |
| 2 | Polynômes | C | 1 | vu | tome 1 | 1 | Taux actuariel comme racine d'un polynôme | — |
| 3 | Suites réelles, récurrentes uₙ₊₁ = f(uₙ), accroissements finis | B | 1 | partiel | tome 1 ; M2 ch. 6 p. 181 | 3 | Actualisation, rentes, emprunt | — |
| 4 | Fonctions d'une variable : limites, continuité, dérivation, convexité | B | 3 | vu | tome 1 | 2,5 | Prix d'une obligation en fonction du taux | — |
| 5 | Systèmes linéaires et calcul matriciel | A | 1 | vu | tome 1 | 2,5 | Tableau entrée-sortie, réplication d'un actif | — |
| 6 | Intégration sur un segment | B | 4 | vu | tome 1 | 2 | Capitalisation continue | — |
| 7 | Séries numériques (1re année, compléments de 2e année) | B | 3 | partiel | tome 1 ; M2 ch. 7 p. 201 | 2,5 | Perpétuité, obligation, rente infinie | — |
| 8 | Négligeabilité, équivalents, développements limités | B | 4, 7 | **nouveau** | M2 ch. 8 p. 221 | 2,5 | Duration, convexité ; delta et gamma | **P1 Obligation** (avec 3, 4, 7) |
| 9 | Intégrales généralisées | B | 6, 8 | partiel | M2 ch. 9 p. 249 | 2,5 | Prérequis des densités | — |
| 10 | Espaces probabilisés, conditionnement, indépendance | A | 1 | vu (fini) | tome 1 | 2 | Bayes : défaut sachant un signal | — |
| 11 | Variables aléatoires discrètes et lois usuelles | A | 7, 10 | partiel | tome 1 | 3,5 | Rendement et risque : espérance, variance | **P2 Arbre binomial** (avec 5) |
| 12 | ℝⁿ, espaces vectoriels, applications linéaires, changement de base | B | 5 | **nouveau** | M2 ch. 1 à 3 p. 1-106 | 4 | Facteurs de risque comme base | — |
| 13 | Couples discrets, min et max, covariance, suites de variables | A | 11 | partiel | M2 ch. 11 à 14 p. 303-432 | 4 | Portefeuille à deux actifs, diversification | — |
| 14 | Diagonalisation | A | 12 | partiel | M2 ch. 4 p. 107 | 4 | Puissances d'une matrice ; idée de l'ACP | — |
| 15 | Équations et systèmes différentiels | B | 6, 14 | **nouveau** | tome 1 ; M2 ch. 5 p. 155 | 3 | Capitalisation continue, retour à la moyenne d'un taux | — |
| 16 | Statistiques univariées et bivariées, régression | B | 13 | partiel | tome 1 ; M2 ch. 10 p. 283 | 2,5 | Bêta d'une action | — |
| 17 | Graphes | **B** | 5 | **nouveau** | tome 1 | 2 | Réseau d'expositions interbancaires | — |
| 18 | Chaînes de Markov | A | 14, 17, 11 | **nouveau** | M2 ch. 16 p. 475 ; ch. 23 p. 751 | 3 | Migration de notation de crédit | — |
| 19 | Python : bases, numpy, simulation, pandas | A | — (en continu) | partiel | tome 1 ; M2 ch. 22 p. 701 | 3,5 | Simulation de trajectoires | — |
| 20 | Variables à densité, lois usuelles, transferts | A | 9, 11 | partiel | M2 ch. 17-18 p. 499-596 | 5 | Loi log-normale du prix ; queues épaisses | — |
| 21 | Convergences et approximations, théorème limite central | A | 13, 20 | partiel | M2 ch. 19 p. 597 | 4 | Monte-Carlo, VaR | **P3 Monte-Carlo** (avec 19, 22) |
| 22 | Estimation ponctuelle et par intervalle de confiance | A | 21 | partiel | M2 ch. 20 p. 627 ; ch. 23 p. 751 | 4 | Intervalle de confiance sur un rendement moyen | **P4 Black-Scholes** (avec P2, P3) |
| 23 | SQL | C | — | vu | M2 ch. 21 p. 665 | 1 | Base de transactions, jointure clients-ordres | — |
| 24 | Fonctions de deux variables et optimisation | A | 8, 14 | **nouveau** | M2 ch. 15 p. 433 | 5 | Allocation entre deux actifs | **P5 Produit structuré** (avec P1, P4) |
| 25 | Compléments **« Hors programme ECG »** : produit scalaire, projection orthogonale (moindres carrés), matrices symétriques en base orthonormée et ACP, Lagrange en 2 ou 3 variables, portefeuille de Markowitz | — | 14, 16, 24 | **nouveau** | Method' ch. 8 p. 157-171 ; ch. 16 p. 359-374 (contrainte linéaire p. 374) | 3 | ACP des taux, frontière efficiente | **P6 Couverture et risque** (avec P4, 21, 22) |
| | **Total des chapitres** | | | | | **73** | | |

Ces heures sont mes estimations : le programme et le manuel n'en donnent aucune.

## 5. Budget sur 100 h

| Poste | h |
|---|---|
| Diagnostic initial | 1 |
| 25 chapitres | 73 |
| Révisions espacées (FSRS, environ 35 min par semaine) | 6 |
| Parcours ingénierie financière : P1 2 h, P2 3 h, P3 3 h, P4 3 h, P5 2 h, P6 2 h | 15 |
| Mode concours : un sujet blanc complet et des parties chronométrées | 5 |
| **Total** | **100** |

### Ce qui est sacrifié

- **Le niveau concours n'est visé que pour les chapitres A, sur les exercices classiques.** Avec 3,5 à 5 h par chapitre A, tu sauras traiter les parties standard d'un sujet, pas les dernières questions des problèmes difficiles. Un préparationnaire ECG passe 4 à 6 fois plus de temps par chapitre.
- **Seulement 5 h de mode concours**, soit un sujet complet et quelques parties, quand un candidat en fait une vingtaine. C'est le premier poste à augmenter si tu dépasses les 10 h par semaine.
- **Chapitres B au niveau « solide »** : méthodes et exercices classiques, peu d'exercices de type concours.
- **Chapitres C au strict nécessaire** : logique, polynômes, graphes (sans la centralité, non exigible), SQL (révision ECT).
- **Les compléments hors programme sont limités à 3,5 h** : pas d'algèbre bilinéaire complète, seulement ce qui sert à l'ACP et à Markowitz.
- **Les projets P4 à P6 sont compacts** (2 à 3 h chacun). Si le temps manque, P1 à P3 restent prioritaires, comme tu l'as demandé.
- **Démonstrations** : le programme marque beaucoup de résultats comme admis. Je ne démontre que ce qui sert de méthode (Bienaymé-Tchebychev, absence de mémoire, formules de séries, etc.).

## 6. Planning (10 h par semaine, du 21 décembre 2026 au 28 février 2027, soit 10 semaines)

| Semaine | Contenu | h |
|---|---|---|
| S1 (21 déc.) | Diagnostic ; ch. 1, 2, 3, 5 | 9,5 |
| S2 (28 déc.) | Ch. 4, 6, 7, 8 | 9,5 |
| S3 (4 janv.) | **P1 Obligation** ; ch. 9, 10, 11 | 10 |
| S4 (11 janv.) | Ch. 12, 13 ; **P2 Arbre binomial** (début) | 10 |
| S5 (18 janv.) | P2 (fin) ; ch. 14, 15 | 10 |
| S6 (25 janv.) | Ch. 16, 17, 18, 19 | 10 |
| S7 (1er févr.) | Ch. 20, 21 | 9 |
| S8 (8 févr.) | Ch. 22, 23 ; **P3 Monte-Carlo** | 8,5 |
| S9 (15 févr.) | Ch. 24, 25 ; **P4 Black-Scholes** | 11,5 |
| S10 (22 févr.) | **P5, P6** ; sujet blanc ; révision finale | 10 |

Les révisions espacées (environ 35 min) sont comprises dans chaque semaine. Le planning de l'application se recalcule selon le diagnostic : un chapitre réussi au test d'entrée libère ses heures pour les exercices.

## 7. Architecture proposée

Je garde la pile demandée (Vite, React, TypeScript, KaTeX, Pyodide, sql.js, Zod, ts-fsrs), avec cinq ajustements.

1. **Fichier HTML unique et Python.** Pyodide avec numpy et matplotlib pèse environ 30 Mo. On ne peut pas l'intégrer raisonnablement dans un seul fichier HTML. Proposition : le fichier unique contient tout le site et sql.js (environ 1 Mo, intégré). Pyodide se charge depuis un CDN au premier clic sur « Exécuter » : Python demande donc une connexion internet, même hors GitHub Pages.
2. **Correction des exercices rédigés.** Une copie de type concours ne se corrige pas automatiquement de façon fiable. Les tests d'entrée et de sortie et les questions d'étape sont corrigés automatiquement (QCM, valeur numérique, expression vérifiée par évaluation en plusieurs points). Pour les exercices rédigés, tu compares ta copie à la correction et tu coches les points du barème obtenus. Ce score alimente la maîtrise par chapitre et le carnet d'erreurs.
3. **Format du contenu.** Un dossier par chapitre : `content/<id>/chapitre.yaml` (métadonnées, prérequis, niveau, pages), `cours/*.md` (un écran par fichier, Markdown + `$…$`), `exercices.yaml`, `flashcards.yaml`, `tests.yaml`. Le YAML se relit et se modifie mieux que le JSON. La validation Zod et la compilation KaTeX se font au build et dans le hook PostToolUse.
4. **Sauvegarde.** `localStorage` avec un schéma versionné et des migrations. Attention : la version GitHub Pages et le fichier local ont deux stockages séparés. L'export/import JSON sert aussi à passer de l'un à l'autre.
5. **GitHub Pages et dépôt privé.** Pages sur un dépôt privé demande un compte GitHub payant. Sinon : un dépôt public séparé qui ne reçoit que le build (vérifié sans `source/`), ou seulement le fichier HTML unique.

Configuration Claude Code : comme demandé (CLAUDE.md, PROGRESS.md, quatre skills, quatre sous-agents, hooks, `.mcp.json` Playwright). Chromium est préinstallé ici, donc le MCP Playwright a de bonnes chances de fonctionner ; je le testerai en phase 1 et te dirai ce qu'il en est. Le hook `SessionStart` installera aussi SymPy et NumPy pour `verificateur-maths`. Le hook `Stop` utilisera le champ `stop_hook_active` contre les boucles infinies.

## 8. Questions

1. As-tu le **tome 1 (1re année) de maths appliquées** de la même collection, en PDF avec texte ? Sans lui, 12 chapitres n'auront pas de numéro de page.
2. **Chapitre pilote** : je propose le ch. 11 *Variables aléatoires discrètes* (niveau A, écart ECT réel, pont rendement/risque, simulation Python, débloque l'arbre binomial). Autre candidat : ch. 14 *Diagonalisation*.
3. **Calendrier** : départ le 21 décembre, 10 h chaque semaine, y compris pendant les fêtes ?
4. **Exercices rédigés** : l'auto-correction avec barème à cocher te convient-elle ?
5. **Python hors ligne** : acceptes-tu que Python demande internet dans le fichier HTML unique ?
6. **Hébergement** : GitHub Pages (compte payant ou dépôt public séparé) ou seulement le fichier HTML unique ?
7. **Annales** : en as-tu ? Sinon tous les sujets restent « type concours ».

## 9. Décisions du 20 décembre 2026

- **Option** : maths appliquées (programme officiel) + compléments approfondies étiquetés « Hors programme ECG ».
- **Annales** : pas de PDF de sujet. Les répertoires Major Prépa servent à pondérer les thèmes et à donner des liens vers de vraies annales, cités « d'après le répertoire Major Prépa ». Les sujets écrits par nous restent « type concours ».
- **Fréquence mesurée** sur 44 exercices ou parties des sujets ECG appliquées 2023-2025 (mots-clés, comptage approximatif) : Python 21, suites 13, densités 13, discrètes et couples 12, **graphes 12**, diagonalisation 12, espaces vectoriels 11, équations différentielles 10, convergences 8, Markov 7, séries 7, DL 7, intégrales généralisées 5, SQL 4. Conséquence : **graphes de C à B** (2 h, pris sur SQL et sur les compléments).
- **Interface** : reprise de l'identité visuelle de `finance-prep` (hub éditorial, serif Libre Baskerville, Plus Jakarta Sans, JetBrains Mono, cartes, barre latérale, mode clair/sombre). **`finance-prep` n'est jamais modifié** : le clone de référence est en lecture seule, hors du dépôt. Les effets « casino », le curseur pixel-art et les étincelles ne sont pas repris, conformément à « pas de gamification ».
- **Hébergement** : GitHub Pages par GitHub Actions, plus le fichier HTML unique.
- **Choix par défaut** (non contredits) : pas de tome 1 ; pilote = variables aléatoires discrètes ; départ le 21 décembre à 10 h par semaine ; barème à cocher ; Python en ligne dans le fichier unique.
