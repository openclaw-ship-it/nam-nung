#!/usr/bin/env sh
# Mix a background track under the main video's audio.
# Usage: mix_music.sh <video_in.mp4> <music.mp3> <output.mp4> [music_gain=0.15]
set -eu
VID="$1"
BGM="$2"
OUT="$3"
GAIN="${4:-0.15}"

ffmpeg -y -hide_banner -loglevel error \
  -i "$VID" -i "$BGM" \
  -filter_complex "[1:a]volume=${GAIN},aloop=loop=-1:size=2e9[bg];\
[0:a][bg]amix=inputs=2:duration=first:dropout_transition=0[aout]" \
  -map 0:v -map "[aout]" \
  -c:v copy -c:a aac -b:a 160k -shortest \
  -movflags +faststart \
  "$OUT"
