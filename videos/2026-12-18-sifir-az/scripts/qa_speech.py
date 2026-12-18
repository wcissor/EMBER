"""Transcribe a finished file's sound and compare it with the script, line by line, with timing; then check that every
caption chunk appears with its voice.

Usage: python3 -I scripts/qa_speech.py [model]      (from anywhere, after scripts/assemble.sh)
model: a faster-whisper model name or a local model folder (default: medium). Reads the no-music file, so the score
doesn't get in the way, and writes out/qa/speech.md. Speech recognition guesses punctuation and may write numbers as
digits or words (both read the same here), so a line under 0.85 needs a listen by an Azerbaijani speaker, not a
re-take.

Caption timing: the chunks are split as remotion/src/ui/Captions.tsx splits them, and each chunk's first frame is
compared with the voice's onset measured in the file itself: the rise through the line's peak level − 18 dB (per
frame) after at least 2 frames under it, the one nearest the chunk, looked for from 18 frames before it (but not
earlier than 6 frames before the previous word's end, so a stop consonant inside that word doesn't count) to 6 after.
Speech recognition's own word times are not
used there, because they land late after a pause or a laugh. A chunk whose voice runs on from the one before (no rise
to find) is listed as such. More than 2 frames either way fails, and the script exits with 1.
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


def chunks(lid):
    """The caption chunks of a line, split as Captions.tsx's chunksOf splits them: (text, the first word's line frame,
    the end of the word before it or None)."""
    L = tl['lines'][lid]
    out, cur = [], []
    for i, (w, s, _e) in enumerate(L['words']):
        n = sum(len(c[0]) + 1 for c in cur) + len(w)
        if cur and (len(cur) >= 3 or n > 18 or i in L.get('breaks', [])):
            out.append(cur)
            cur = []
        cur.append((w, s, L['words'][i - 1][2] if i else None))
        if re.search(r'[.?!…”]$', w) and i < len(L['words']) - 1:
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return [(' '.join(c_[0] for c_ in c), c[0][1], c[0][2]) for c in out]


# no caption (remotion/src/Film.tsx): «Otuz.» is shown as the result sheet's big «30», and the narrator's line is the end
# card's own text, on screen before it is said
HIDDEN = {'b4', 'n1'}
sr = 16000
nf = int(len(pcm) * fps / sr)
db = np.array([20 * np.log10(np.sqrt(np.mean(pcm[round(f * sr / fps):round((f + 1) * sr / fps)] ** 2)) + 1e-9)
               for f in range(nf)])
sync = ['| line | caption | caption from | voice from | late by | ok |', '|---|---|---|---|---|---|']
bad = 0
for lid, a, b in exp:
    if lid in HIDDEN:
        continue
    a0, a1 = round(a * fps), round(b * fps)
    q = db[a0:a1].max() - 18
    for words_, s, prev in chunks(lid):
        g = a0 + s
        lo = max(2, g - 18, a0 + prev - 6 if prev is not None else 0)
        rise = [f for f in range(lo, min(nf, g + 7)) if db[f] > q >= db[f - 2:f].max()]
        if not rise:
            sync.append(f'| {lid} | {words_} | {g} | runs on | – | – |')
            continue
        on = min(rise, key=lambda f: abs(f - g))
        ok = abs(g - on) <= 2
        bad += not ok
        sync.append(f'| {lid} | {words_} | {g} | {on} | {g - on:+d} | {"yes" if ok else "**no**"} |')

out = os.path.join(ROOT, 'out', 'qa', 'speech.md')
with open(out + '.part', 'w') as fh:
    fh.write('# Speech check\n\nMeasured by `scripts/qa_speech.py` (speech recognition on '
             '`sifir-az-nomusic.mp4`).\n\n' + '\n'.join(rows) + '\n\n## Caption timing\n\nEach caption chunk\'s first '
             'frame against the voice\'s onset measured in the same file (frames at 30 fps; "late by" is positive when '
             'the caption comes after the voice). Within 2 frames passes.\n\n' + '\n'.join(sync) + '\n')
os.replace(out + '.part', out)
print('\n'.join(rows))
print('\n'.join(sync))
sys.exit(1 if bad else 0)
