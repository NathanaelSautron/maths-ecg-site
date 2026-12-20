#!/usr/bin/env bash
# Stop : lance npm run check. En cas d'échec, code 2 : Claude doit corriger avant de s'arrêter.
# Garde-fou contre les boucles : si Claude a déjà été relancé par ce hook (stop_hook_active), on laisse passer.
entree="$(cat)"
if [ "$(printf '%s' "$entree" | jq -r '.stop_hook_active // false')" = "true" ]; then
  echo "npm run check a déjà échoué une fois : arrêt autorisé, signale l'échec à l'utilisateur." >&2
  exit 0
fi
cd "${CLAUDE_PROJECT_DIR:-$(pwd)}" || exit 0
# Rien à vérifier si le dépôt n'a pas changé depuis le dernier commit.
if git diff --quiet HEAD -- . 2>/dev/null && [ -z "$(git ls-files --others --exclude-standard)" ]; then
  exit 0
fi
if ! sortie="$(npm run --silent check 2>&1)"; then
  printf 'npm run check échoue :\n%s\n' "$(printf '%s' "$sortie" | tail -40)" >&2
  exit 2
fi
exit 0
