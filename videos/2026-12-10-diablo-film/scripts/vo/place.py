#!/usr/bin/env python3
"""Place the v5 voice-over on the film's timeline, line by line, and write what the picture and the mix read:

  remotion/src/v5/vo-placed.<lang>.json   each line's start and end, and each word's, in seconds of film time; the
                                          film's length (the last line's end plus the tail)

A line starts at the later of its plan (the earliest the picture wants it) and the end of the line before plus its gap
(remotion/src/v5/vo-script.json). So a longer read pushes everything after it, and the picture follows.

  python3 scripts/vo/place.py estimate [en|az]   durations estimated from the text (before the voices exist)
  python3 scripts/vo/place.py real [en|az]        durations and word times from build/vo/<lang>/<id>.wav and
                                                  build/vo/<lang>/words.json (scripts/vo/cut.py writes both)
"""
import json
import os
import re
import sys
import wave

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(PROJECT, 'remotion', 'src', 'v5')
VO = os.path.join(PROJECT, 'build', 'vo')

VOWELS = 'aeiouyəıöüAEIOUYƏIİÖÜ'


def syllables(word):
    return max(1, len(re.findall(f'[{VOWELS}]+', word)))


def estimate(text, lang):
    """Word times for a line read at a calm narrator's pace (about 137 words a minute in English)."""
    rate = 3.4 if lang == 'en' else 4.3  # syllables a second
    t = 0.0
    words = []
    for raw in text.split():
        d = syllables(raw) / rate
        words.append({'w': raw, 'at': round(t, 3), 'out': round(t + d, 3)})
        t += d
        if raw.endswith(','):
            t += 0.18
        elif raw.endswith(('.', '?')) and raw is not text.split()[-1]:
            t += 0.4
    return words, round(t, 3)


def clip_duration(path):
    with wave.open(path) as w:
        return w.getnframes() / w.getframerate()


def main():
    mode = sys.argv[1]
    langs = sys.argv[2:] or ['en', 'az']
    script = json.load(open(os.path.join(SRC, 'vo-script.json')))
    for lang in langs:
        real = json.load(open(os.path.join(VO, lang, 'words.json'))) if mode == 'real' else None
        lines = []
        prev_out = 0.0
        for spec in script['lines']:
            lid = spec['id']
            text = script['text'][lang][lid]
            if mode == 'real':
                dur = clip_duration(os.path.join(VO, lang, f'{lid}.wav'))
                words = real[lid]
            else:
                words, dur = estimate(text, lang)
            at = max(spec['plan'], prev_out + spec['gap']) if lines else spec['plan']
            at = round(at, 3)
            out = round(at + dur, 3)
            lines.append({
                'id': lid,
                'voice': spec['voice'],
                'text': text,
                'at': at,
                'out': out,
                'words': [{'w': w['w'], 'at': round(at + w['at'], 3), 'out': round(at + w['out'], 3)} for w in words],
            })
            prev_out = out
        duration = round(prev_out + script['tail'], 3)
        placed = {'lang': lang, 'mode': mode, 'duration': duration, 'lines': lines}
        path = os.path.join(SRC, f'vo-placed.{lang}.json')
        with open(path, 'w') as fh:
            json.dump(placed, fh, ensure_ascii=False, indent=1)
        print(f'{path}: {duration:.2f} s, ' + ', '.join(f"{l['id']} {l['at']:.2f}-{l['out']:.2f}" for l in lines))


main()
