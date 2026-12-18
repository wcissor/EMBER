#!/usr/bin/env python3
"""Transcribe the finished file's sound and compare it with the script, line by line, with timing.

Usage: HF_HUB_OFFLINE=1 python3 -I scripts/qa_speech.py [model]      (after scripts/assemble.sh)
model: a faster-whisper model name (default: medium). Reads the no-music file, so the score doesn't get in the way,
and writes qa/speech.md. Recognition guesses punctuation and may spell the domain as words, so a line under 0.85
needs a listen, not a re-take.

Timing: recognisers pull the first word after a pause early or late by a few tenths of a second, so the sync check
does not use them. It measures where each line's voice actually starts in build/audio/stem-voice.wav (the first
5 ms peak within 30 dB of the line's loudest, searched from just after the previous line) and compares it with the
first word's frame in the timeline, which the on-screen words follow. Target: within 2 frames.
"""
import difflib
import json
import os
import re
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
model = sys.argv[1] if len(sys.argv) > 1 else 'medium'
media = os.path.join(ROOT, 'out', 'voluntrack-add-a-zero-en-nomusic.mp4')
tl = json.load(open(os.path.join(ROOT, 'remotion', 'src', 'timeline.json')))
fps = tl['fps']
text = {k: v['text'] for k, v in tl['lines'].items()}
exp = []
for b in tl['beats']:
    for ln in b['lines']:
        a = b['start'] + ln['at']
        exp.append((ln['id'], a / fps, (a + ln['dur']) / fps))

pcm = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', media, '-map', '0:a:0', '-ac', '1', '-ar',
                                    '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(
    pcm, language='en', word_timestamps=True, vad_filter=False, beam_size=5, initial_prompt='VolunTrack. voluntrack.site. CV.')
words = [w for s in segs for w in s.words]


def norm(s):
    s = re.sub(r'\[[^\]]*\]', ' ', s.lower())  # performance tags in the script ("[chuckle]") are not words
    s = s.replace('voluntrack.site', 'voluntrack dot site').replace('.site', ' dot site')
    s = s.replace('volun track', 'voluntrack').replace('volunteer track', 'voluntrack')
    return re.sub(r'[^a-z0-9 ]', ' ', s.replace('’', '').replace("'", '')).split()


sr, vx = wavfile.read(os.path.join(ROOT, 'build', 'audio', 'stem-voice.wav'))
vm = np.abs(vx.astype(np.float64))
vm = vm.max(axis=1) if vm.ndim > 1 else vm
ms = sr // 1000
env = vm[:len(vm) // ms * ms].reshape(-1, ms).max(axis=1)              # 1 ms peaks
env = np.maximum.reduce([np.roll(env, -k) for k in range(5)])          # 5 ms window


def onset(t0, t1, after):
    s0 = int(max(after + 0.02, t0 - 0.3) * 1000)
    seg = env[s0:int(t1 * 1000)]
    return (s0 + int(np.argmax(seg > seg.max() * 10 ** (-30 / 20)))) / 1000


rows = ['| line | script | heard | first word (timeline) | voice starts (measured) | offset | match |',
        '|---|---|---|---|---|---|---|']
scores, offs, prev = [], [], 0.0
for lid, a, b in exp:
    got = [w for w in words if a - 0.25 <= (w.start + w.end) / 2 <= b + 0.25]
    heard = ' '.join(w.word.strip() for w in got)
    r = difflib.SequenceMatcher(None, norm(text[lid]), norm(heard)).ratio()
    scores.append(r)
    w0 = a + tl['lines'][lid]['words'][0][1] / fps
    on = onset(w0, b, prev)
    prev = b
    off = (on - w0) * fps
    offs.append(off)
    rows.append(f'| {lid} | {text[lid]} | {heard} | {w0:.3f} s | {on:.3f} s | {off:+.1f} frames | '
                f'{r:.2f}{"" if r >= 0.85 else " (listen)"} |')
worst = max(abs(o) for o in offs)
os.makedirs(os.path.join(ROOT, 'qa'), exist_ok=True)
out = os.path.join(ROOT, 'qa', 'speech.md')
with open(out + '.part', 'w') as fh:
    fh.write(f'# Speech check\n\nMeasured by `scripts/qa_speech.py` (faster-whisper {model} on '
             f'`voluntrack-add-a-zero-en-nomusic.mp4`; voice onsets from `build/audio/stem-voice.wav`). '
             f'Lowest match {min(scores):.2f}. Largest start offset {worst:.1f} frames '
             f'({"pass" if worst <= 2 else "CHECK"}, target 2).\n\n' + '\n'.join(rows) + '\n')
os.replace(out + '.part', out)
print('\n'.join(rows))
print(f'largest start offset {worst:.1f} frames')
