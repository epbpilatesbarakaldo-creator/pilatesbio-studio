#!/usr/bin/env bash
# Corta un clip de ejercicio para la app: vertical 720 px, sin sonido, ~1 MB, con su póster.
# Uso: scripts/media_clip.sh <id_ejercicio> <vídeo_original> <segundo_inicio> <duración_s>
# Después, añade el id a MEDIA en src/data/media.ts (v('<id>')) y pasa npm test.
set -euo pipefail
id="$1"; src="$2"; ss="${3:-0}"; t="${4:-10}"
cd "$(dirname "$0")/.."
out="public/media/ejercicios/$id"
mkdir -p public/media/ejercicios
ffmpeg -y -loglevel error -ss "$ss" -t "$t" -i "$src" -an -vf "scale=720:-2,fps=30" \
  -c:v libx264 -preset veryfast -crf 30 -profile:v main -pix_fmt yuv420p -movflags +faststart "$out.mp4"
ffmpeg -y -loglevel error -ss 1 -i "$out.mp4" -frames:v 1 -vf "scale=480:-2" -q:v 5 "$out.jpg"
ls -la "$out.mp4" "$out.jpg"
