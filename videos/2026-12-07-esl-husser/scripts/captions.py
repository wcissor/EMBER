#!/usr/bin/env python3
"""out/captions-az.srt: the spoken lines, text from remotion/src/huss/config.ts (never from a transcript), timing from
cues.json (the placed takes) and grid.ts (his «huss» replies). The rhythmic «huss» runs are left out: the trend mix has
none, and one .srt serves both mixes. Each caption holds as long as its label stays on screen.

Usage: python3 scripts/captions.py   (from the video folder)
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'remotion' / 'src' / 'huss'
CFG = (SRC / 'config.ts').read_text(encoding='utf-8')
GRID = (SRC / 'grid.ts').read_text(encoding='utf-8')
CUES = json.loads((SRC / 'cues.json').read_text(encoding='utf-8'))
FPS = 30


def show(key):
    m = re.search(rf"{key}: \{{show: \[(.*?)\]", CFG)
    return re.findall(r"'((?:[^'\\]|\\.)*)'", m.group(1))


def hit(name):
    return int(re.search(rf"{name}: \[(\d+)\]", GRID).group(1))


STICKER = re.search(r"sticker: '([^']*)'", CFG).group(1)
L = CUES['lines']
REPLY, BOTH = hit('reply'), hit('both')
ROWS = [
    (L['tea']['start'], REPLY, show('tea')),  # «Çay gətirmişəm.» until his reply
    (REPLY, 219, [STICKER]),  # his «huss» (the sticker's span)
    (L['sleep']['start'], L['neighbour']['start'], show('sleep')),
    (L['neighbour']['start'], 386, show('neighbour')),  # holds to the cut, as the label does
    (BOTH, 490, [STICKER]),  # both: «huss»
]


def ts(frame):
    ms = round(frame / FPS * 1000)
    return f'{ms // 3600000:02d}:{ms // 60000 % 60:02d}:{ms // 1000 % 60:02d},{ms % 1000:03d}'


def main():
    out = []
    for i, (a, b, lines) in enumerate(ROWS, 1):
        out.append(f'{i}\n{ts(a)} --> {ts(b)}\n' + '\n'.join(lines) + '\n')
    p = ROOT / 'out' / 'captions-az.srt'
    p.write_text('\n'.join(out), encoding='utf-8')
    print(p.read_text(encoding='utf-8'))


if __name__ == '__main__':
    main()
