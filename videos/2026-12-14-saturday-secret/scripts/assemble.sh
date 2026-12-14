#!/bin/bash
# Join each hook to the body, encode once (BT.709, limited range, as the platforms expect), add the sound.
#   scripts/assemble.sh [A B C]      (from the project folder, after scripts/render.sh and scripts/make_audio.py)
# The rendered pieces are full-range BT.601 (the headless browser's JPEG frames); the scale filter converts them exactly.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
V=$ROOT/build/video
A=$ROOT/build/audio
O=$ROOT/out
mkdir -p "$O"
for H in "${@:-A B C}"; do
  for h in $H; do
    printf "file '%s'\nfile '%s'\n" "$V/hook$h.mp4" "$V/body.mp4" > "$V/list-$h.txt"
    ffmpeg -v error -y -f concat -safe 0 -i "$V/list-$h.txt" -i "$A/$h/mix.wav" -map 0:v -map 1:a \
      -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
      -c:v libx264 -profile:v high -preset slow -crf 16 -x264-params keyint=60:min-keyint=30 \
      -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
      -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O/saturday-secret-en-$h.tmp.mp4"
    mv "$O/saturday-secret-en-$h.tmp.mp4" "$O/saturday-secret-en-$h.mp4"
    ffmpeg -v error -y -i "$O/saturday-secret-en-$h.mp4" -i "$A/$h/nomusic.wav" -map 0:v -map 1:a -c:v copy \
      -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O/saturday-secret-en-$h-nomusic.tmp.mp4"
    mv "$O/saturday-secret-en-$h-nomusic.tmp.mp4" "$O/saturday-secret-en-$h-nomusic.mp4"
    echo "out/saturday-secret-en-$h.mp4 and -nomusic.mp4"
  done
done
