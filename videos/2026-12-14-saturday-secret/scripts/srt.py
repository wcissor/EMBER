"""Captions file for each hook version, from the film's own word timing.

Usage: python3 scripts/srt.py A B C   → out/captions-en-<hook>.srt
Reads build/cues-<hook>.json (beats with global starts, written by remotion/scripts/cues.mjs) and
remotion/src/timeline.json (each line's words with their frames). One caption per sentence, at most two lines of
42 characters; a caption runs from its first word to its last word's end (at least 1 s, never into the next one).
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINES = json.load(open(os.path.join(ROOT, 'remotion', 'src', 'timeline.json')))['lines']
FPS = 30


def stamp(frame: float) -> str:
    ms = int(round(frame / FPS * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'


def wrap(text: str, width: int = 42) -> str:
    if len(text) <= width:
        return text
    words = text.split()
    best = None
    for i in range(1, len(words)):  # the most even split into two lines that both fit
        a, b = ' '.join(words[:i]), ' '.join(words[i:])
        if len(a) <= width and len(b) <= width and (best is None or abs(len(a) - len(b)) < best[0]):
            best = (abs(len(a) - len(b)), a + '\n' + b)
    assert best, f'caption too long for two lines: {text}'
    return best[1]


def chunks(words: list) -> list:
    """Split a line's words into sentences; a sentence that would not fit two lines is split at its middle."""
    out, cur = [], []
    for w in words:
        cur.append(w)
        if w[0].rstrip('”"’').endswith(('.', '?', '!')):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def main() -> None:
    for hook in sys.argv[1:] or ['A', 'B', 'C']:
        cues = json.load(open(os.path.join(ROOT, 'build', f'cues-{hook}.json')))
        items = []
        for b in cues['beats']:
            for ln in b['lines']:
                base = b['start'] + ln['at']
                for ch in chunks(LINES[ln['id']]['words']):
                    items.append([base + ch[0][1], base + ch[-1][2], ' '.join(w[0] for w in ch)])
        for i, it in enumerate(items):
            nxt = items[i + 1][0] if i + 1 < len(items) else cues['frames']
            it[1] = min(max(it[1], it[0] + FPS), nxt)
        path = os.path.join(ROOT, 'out', f'captions-en-{hook}.srt')
        with open(path + '.part', 'w', encoding='utf-8') as fh:
            for i, (a, z, text) in enumerate(items, 1):
                fh.write(f'{i}\n{stamp(a)} --> {stamp(z)}\n{wrap(text)}\n\n')
        os.replace(path + '.part', path)
        print(path, len(items))


if __name__ == '__main__':
    main()
