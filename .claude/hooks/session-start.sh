#!/usr/bin/env bash
# SessionStart : installe ce qui manque (dépendances npm, Pyodide, paquets Python du vérificateur)
# puis affiche l'état de PROGRESS.md. Ne bloque jamais la session.
cd "${CLAUDE_PROJECT_DIR:-$(dirname "$0")/../..}" || exit 0
{
  if [ ! -d node_modules ] || [ package-lock.json -nt node_modules/.package-lock.json ]; then
    npm ci --no-audit --no-fund --loglevel=error || npm install --no-audit --no-fund --loglevel=error
  fi
  bash scripts/fetch-pyodide.sh || echo "Pyodide non installé : le Python du site ne marchera qu'avec internet."
  python3 -c "import sympy, numpy, scipy, matplotlib" 2>/dev/null \
    || pip install -q sympy numpy scipy matplotlib pandas 2>/dev/null \
    || echo "Paquets Python du vérificateur non installés."
} >&2
echo "=== PROGRESS.md (début) ==="
sed -n '1,40p' PROGRESS.md 2>/dev/null || echo "PROGRESS.md absent."
exit 0
