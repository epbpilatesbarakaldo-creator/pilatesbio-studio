#!/usr/bin/env bash
# Construye la app y publica dist/ en la rama deploy (la que descarga Plesk).
set -euo pipefail
cd "$(dirname "$0")/.."
npm run build
TMP=$(mktemp -d)
cp -r dist/. "$TMP/"
python3 scripts/empaquetar_acceso.py "$TMP"   # la app solo se sirve tras la contraseña (despliegue/acceso)
git worktree add -f "$TMP-wt" deploy 2>/dev/null || git worktree add -f --orphan -b deploy "$TMP-wt"
find "$TMP-wt" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -r "$TMP/." "$TMP-wt/"
cd "$TMP-wt" && git add -A && (git commit -q -m "Publicar $(date +%F\ %H:%M)" || echo "Sin cambios")
cd - >/dev/null && git worktree remove --force "$TMP-wt"
echo "Rama deploy actualizada. Haz git push origin deploy."
