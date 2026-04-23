#!/usr/bin/env sh
# Overlay an X-handle PNG badge on top-left of video with fade-in.
# Usage: overlay_badge.sh <video.mp4> <badge.png> <output.mp4> [x=60] [y=120]
set -eu
VID="$1"
BADGE="$2"
OUT="$3"
X="${4:-60}"
Y="${5:-120}"

ffmpeg -y -hide_banner -loglevel error \
  -i "$VID" -i "$BADGE" \
  -filter_complex "[1:v]format=rgba,fade=in:st=0:d=0.4:alpha=1[b];\
[0:v][b]overlay=${X}:${Y}:enable='between(t,0,1e9)'[v]" \
  -map "[v]" -map 0:a? \
  -c:v libx264 -preset veryfast -crf 20 -c:a copy \
  -movflags +faststart \
  "$OUT"
