---
name: audit-chapitre
description: Auditer un chapitre rédigé (conformité au programme, hypothèses, étiquettes hors programme, Python autorisé, cohérence des chiffres, 11 parties, interface). À utiliser avant de déclarer un chapitre terminé ou quand l'utilisateur signale un doute.
---

# Audit d'un chapitre

Ne pas auditer son propre texte : confier les points mathématiques à `verificateur-maths` et l'interface à `testeur-interface`.

## Liste de contrôle
1. **Périmètre** : chaque rubrique du programme officiel (bon semestre) est couverte ; rien d'une autre année sans mention ;
   tout ce qui sort du programme porte « Hors programme ECG ».
2. **Hypothèses** : chaque énoncé du cours a toutes ses hypothèses ; les résultats admis par le programme sont marqués « (admis) ».
3. **Chiffres** : chaque valeur numérique (exemples, finance, pont, flashcards, réponses de tests) a été recalculée par
   `verificateur-maths` ; 100 % retrouvés.
4. **Cohérence** : mêmes hypothèses entre le problème finance, le pont et les exercices (par exemple LGD 100 % vs 60 %).
5. **Exercices** : 4 paliers, 3 indices, correction comme une copie, barème cohérent avec la correction.
6. **Code** : `npm run check:code` exécute solutions et tests ; seules les fonctions de l'annexe Python, sauf bloc HP.
7. **Finance** : probabilité historique vs risque-neutre distinguées ; limites du modèle dites.
8. **Sources** : pas de phrase reprise du manuel (`npm run check:source` contrôle les suites de 12 mots) ; pages du manuel indiquées.
9. **Tests** : entrée = 5 questions ; sortie ≥ 10, chacune liée à une étape ; les réponses attendues sont acceptées par le
   correcteur (`tests/unit/contenu.test.ts`).
10. **Interface** : `npm run build && npm run e2e -- --screens`, relire les captures (clair, sombre, mobile).

## Rapport
Tableau : point, verdict (OK / écart / doute), preuve (commande exécutée ou calcul), correction proposée.
Un point non exécuté s'écrit « non vérifié », jamais « OK ».
