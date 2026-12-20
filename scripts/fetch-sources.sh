#!/usr/bin/env bash
# Récupère source/ depuis le dépôt privé maths-ecg-sources (programmes et manuels PDF).
# source/ reste ignoré par git. Les tableurs Major Prépa restent uniquement en local.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/source"
REPO="${MATHS_ECG_SOURCES_REPO:-https://github.com/NathanaelSautron/maths-ecg-sources.git}"

if [ -d "$DEST" ] && [ -f "$DEST/programme-officiel-1.pdf" ] && [ -f "$DEST/manuel-2.pdf" ]; then
  echo "source/ déjà présent localement."
  exit 0
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
git clone --depth 1 "$REPO" "$TMP/sources"
mkdir -p "$DEST"
if [ -d "$TMP/sources/source" ]; then
  cp -rn "$TMP/sources/source/." "$DEST/"
else
  cp -rn "$TMP/sources/." "$DEST/"
  rm -rf "$DEST/.git"
fi
echo "source/ récupéré depuis $REPO (non suivi par git)."
