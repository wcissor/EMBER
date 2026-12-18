"""Transcribe a finished file's sound and compare it with the script, line by line, with timing.

Usage: python3 -I scripts/qa_speech.py [model]      (from anywhere, after scripts/assemble.sh)
model: a faster-whisper model name or a local model folder (default: medium). Reads the no-music file, so the score
doesn't get in the way, and writes out/qa/speech.md. Speech recognition guesses punctuation and may write numbers as
digits or words (both read the same here), so a line under 0.85 needs a listen by an Azerbaijani speaker, not a
re-take.
"""
import difflib
import json
import os
import re
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hook = 'A'
model = sys.argv[1] if len(sys.argv) > 1 else 'medium'
media = os.path.join(ROOT, 'out', 'sifir-az-nomusic.mp4')
tl = json.load(open(os.path.join(ROOT, 'remotion', 'src', 'timeline.json')))
fps = tl['fps']
text = {k: v['text'] for k, v in tl['lines'].items()}
hd = tl['hooks'][hook]['dur']
exp = []
for off, beats in ((0, tl['hooks'][hook]['beats']), (hd, tl['body']['beats'])):
    for b in beats:
        for ln in b['lines']:
            a = off + b['start'] + ln['at']
            exp.append((ln['id'], a / fps, (a + ln['dur']) / fps))

pcm = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', media, '-map', '0:a:0', '-ac', '1', '-ar', '16000',
                                    '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(
    pcm, language='az', word_timestamps=True, vad_filter=False, beam_size=5,
    initial_prompt='Üç yüz saat könüllülük? Sertifikatın ID-si? VolunTrack.')
words = [w for s in segs for w in s.words]


NUMBERS = {'300': 'üç yüz', '30': 'otuz'}


def norm(s):
    """Lower case the Azerbaijani way (I → ı, İ → i), numbers as words, letters and digits only."""
    s = s.replace('I', 'ı').replace('İ', 'i').lower()
    for k, v in NUMBERS.items():
        s = re.sub(rf'\b{k}\b', v, s)
    return re.sub(r'[^\w ]', ' ', s.replace('-', ' ')).split()


rows = ['| line | script | heard | starts (script / heard) | match |', '|---|---|---|---|---|']
for lid, a, b in exp:
    got = [w for w in words if a - 0.25 <= (w.start + w.end) / 2 <= b + 0.25]
    heard = ' '.join(w.word.strip() for w in got)
    r = difflib.SequenceMatcher(None, norm(text[lid]), norm(heard)).ratio()
    st = f'{got[0].start:.2f} s' if got else '–'
    rows.append(f'| {lid} | {text[lid]} | {heard} | {a:.2f} s / {st} | {r:.2f}{"" if r >= 0.85 else " (listen)"} |')
out = os.path.join(ROOT, 'out', 'qa', 'speech.md')
with open(out + '.part', 'w') as fh:
    fh.write('# Speech check\n\nMeasured by `scripts/qa_speech.py` (speech recognition on '
             '`sifir-az-nomusic.mp4`).\n\n' + '\n'.join(rows) + '\n')
os.replace(out + '.part', out)
print('\n'.join(rows))
