#!/usr/bin/env bash
# PostToolUse (Edit|Write|MultiEdit) : si le fichier modifié est dans content/, valide son chapitre
# (schéma Zod + formules KaTeX). Code 2 = l'erreur est renvoyée à Claude pour correction.
entree="$(cat)"
chemin="$(printf '%s' "$entree" | jq -r '.tool_input.file_path // empty')"
[ -z "$chemin" ] && exit 0
racine="${CLAUDE_PROJECT_DIR:-$(pwd)}"
case "$chemin" in /*) abs="$chemin" ;; *) abs="$racine/$chemin" ;; esac
case "$(realpath -m "$abs")/" in
  "$(realpath -m "$racine/content")"/*) ;;
  *) exit 0 ;;
esac
cd "$racine" || exit 0
if ! sortie="$(npx --no-install tsx scripts/build-content.ts --check "$abs" 2>&1)"; then
  printf 'Contenu invalide après modification de %s :\n%s\n' "$chemin" "$sortie" >&2
  exit 2
fi
exit 0
