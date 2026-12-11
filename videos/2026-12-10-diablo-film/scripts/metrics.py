#!/usr/bin/env python3
"""Write remotion/src/film/metrics.ts: the advance widths of the film's two Newsreader weights, so the picture can lay
out and centre text from the frame number alone (no DOM measuring). Kerning is left out: a few px over a line.
Usage (from the project folder): python3 scripts/metrics.py
"""
import json
import os

from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'remotion', 'public', 'fonts')
OUT = os.path.join(HERE, '..', 'remotion', 'src', 'film', 'metrics.ts')
CHARS = ''.join(chr(c) for c in range(32, 127)) + '’‘“”…·–—' + 'əƏğĞıİşŞçÇöÖüÜ' + '€₼'  # Azerbaijani letters too (v5); the euro and manat signs (v7)

tables = {}
for weight in ('400', '500'):
    tables[weight] = {}
    # the latin subset first, then latin-ext for what it lacks (the browser picks the same way, by unicode-range)
    for subset in ('latin', 'latin-ext'):
        font = TTFont(os.path.join(FONTS, f'newsreader-{subset}-{weight}-normal.woff2'))
        upm = font['head'].unitsPerEm
        cmap = font.getBestCmap()
        hmtx = font['hmtx']
        for ch in CHARS:
            if ch not in tables[weight] and ord(ch) in cmap:
                tables[weight][ch] = round(hmtx[cmap[ord(ch)]][0] / upm, 4)

with open(OUT, 'w') as fh:
    fh.write('// Written by scripts/metrics.py; do not edit. Newsreader advance widths in em (kerning left out).\n')
    fh.write(f'export const NEWSREADER: Record<string, Record<string, number>> = {json.dumps(tables, ensure_ascii=False)};\n')
    fh.write('/** Width in px of `text` set in Newsreader at `size` px (weight 400 or 500), with letter spacing in em. */\n')
    fh.write('export const serifW = (text: string, size: number, weight: 400 | 500 = 500, tracking = 0) => {\n')
    fh.write('  const t = NEWSREADER[String(weight)];\n')
    fh.write('  let w = 0;\n')
    fh.write('  for (const ch of text) w += (t[ch] ?? 0.5) + tracking;\n')
    fh.write('  return w * size;\n')
    fh.write('};\n')
print(OUT)
