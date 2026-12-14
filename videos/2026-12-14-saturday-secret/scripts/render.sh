#!/bin/bash
# The picture, without sound: the three hooks and the shared body, each its own file with identical settings.
#   scripts/render.sh            (from the project folder; skips pieces that already exist in build/video/)
# The body is rendered once, with hook A's props: hooks A and B both last 79 frames, hook C 75, and nothing in the
# body depends on the hook (only breathing, blinks and idle sway read the global frame: a 4-frame shift for C, with
# no sound tied to it).
set -u
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/.." && pwd)
OUT=$ROOT/build/video
mkdir -p "$OUT"
cd "$ROOT/remotion"
SHELL_BIN=${CHROME_HEADLESS_SHELL:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
BROWSER=()
[ -x "$SHELL_BIN" ] && BROWSER=(--browser-executable="$SHELL_BIN")
render() { # name props frames
  local name=$1 props=$2 frames=$3
  if [ -s "$OUT/$name.mp4" ]; then echo "skip $name"; return 0; fi
  local t0=$(date +%s)
  npx remotion render src/index.ts Film "$OUT/$name.tmp.mp4" --props="$props" --frames="$frames" \
    --codec=h264 --crf=16 --pixel-format=yuv420p --jpeg-quality=95 --muted --concurrency=3 \
    "${BROWSER[@]}" --timeout=240000 --log=warn \
    && mv "$OUT/$name.tmp.mp4" "$OUT/$name.mp4" && echo "done $name $(( $(date +%s) - t0 ))s" || { echo "FAIL $name"; return 1; }
}
# Lengths come from the timeline, so a change to the beats' padding needs no edit here.
len_of() { python3 -I -c "import json,sys; t=json.load(open(sys.argv[1])); print(t['body']['dur'] if sys.argv[2]=='body' else t['hooks'][sys.argv[2]]['dur'])" src/timeline.json "$1"; }
HA=$(len_of A); HB=$(len_of B); HC=$(len_of C); BD=$(len_of body)
render hookA '{"hook":"A"}' "0-$((HA - 1))"
render hookB '{"hook":"B"}' "0-$((HB - 1))"
render hookC '{"hook":"C"}' "0-$((HC - 1))"
render body '{"hook":"A"}' "$HA-$((HA + BD - 1))"
