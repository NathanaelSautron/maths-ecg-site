#!/usr/bin/env bash
# Télécharge Pyodide et n'en garde que le nécessaire (numpy, matplotlib, pandas, scipy et leurs dépendances)
# dans public/pyodide/, servi par le site (GitHub Pages) et en local. Idempotent.
set -euo pipefail
VERSION="314.0.8"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/public/pyodide"
CACHE="${XDG_CACHE_HOME:-$HOME/.cache}/maths-ecg"
TARBALL="$CACHE/pyodide-$VERSION.tar.bz2"
if [ -f "$DEST/.version" ] && [ "$(cat "$DEST/.version")" = "$VERSION" ]; then
  echo "Pyodide $VERSION déjà présent dans public/pyodide"; exit 0
fi
mkdir -p "$CACHE"
if [ ! -s "$TARBALL" ]; then
  echo "Téléchargement de Pyodide $VERSION (environ 340 Mo, une seule fois)…"
  curl -fsSL --retry 3 -o "$TARBALL.part" "https://github.com/pyodide/pyodide/releases/download/$VERSION/pyodide-$VERSION.tar.bz2"
  mv "$TARBALL.part" "$TARBALL"
fi
TMP="$(mktemp -d)"
tar -xjf "$TARBALL" -C "$TMP" pyodide/pyodide-lock.json
FILES=$(python3 - "$TMP/pyodide/pyodide-lock.json" <<'PY'
import json, sys
lock = json.load(open(sys.argv[1]))
P = lock["packages"]
seen = set()
def walk(n):
    if n in seen: return
    seen.add(n)
    for d in P[n].get("depends", []): walk(d)
for n in ["numpy", "matplotlib", "pandas", "scipy"]: walk(n)
core = ["pyodide.asm.mjs", "pyodide.asm.wasm", "pyodide.mjs", "pyodide.js", "python_stdlib.zip", "pyodide-lock.json"]
print(" ".join("pyodide/" + f for f in core + sorted(P[n]["file_name"] for n in seen)))
PY
)
tar -xjf "$TARBALL" -C "$TMP" $FILES
rm -rf "$DEST"; mkdir -p "$DEST"
cp "$TMP"/pyodide/* "$DEST"/
echo "$VERSION" > "$DEST/.version"
rm -rf "$TMP"
du -sh "$DEST"
