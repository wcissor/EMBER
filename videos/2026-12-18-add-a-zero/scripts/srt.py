"""Captions file for the film, from its own word timing.

Usage: python3 -I scripts/srt.py   → out/captions-en.srt
Reads remotion/src/timeline.json (beats with their start frames, each line's on-screen words with their frames).
One caption per sentence, at most two lines of 42 characters; a caption runs from its first word to its last word's
end (at least 1 s, never into the next one). The film shows the same words on screen; this file is for platforms that
take a captions file and for people who use their own caption settings.
"""
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TL = json.load(open(os.path.join(ROOT, 'remotion', 'src', 'timeline.json')))
FPS = TL['fps']


def stamp(frame: float) -> str:
    ms = int(round(frame / FPS * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


NO_START = {'it', 'a', 'an', 'the', 'of', 'you'}         # words that read badly at the start of a second line
GOOD_START = {'and', 'on', 'in', 'to', 'for', 'at', 'with', 'but', 'so'}


def wrap(text: str, width: int = 42) -> str:
    if len(text) <= width:
        return text
    words = text.split()
    best = None
    for i in range(1, len(words)):  # an even split into two lines that both fit, breaking before a phrase
        a, b = ' '.join(words[:i]), ' '.join(words[i:])
        first = words[i].lower().strip('“”"’,.')
        cost = abs(len(a) - len(b)) + (8 if first in NO_START else 0) - (3 if first in GOOD_START else 0)
        if len(a) <= width and len(b) <= width and (best is None or cost < best[0]):
            best = (cost, a + '\n' + b)
    assert best, f'caption too long for two lines: {text}'
    return best[1]


def sentences(words: list) -> list:
    out, cur = [], []
    for w in words:
        cur.append(w)
        if w[0].rstrip('”"’').endswith(('.', '?')):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def main() -> None:
    items = []
    for b in TL['beats']:
        for ln in b['lines']:
            base = b['start'] + ln['at']
            for s in sentences(TL['lines'][ln['id']]['words']):
                items.append([base + s[0][1], base + s[-1][2], ' '.join(w[0] for w in s)])
    for i, it in enumerate(items):
        nxt = items[i + 1][0] if i + 1 < len(items) else TL['dur']
        it[1] = min(max(it[1], it[0] + FPS), nxt)
    path = os.path.join(ROOT, 'out', 'captions-en.srt')
    with open(path + '.part', 'w', encoding='utf-8') as fh:
        for i, (a, z, text) in enumerate(items, 1):
            fh.write(f'{i}\n{stamp(a)} --> {stamp(z)}\n{wrap(text)}\n\n')
    os.replace(path + '.part', path)
    print(path, len(items))


if __name__ == '__main__':
    main()
