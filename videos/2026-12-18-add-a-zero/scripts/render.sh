#!/bin/bash
# The picture, without sound: one file per beat of the timeline, all with identical settings, so a fix re-renders
# only the beat it touches. Lossless-ish intermediates (CRF 8, 4:4:4); scripts/assemble.sh encodes the master once.
#   scripts/render.sh [shot ...]     (skips beats already in build/video/ unless they are named)
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
OUT=$ROOT/build/video
mkdir -p "$OUT"
cd "$ROOT/remotion"
SHELL_BIN=${CHROME_HEADLESS_SHELL:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BROWSER=()
[ -x "$SHELL_BIN" ] && BROWSER=(--browser-executable="$SHELL_BIN")
WANT=" $* "
fail=0
while read -r i shot a b; do
  name=$(printf '%02d-%s' "$i" "$shot")
  if [ -s "$OUT/$name.mp4" ] && [[ "$WANT" != *" $shot "* ]]; then echo "skip $name"; continue; fi
  t0=$(date +%s)
  if npx remotion render src/index.ts Film "$OUT/$name.tmp.mp4" --frames="$a-$b" \
    --codec=h264 --crf=8 --pixel-format=yuv444p --jpeg-quality=100 --muted --concurrency=3 \
    "${BROWSER[@]}" --timeout=240000 --log=warn; then
    mv "$OUT/$name.tmp.mp4" "$OUT/$name.mp4" && echo "done $name ($a-$b) $(( $(date +%s) - t0 ))s"
  else
    echo "FAIL $name"; fail=1
  fi
done < <(python3 -I -c "
import json
t = json.load(open('src/timeline.json'))
for i, b in enumerate(t['beats']):
    print(i, b['shot'], b['start'], b['start'] + b['dur'] - 1)
")
exit $fail
