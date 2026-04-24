#!/usr/bin/env sh
# Burn an .ass subtitle file into a video.
# Usage: burn_captions.sh <input.mp4> <subs.ass> <output.mp4>
#   Subs file path is escaped for FFmpeg's filtergraph parser.
set -eu
IN="$1"
SUBS="$2"
OUT="$3"

# Escape for filtergraph: ':' and '\' and ',' are problematic.
ESC_SUBS=$(printf '%s' "$SUBS" | sed -e 's/\\/\\\\\\\\/g' -e "s/'/'\\\\\\\\''/g" -e 's/:/\\\\:/g')

ffmpeg -y -hide_banner -loglevel error \
  -i "$IN" \
  -vf "ass='${ESC_SUBS}':fontsdir=/usr/share/fonts" \
  -c:v libx264 -preset veryfast -crf 20 \
  -c:a copy \
  -movflags +faststart \
  "$OUT"
