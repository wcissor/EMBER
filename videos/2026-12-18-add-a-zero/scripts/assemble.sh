#!/bin/bash
# Join the beats, encode the master once (H.264 High, BT.709 limited range as the platforms expect) with the mix;
# then the no-music master (same picture, copied). Flat graphics keep the master small (about 6 MB), so it is
# also the file sent in chat.
#   scripts/assemble.sh       (after scripts/render.sh and scripts/make_audio.py)
# The beat files come from the headless browser's frames as full-range BT.601; the scale filter converts them.
set -euo pipefail
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
V=$ROOT/build/video
A=$ROOT/build/audio
O=$ROOT/out
NAME=voluntrack-add-a-zero-en
mkdir -p "$O"
ls "$V"/[0-9][0-9]-*.mp4 | sort | sed "s/^/file '/; s/$/'/" > "$V/list.txt"
CONV="scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p"
TAGS=(-color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709)
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$V/list.txt" -i "$A/mix.wav" -map 0:v -map 1:a -vf "$CONV" \
  -c:v libx264 -profile:v high -preset slow -crf 16 -x264-params keyint=60:min-keyint=30 "${TAGS[@]}" \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O/$NAME.tmp.mp4"
mv "$O/$NAME.tmp.mp4" "$O/$NAME.mp4"
ffmpeg -nostdin -v error -y -i "$O/$NAME.mp4" -i "$A/nomusic.wav" -map 0:v -map 1:a -c:v copy \
  -c:a aac -b:a 320k -ar 48000 -movflags +faststart "$O/$NAME-nomusic.tmp.mp4"
mv "$O/$NAME-nomusic.tmp.mp4" "$O/$NAME-nomusic.mp4"
ls -la "$O"/*.mp4
