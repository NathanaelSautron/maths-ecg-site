#!/usr/bin/env bash
# PreToolUse (Edit|Write|MultiEdit|NotebookEdit) : interdit toute modification de source/.
# Code 2 = refus, le message sur stderr est renvoyé à Claude.
entree="$(cat)"
outil="$(printf '%s' "$entree" | jq -r '.tool_name // empty')"
if [ "$outil" = "Bash" ]; then
  # Filet de sécurité pour les commandes shell qui écriraient dans source/ (heuristique).
  cmd="$(printf '%s' "$entree" | jq -r '.tool_input.command // empty')"
  if printf '%s' "$cmd" | grep -Eq '(^|[;&|[:space:]])(rm|mv|truncate|shred|chmod|unlink)[[:space:]][^;&|]*source/|sed[[:space:]]+-i[^;&|]*source/|>>?[[:space:]]*"?[^[:space:];&|]*source/|tee[[:space:]][^;&|]*source/|cp[[:space:]][^;&|]*[[:space:]]"?[^[:space:]]*source/[^[:space:]]*"?[[:space:]]*($|[;&|])|git[[:space:]]+(rm|checkout|restore)[^;&|]*source/'; then
    echo "Refusé : cette commande semble modifier source/, qui est en lecture seule." >&2
    exit 2
  fi
  exit 0
fi
chemin="$(printf '%s' "$entree" | jq -r '.tool_input.file_path // .tool_input.notebook_path // empty')"
[ -z "$chemin" ] && exit 0
racine="${CLAUDE_PROJECT_DIR:-$(pwd)}"
case "$chemin" in /*) abs="$chemin" ;; *) abs="$racine/$chemin" ;; esac
abs="$(realpath -m "$abs")"
src="$(realpath -m "$racine/source")"
case "$abs/" in
  "$src"/*)
    echo "Refusé : source/ est en lecture seule (PDF officiels et manuels). Écris ton contenu dans content/." >&2
    exit 2 ;;
esac
exit 0
