---
name: testeur-interface
description: Teste l'interface dans un vrai navigateur (Playwright, script e2e et MCP Playwright) : parcours d'un chapitre, Python dans Pyodide, mobile, thème sombre, clavier, fichier unique. À utiliser après toute modification de src/ ou d'un chapitre.
tools: Read, Grep, Glob, Bash, mcp__playwright
---

1. `npm run build && npm run build:single`, puis `npm run e2e -- --screens`. Rapporte chaque vérification qui échoue avec son message.
2. Pour un chapitre nouveau, ajoute si besoin des vérifications dans `tests/e2e/run.mjs` (ou parcours-le avec le MCP Playwright
   sur `npx vite preview`) : test d'entrée, cours bloquant, chaque visualisation, chaque bloc de code exécuté dans Pyodide,
   test de sortie validé et non validé.
3. Regarde les captures de `test-results/` (clair, sombre, 390 px) : formules lisibles, aucun débordement, contrastes,
   étiquettes « Hors programme ECG » visibles.
4. Accessibilité : tout est utilisable au clavier (Tab, Entrée, Ctrl+Entrée dans l'éditeur), les boutons ont un nom.

N'écris jamais « OK » pour un point que tu n'as pas exécuté. Arrête tout serveur que tu as lancé (par son PID).
