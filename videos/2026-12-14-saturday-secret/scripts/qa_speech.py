"""Transcribe a finished file's sound and compare it with the script, line by line, with timing.

Usage: python3 -I scripts/qa_speech.py <A|B|C> [model]      (from the project folder, after scripts/assemble.sh)
model: a faster-whisper model name or a local model folder (default: medium). Reads the no-music file, so the score
doesn't get in the way, and writes out/qa/speech-<hook>.md. Speech recognition drops hums ("Hmm") and guesses
punctuation, so a line under 0.85 needs a listen, not a re-take.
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
hook = sys.argv[1] if len(sys.argv) > 1 else 'A'
model = sys.argv[2] if len(sys.argv) > 2 else 'medium'
media = os.path.join(ROOT, 'out', f'saturday-secret-en-{hook}-nomusic.mp4')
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

pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', media, '-map', '0:a:0', '-ac', '1', '-ar', '16000',
                                    '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, _ = WhisperModel(model, device='cpu', compute_type='int8').transcribe(
    pcm, language='en', word_timestamps=True, vad_filter=False, beam_size=5, initial_prompt='VolunTrack. Baku. Mum.')
words = [w for s in segs for w in s.words]


def norm(s):
    s = re.sub(r'(\d)\s*([ap])\.?\s*m\b\.?', r'\1\2m', s.lower())  # "8 am" and "8am" read the same
    return re.sub(r'[^a-z0-9 ]', '', s.replace('’', '').replace("'", '')).split()


rows = ['| line | script | heard | starts (script / heard) | match |', '|---|---|---|---|---|']
for lid, a, b in exp:
    got = [w for w in words if a - 0.25 <= (w.start + w.end) / 2 <= b + 0.25]
    heard = ' '.join(w.word.strip() for w in got)
    r = difflib.SequenceMatcher(None, norm(text[lid]), norm(heard)).ratio()
    st = f'{got[0].start:.2f} s' if got else '–'
    rows.append(f'| {lid} | {text[lid]} | {heard} | {a:.2f} s / {st} | {r:.2f}{"" if r >= 0.85 else " (listen)"} |')
out = os.path.join(ROOT, 'out', 'qa', f'speech-{hook}.md')
with open(out + '.part', 'w') as fh:
    fh.write(f'# Speech check, version {hook}\n\nMeasured by `scripts/qa_speech.py` (speech recognition on '
             f'`saturday-secret-en-{hook}-nomusic.mp4`).\n\n' + '\n'.join(rows) + '\n')
os.replace(out + '.part', out)
print('\n'.join(rows))
