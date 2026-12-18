#!/bin/bash
# Join the beats, encode once (BT.709, limited range, as the platforms expect) and add the sound; then the same picture
# with the sound that has no score, for adding a sound in the app.
#   scripts/assemble.sh      (after scripts/render.sh and scripts/make_audio.py)
# The rendered beats are full-range BT.601 (the headless browser's JPEG frames); the scale filter converts them exactly.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
V=$ROOT/build/video
A=$ROOT/build/audio/A
O=$ROOT/out
NAME=sifir-az
mkdir -p "$O"
: > "$V/list.txt"
while read -r name a b shot; do
  [ -s "$V/$name.mp4" ] || { echo "missing $name: run scripts/render.sh" >&2; exit 1; }
  printf "file '%s'\n" "$V/$name.mp4" >> "$V/list.txt"
done < <(python3 -I "$HERE/beats.py" "$ROOT/build/cues-A.json")
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$V/list.txt" -i "$A/mix.wav" -map 0:v -map 1:a \
  -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -profile:v high -preset slow -crf 16 -x264-params keyint=60:min-keyint=30 \
  -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O/$NAME.tmp.mp4"
mv "$O/$NAME.tmp.mp4" "$O/$NAME.mp4"
ffmpeg -nostdin -v error -y -i "$O/$NAME.mp4" -i "$A/nomusic.wav" -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O/$NAME-nomusic.tmp.mp4"
mv "$O/$NAME-nomusic.tmp.mp4" "$O/$NAME-nomusic.mp4"
# a lighter copy for sending in a chat (about 2.5 Mbit/s; the master itself runs near 4)
ffmpeg -nostdin -v error -y -i "$O/$NAME.mp4" -map 0 -c:v libx264 -profile:v high -preset slow -b:v 2500k -maxrate 3M \
  -bufsize 5M -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
  -c:a copy -movflags +faststart "$O/$NAME-light.tmp.mp4"
mv "$O/$NAME-light.tmp.mp4" "$O/$NAME-light.mp4"
echo "out/$NAME.mp4, out/$NAME-nomusic.mp4 and out/$NAME-light.mp4"
