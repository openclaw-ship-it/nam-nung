#!/usr/bin/env sh
# Pad/scale any video into 1080x1920 (9:16) with black bars.
# Usage: to_9_16.sh <input.mp4> <output.mp4>
set -eu
IN="$1"
OUT="$2"

ffmpeg -y -hide_banner -loglevel error \
  -i "$IN" \
  -vf "scale=1080:1920:force_original_aspect_ratio=decrease,\
pad=1080:1920:(ow-iw)/2:(oh-ih)/2:black,setsar=1" \
  -r 30 -c:v libx264 -preset veryfast -crf 20 \
  -c:a aac -b:a 128k -ac 2 -ar 44100 \
  -movflags +faststart \
  "$OUT"
