#!/usr/bin/env bash
# Assemble the deliverables in out/ from the rendered picture (build/video) and the mix (build/audio).
#
# Before this, from the project folder:
#   (cd remotion && node scripts/render.mjs && node scripts/cues.mjs)   # the eight shots, the loop, the poster; the cues
#   python3 scripts/audio/make_audio.py                                   # mix.wav and nomusic.wav
# Then:  bash scripts/assemble.sh
#
#   out/diablo-intro-1080p.mp4      master: the picture as rendered (CRF 16), AAC 320 kbps 48 kHz
#   out/diablo-intro-nomusic.mp4    the same picture with the interface sound only, at its level in the full mix
#   out/diablo-intro-deck.mp4       for slides: H.264 High 4.1 at about 12 Mbps (two passes), well under 80 MB
#   out/diablo-intro-preview.mp4    a light copy (about 5 Mbps) for sharing in chat
#   out/diablo-system-loop.mp4      the 8 s loop of the built system, silent, as rendered
#
# The masters are never re-encoded: the sound is added to the picture as it is. Every stream is tagged BT.709 in the
# bitstream too, and the masters are tagged level 4.1, whose 62.5 Mbps limit covers the grain's peak (qa/report.md).
# Each file is written under a temporary name that still ends in .mp4 and renamed once ffmpeg exits cleanly.
set -euo pipefail
cd "$(dirname "$0")/.."
V=build/video
A=build/audio
O=out
mkdir -p "$O"
FF=(ffmpeg -y -hide_banner -loglevel error -stats)
TAGS=h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1:video_full_range_flag=0:level=4.1
COLOUR=(-colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv)
done_() { mv "$1.part.mp4" "$1.mp4" && echo "$1.mp4  $(du -h "$1.mp4" | cut -f1)"; }

# The picture: the eight shots joined without re-encoding.
printf "file '%s'\n" s1.mp4 s2.mp4 s3.mp4 s4.mp4 s5.mp4 s6.mp4 s7.mp4 s8.mp4 > "$V/list.txt"
"${FF[@]}" -f concat -safe 0 -i "$V/list.txt" -c copy "$V/picture.part.mp4"
done_ "$V/picture"

# Masters: the picture as it is, with the mix or with the interface sound only.
for pair in "1080p:mix" "nomusic:nomusic"; do
  name=${pair%%:*}; wav=${pair##*:}
  "${FF[@]}" -i "$V/picture.mp4" -i "$A/$wav.wav" -map 0:v:0 -map 1:a:0 -c:v copy -bsf:v "$TAGS" "${COLOUR[@]}" \
    -c:a aac -b:a 320k -ar 48000 -ac 2 -movflags +faststart -shortest "$O/diablo-intro-$name.part.mp4"
  done_ "$O/diablo-intro-$name"
done

# Re-encodes for slides and for chat: two passes each, the audio encoded again from the mix (not from the AAC).
encode() {  # name, video bitrate, max rate, buffer, audio bitrate, extra x264 options...
  local name=$1 rate=$2 max=$3 buf=$4 abr=$5; shift 5
  local log="$V/x264-$name"
  "${FF[@]}" -i "$V/picture.mp4" -map 0:v:0 -c:v libx264 -preset slow "$@" -profile:v high -level:v 4.1 -pix_fmt yuv420p \
    -b:v "$rate" -maxrate "$max" -bufsize "$buf" -g 60 "${COLOUR[@]}" -pass 1 -passlogfile "$log" -an -f mp4 /dev/null
  "${FF[@]}" -i "$V/picture.mp4" -i "$A/mix.wav" -map 0:v:0 -map 1:a:0 -c:v libx264 -preset slow "$@" -profile:v high \
    -level:v 4.1 -pix_fmt yuv420p -b:v "$rate" -maxrate "$max" -bufsize "$buf" -g 60 "${COLOUR[@]}" -pass 2 -passlogfile "$log" \
    -c:a aac -b:a "$abr" -ar 48000 -ac 2 -movflags +faststart -shortest "$O/diablo-intro-$name.part.mp4"
  done_ "$O/diablo-intro-$name"
}
encode deck 12M 18M 36M 320k -tune grain   # the grain is kept, so the soft gradients do not band
encode preview 5M 7M 10M 192k

# The loop, as rendered, tagged the same way.
"${FF[@]}" -i "$V/loop.mp4" -map 0:v:0 -c:v copy -bsf:v "$TAGS" "${COLOUR[@]}" -movflags +faststart "$O/diablo-system-loop.part.mp4"
done_ "$O/diablo-system-loop"
