#!/bin/bash
# The picture, without sound: one file per beat, all with identical settings, named by its frames, so a change to the
# timeline renders only the beats whose frames moved.
#   scripts/render.sh              (from anywhere; keeps a beat already in build/video/ with the same frames)
#   scripts/render.sh check fall   (renders those beats again even if they exist)
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
OUT=$ROOT/build/video
mkdir -p "$OUT"
cd "$ROOT/remotion"
SHELL_BIN=${CHROME_HEADLESS_SHELL:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BROWSER=()
[ -x "$SHELL_BIN" ] && BROWSER=(--browser-executable="$SHELL_BIN")
node scripts/cues.mjs A > /dev/null || exit 1  # the beats, from the same timeline the film draws
render() { # name frames
  local name=$1 frames=$2
  if [ -s "$OUT/$name.mp4" ]; then echo "keep $name"; return 0; fi
  local t0=$(date +%s)
  npx remotion render src/index.ts Film "$OUT/$name.tmp.mp4" --props='{"hook":"A"}' --frames="$frames" \
    --codec=h264 --crf=16 --pixel-format=yuv420p --jpeg-quality=95 --muted --concurrency=3 \
    "${BROWSER[@]}" --timeout=240000 --log=warn \
    && mv "$OUT/$name.tmp.mp4" "$OUT/$name.mp4" && echo "done $name $(( $(date +%s) - t0 ))s" || { echo "FAIL $name"; return 1; }
}
status=0
while read -r name a b shot; do
  for r in "$@"; do [ "$r" = "$shot" ] && rm -f "$OUT/$name.mp4"; done
  render "$name" "$a-$b" || status=1
done < <(python3 -I "$HERE/beats.py" "$ROOT/build/cues-A.json")
exit $status
