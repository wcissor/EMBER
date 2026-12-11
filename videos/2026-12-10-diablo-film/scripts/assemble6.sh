#!/usr/bin/env bash
# Assemble the v6 film's deliverables in out/ for one language, from its rendered picture (build/video6/<lang>) and
# its mix (build/audio6/<lang>).
#
# Before this, from the project folder (en or az):
#   (cd remotion && node scripts/cues6.mjs && node scripts/render.mjs --film=v6 --lang=en)   # the 18 scenes A–R
#   python3 scripts/audio/make_audio6.py en                                                  # mix.wav and nomusic.wav
# Then:  bash scripts/assemble6.sh en
#
#   out/diablo-v6-<lang>-1080.mp4      master, 1080×1080: the picture as rendered (CRF 16), AAC 320 kbps 48 kHz
#   out/diablo-v6-<lang>-nomusic.mp4   the same picture with the interface sound only, at its level in the full mix
#   out/diablo-v6-<lang>-preview.mp4   a light copy (about 5 Mbps, two passes) for sharing in chat
#
# The masters are never re-encoded: the sound is added to the picture as it is. Every stream is tagged BT.709 in the
# bitstream too, and level 4.1. Each file is written under a temporary name that still ends in .mp4 and renamed once
# ffmpeg exits cleanly.
set -euo pipefail
cd "$(dirname "$0")/.."
L=${1:-en}
case "$L" in en|az) ;; *) echo "usage: bash scripts/assemble6.sh en|az" >&2; exit 2 ;; esac
V=build/video6/$L
A=build/audio6/$L
O=out
mkdir -p "$O"
FF=(ffmpeg -y -hide_banner -loglevel error -stats)
TAGS=h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0:level=4.1
COLOUR=(-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
done_() { mv "$1.part.mp4" "$1.mp4" && echo "$1.mp4  $(du -h "$1.mp4" | cut -f1)"; }

# The picture: the 18 scenes joined without re-encoding, in the film's order.
: > "$V/list.txt"
for s in A B C D E F G H I J K L M N O P Q R; do
  [ -f "$V/$s.mp4" ] || { echo "missing $V/$s.mp4" >&2; exit 1; }
  echo "file '$s.mp4'" >> "$V/list.txt"
done
"${FF[@]}" -f concat -safe 0 -i "$V/list.txt" -c copy "$V/picture.part.mp4"
done_ "$V/picture"

# Masters: the picture as it is, with the mix or with the interface sound only.
for pair in "1080:mix" "nomusic:nomusic"; do
  name=${pair%%:*}; wav=${pair##*:}
  "${FF[@]}" -i "$V/picture.mp4" -i "$A/$wav.wav" -map 0:v:0 -map 1:a:0 -c:v copy -bsf:v "$TAGS" "${COLOUR[@]}" \
    -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart -shortest "$O/diablo-v6-$L-$name.part.mp4"
  done_ "$O/diablo-v6-$L-$name"
done

# The light copy for chat: two passes, the audio encoded again from the mix (not from the AAC).
log="$V/x264-preview"
"${FF[@]}" -i "$V/picture.mp4" -map 0:v:0 -c:v libx264 -preset slow -profile:v high -level:v 4.1 -pix_fmt yuv420p \
  -b:v 5M -maxrate 7M -bufsize 10M -g 60 "${COLOUR[@]}" -pass 1 -passlogfile "$log" -an -f mp4 /dev/null
"${FF[@]}" -i "$V/picture.mp4" -i "$A/mix.wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow -profile:v high -level:v 4.1 \
  -pix_fmt yuv420p -b:v 5M -maxrate 7M -bufsize 10M -g 60 "${COLOUR[@]}" -pass 2 -passlogfile "$log" \
  -c:a aac -b:a 192k -ar 48000 -ac 2 -movflags +faststart -shortest "$O/diablo-v6-$L-preview.part.mp4"
done_ "$O/diablo-v6-$L-preview"
rm -f "$log"*
