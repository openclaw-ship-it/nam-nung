#!/usr/bin/env sh
# Cut first N seconds from an audio file (default 3s).
# Usage: cut_preview.sh <input.mp3> <output.mp3> [seconds]
set -eu
IN="$1"
OUT="$2"
SEC="${3:-3}"

ffmpeg -y -hide_banner -loglevel error \
  -i "$IN" -t "$SEC" -c copy "$OUT"
