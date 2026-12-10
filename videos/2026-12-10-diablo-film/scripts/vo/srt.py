#!/usr/bin/env python3
"""Subtitles for the v5 film, from where its voice's lines and words sit (remotion/src/v5/vo-placed.<lang>.json).

  python3 -I scripts/vo/srt.py [en|az ...]      writes out/diablo-v5-<lang>.srt

One subtitle per spoken line, at most two lines of at most 42 characters each; a longer line is split where the voice
pauses (after a comma or a full stop, nearest the middle), each part timed by its words. A subtitle stays up a moment
after its last word, never into the next one. Reading speed above 17 characters a second is reported.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.abspath(os.path.join(HERE, '..', '..'))
SRC = os.path.join(PROJECT, 'remotion', 'src', 'v5')
OUT = os.path.join(PROJECT, 'out')
MAX = 42
HOLD = 0.35  # s a subtitle stays after its last word
GAP = 0.08  # s between one subtitle and the next
CPS = 17


def stamp(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def best_break(words, limit):
    """The word index to break before: both sides within `limit` characters if possible, nearest the middle,
    preferring a break after punctuation."""
    best, score = None, None
    for i in range(1, len(words)):
        a = ' '.join(words[:i])
        b = ' '.join(words[i:])
        over = max(0, len(a) - limit) + max(0, len(b) - limit)
        punct = words[i - 1][-1] in ',.:;?!'
        s = (over, abs(len(a) - len(b)) - (12 if punct else 0))
        if score is None or s < score:
            best, score = i, s
    return best


def two_lines(words):
    text = ' '.join(words)
    if len(text) <= MAX:
        return [text]
    i = best_break(words, MAX)
    return [' '.join(words[:i]), ' '.join(words[i:])]


def parts(words):
    """Split a line's words into subtitles that fit in two lines each."""
    lines = two_lines([w['w'] for w in words])
    if all(len(l) <= MAX for l in lines) and len(lines) <= 2:
        return [words]
    i = best_break([w['w'] for w in words], 2 * MAX)
    return parts(words[:i]) + parts(words[i:])


def main():
    langs = sys.argv[1:] or ['en', 'az']
    os.makedirs(OUT, exist_ok=True)
    for lang in langs:
        placed = json.load(open(os.path.join(SRC, f'vo-placed.{lang}.json'), encoding='utf-8'))
        subs = []
        for line in placed['lines']:
            for p in parts(line['words']):
                subs.append({'at': p[0]['at'], 'last': p[-1]['out'], 'lines': two_lines([w['w'] for w in p])})
        for k, s in enumerate(subs):
            nxt = subs[k + 1]['at'] - GAP if k + 1 < len(subs) else placed['duration']
            s['out'] = min(s['last'] + HOLD, nxt)
        path = os.path.join(OUT, f'diablo-v5-{lang}.srt')
        with open(path + '.part', 'w', encoding='utf-8') as fh:
            for k, s in enumerate(subs, 1):
                fh.write(f"{k}\n{stamp(s['at'])} --> {stamp(s['out'])}\n" + '\n'.join(s['lines']) + '\n\n')
        os.replace(path + '.part', path)
        print(f'{path}: {len(subs)} subtitles')
        for s in subs:
            chars = sum(len(l) for l in s['lines'])
            cps = chars / max(0.1, s['out'] - s['at'])
            if cps > CPS:
                print(f"  fast: {cps:.1f} characters a second at {stamp(s['at'])}: {' / '.join(s['lines'])}")


main()
