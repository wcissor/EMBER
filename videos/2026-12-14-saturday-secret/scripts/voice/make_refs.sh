#!/bin/bash
# The reference clips the voice lines are made from (written to build/voice-refs/, not kept in the repo).
#   scripts/voice/make_refs.sh <kokoro_model_dir>        (run from the project folder)
# mum, timbre: the series' designed mum voice (synthetic, no real person), cut from the «Qonşunun qızı» take
# mum, rhythm: one Kokoro voice (af_jessica) for every line, used only to steer the language model (pronunciation
#   and rhythm), so her accent and pitch match from line to line
# son: a new synthetic voice: Kokoro bm_lewis, raised 1.5 semitones (no real person)
set -euo pipefail
KOKORO=${1:?kokoro model dir (kokoro-v1.0.onnx, voices-v1.0.bin)}
HERE=$(cd "$(dirname "$0")" && pwd)
ROOT=$(cd "$HERE/../.." && pwd)
R=$ROOT/build/voice-refs
mkdir -p "$R"
ANA=$ROOT/../2026-11-24-qonsunun-qizi/public/audio/takes/az/ana.mp3
ffmpeg -v error -y -i "$ANA" -filter_complex \
  "[0:a]atrim=4.55:9.95,asetpts=PTS-STARTPTS[a];[0:a]atrim=12.35:14.6,asetpts=PTS-STARTPTS[b];anullsrc=r=44100:cl=mono,atrim=0:0.25[g];[a][g][b]concat=n=3:v=0:a=1,aresample=24000,aformat=sample_fmts=s16:channel_layouts=mono" \
  "$R/mum-proud-24k.wav"
python3 -I "$HERE/kokoro_refs.py" "$KOKORO" "$R" \
  "Honestly, I had no idea where he went every Saturday. So I put on my sunglasses, and I followed him. You won't believe what I saw." \
  af_jessica
python3 -I "$HERE/kokoro_refs.py" "$KOKORO" "$R" --speed=1.05 --peak=0.8 \
  "Honestly, I didn't think anyone would notice. I just wanted to do something real on Saturdays, you know? And it's actually pretty fun." \
  bm_lewis
ffmpeg -v error -y -i "$R/bm_lewis-24k.wav" \
  -af "asetrate=24000*1.09,aresample=24000,atempo=1/1.09,aformat=sample_fmts=s16:channel_layouts=mono" "$R/bm_lewis-up-24k.wav"
ls -la "$R"
