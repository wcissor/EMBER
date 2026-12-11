#!/usr/bin/env python3
"""Measure the v7 film's deliverables for one language and write qa/measurements7-<lang>.md and .json, and the QA
images (qa/contact7-<lang>.png, qa/pause7-<lang>.png, qa/first7-<lang>.png, qa/last7-<lang>.png; not in git).

Run from the project folder after scripts/assemble7.sh:
    python3 scripts/qa7.py en      (or az)

The measuring helpers are v4's (scripts/qa.py); this file only says what to measure in the v7 film. What needs a
person's eyes or ears is in qa/report7.md.
"""
import json
import os
import re
import sys

import numpy as np
from PIL import Image
from scipy import signal
from scipy.io import wavfile

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import qa  # noqa: E402  (v4's helpers; importing it runs nothing)

LANG = sys.argv[1] if len(sys.argv) > 1 else 'en'
ROOT, OUT, QA, BUILD = qa.ROOT, qa.OUT, qa.QA, qa.BUILD
FPS, W, H, SR = qa.FPS, qa.W, qa.H, qa.SR
AUDIO = os.path.join(BUILD, 'audio7', LANG)
NAME = f'diablo-v7-{LANG}'
MASTER = os.path.join(OUT, f'{NAME}-1080.mp4')
FILES = [f'{NAME}-1080.mp4', f'{NAME}-nomusic.mp4', f'{NAME}-preview.mp4']
REF_WAV = {f'{NAME}-1080.mp4': 'mix.wav', f'{NAME}-nomusic.mp4': 'nomusic.wav', f'{NAME}-preview.mp4': 'mix.wav'}
CUES = json.load(open(os.path.join(BUILD, f'cues7.{LANG}.json')))
DUR = CUES['duration']
LAST = DUR - 1
TL = CUES['tl']
HITS = {"Diablo's message (hit 1)": TL['ping'], 'the bull (hit 2)': TL['bull']}
COL = qa.COL


def av_offset(path, ref_name):
    """Cross-correlate the decoded AAC with the mix it was made from: the lag is the sound's offset from the picture."""
    _, ref = wavfile.read(os.path.join(AUDIO, ref_name))
    dec = qa.decoded_audio(path)
    n = 12 * SR
    a, b = dec[:n].mean(axis=1), ref[:n].mean(axis=1)
    c = signal.correlate(a, b, mode='full', method='fft')
    lag = int(np.argmax(c)) - (len(b) - 1)
    k = slice(max(0, lag), n + min(0, lag))
    r = np.corrcoef(a[k], b[k.start - lag:k.stop - lag])[0, 1]
    return {'lag_samples': lag, 'lag_ms': round(lag / SR * 1000, 2), 'correlation': round(float(r), 4),
            'decoded_s': round(len(dec) / SR, 3), 'reference_s': round(len(ref) / SR, 3)}


def hit_check(path):
    """The two whole-frame hits in the finished file: where each one's low end starts and how quiet the gap before
    each is. Each hit comes after a tenth of a second of silence, so the onset is looked for from the
    start of that gap: the bass under a roll can sit within 6 dB of the hit's low end, and a search from six frames
    before would find the bass instead of the hit."""
    a = qa.decoded_audio(path).mean(axis=1)
    low = signal.sosfilt(signal.butter(4, 120, 'lowpass', fs=SR, output='sos'), a)
    w = int(0.002 * SR)
    env = np.sqrt(np.convolve(low ** 2, np.ones(w) / w)[:len(low)])
    _, ref = wavfile.read(os.path.join(AUDIO, 'mix.wav'))
    db = lambda x: round(float(20 * np.log10(max(x, 1e-9))), 1)
    out = {}
    for name, h in HITS.items():
        lo, hi = round((h - 3) * SR / FPS), round((h + 6) * SR / FPS)
        e = env[lo:hi]
        k = int(np.argmax(e >= 0.5 * e.max()))
        g0, g1 = round((h - 3) * SR / FPS), round((h - 0.5) * SR / FPS)
        out[name] = {'cue_frame': h, 'onset_frame': round((lo + k) * FPS / SR, 2), 'offset_ms': round(((lo + k) / SR - h / FPS) * 1000, 1),
                     'gap_frames': [h - 3, h], 'gap_master_rms_dbfs': db(np.sqrt(np.mean(a[g0:g1] ** 2))),
                     'gap_master_peak_dbfs': db(np.abs(a[g0:g1]).max()), 'gap_mix_wav_peak_dbfs': db(np.abs(ref[g0:g1]).max())}
    return out


STRINGS_JS = r"""
import path from 'node:path';
import {build} from 'esbuild';
const res = await build({stdin: {contents: "export * from './copy';", resolveDir: path.join(process.cwd(), 'src/v7'),
  loader: 'ts'}, bundle: true, write: false, format: 'esm', platform: 'node'});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const out = [];
const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
walk(m.COPY[process.argv[1]]);
console.log(JSON.stringify(out));
"""


def copy_check():
    """Every string the film draws in this language (copy.ts), against the brief's banned words (English) and
    exclamation marks; the banned words are also looked for anywhere in the v7 source, comments included."""
    strings = json.loads(qa.run(['node', '--input-type=module', '-e', STRINGS_JS, LANG], cwd=os.path.join(ROOT, 'remotion')).stdout)
    hits = sorted({s for s in strings for b in qa.BANNED if re.search(r'\b' + re.escape(b) + r'\b', s.lower())})
    bangs = sorted({s for s in strings if '!' in s})
    src_hits = []
    src = os.path.join(ROOT, 'remotion', 'src', 'v7')
    for fn in sorted(os.listdir(src)):
        if fn == 'shutter.ts' or not fn.endswith(('.ts', '.tsx')):
            continue
        for i, line in enumerate(open(os.path.join(src, fn), encoding='utf-8'), 1):
            for b in qa.BANNED:
                if re.search(r'\b' + re.escape(b) + r'\b', line.lower()):
                    src_hits.append(f'{fn}:{i}: {b}')
    return {'language': LANG, 'strings_checked': len(strings), 'banned_word_hits': hits, 'exclamation_marks': bangs,
            'source_hits': src_hits}


# Still, empty patches (frame, x0, y0, x1, y1): the page above the waiting bar, the maroon field above the message,
# the end card left of the lockup.
GRAIN_PATCHES = {'page': (815, 40, 120, 240, 400), 'maroon field': (270, 120, 40, 960, 280), 'end card': (960, 40, 120, 240, 420)}


def grain(fr):
    out = {}
    for name, (n, x0, y0, x1, y1) in GRAIN_PATCHES.items():
        luma = lambda im: im[y0:y1, x0:x1].astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])
        d = luma(fr[n + 1]) - luma(fr[n])
        out[name] = {'frames': [n, n + 1], 'box': [x0, y0, x1, y1], 'std_levels': round(float(d.std() / np.sqrt(2)), 2)}
    return out


def pause_test(frames):
    """Ten random frames side by side, as qa.py's, into qa/pause7-<lang>.png."""
    from PIL import ImageDraw
    s = 300
    tile = Image.new('RGB', (5 * s + 6 * 6, 2 * s + 3 * 6), 'white')
    for i, (n, img) in enumerate(sorted(frames.items())):
        im = Image.fromarray(img).resize((s, s), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 132, 18), fill=(255, 255, 255))
        d.text((6, 4), f'frame {n} ({n / FPS:.1f} s)', fill=(12, 10, 9))
        tile.paste(im, (6 + (i % 5) * (s + 6), 6 + (i // 5) * (s + 6)))
    tile.save(os.path.join(QA, f'pause7-{LANG}.png'))


def main():
    os.makedirs(QA, exist_ok=True)
    m = {'language': LANG}
    qa.OUT = OUT
    m['files'] = [qa.specs(f) for f in FILES]
    m['loudness'] = {f: qa.ebur128(os.path.join(OUT, f)) for f in REF_WAV}
    m['sync'] = {f: av_offset(os.path.join(OUT, f), w) for f, w in REF_WAV.items()}
    rep = json.load(open(os.path.join(AUDIO, 'report.json')))
    m['mix_report'] = {k: rep[k] for k in rep if k not in ('cues', 'limiter_frames_over_0_1_db')}
    m['hit_check'] = hit_check(MASTER)
    m['flashes'] = qa.flashes(MASTER)
    m['copy'] = copy_check()

    # Contrast: the type whose ground is not a flat colour of the palette (median of the area behind it in the
    # master): the message on its glass card over the maroon field, the placeholder in the bar, a sent message on its
    # bubble; and the palette's pairs for the type on flat colours.
    rng = np.random.default_rng(11)
    pause = sorted(int(n) for n in rng.choice(DUR, 10, replace=False))
    hexmix = lambda a, b, t: '#' + ''.join(f'{round(x * t + y * (1 - t)):02X}' for x, y in zip(qa.hexrgb(a), qa.hexrgb(b)))
    probes = {  # name: (frame, box, text colour, size); the boxes sit on the text in both languages
        "The message on its card over the maroon field (cream)": (270, (130, 430, 540, 470), COL['cream'], '48 px serif'),
        "The message's time on its card (pink)": (270, (884, 352, 953, 372), '#E2A4A6', '24 px mono'),
        '"Later" on its outlined button over the field (cream)': (270, (650, 582, 735, 606), COL['cream'], '30 px serif'),
        "What's next? in the bar (muted at 85 %)": (818, (120, 520, 460, 560), hexmix(COL['muted'], COL['card'], 0.85), '33 px serif'),
        'A sent message on its bubble (maroon)': (200, (560, 146, 960, 174), COL['maroon'], '30 px serif'),
    }
    want = sorted({v[0] for v in probes.values()} | set(pause) | {0, LAST} | {n + k for n, *_ in GRAIN_PATCHES.values() for k in (0, 1)})
    fr = qa.frames_at(MASTER, want)
    m['grain'] = grain(fr)
    rows = []
    for name, (n, (x0, y0, x1, y1), fg, size) in probes.items():
        bg = np.median(fr[n][y0:y1, x0:x1].reshape(-1, 3), axis=0)
        rows.append({'pair': name, 'frame': n, 'size': size, 'text': fg, 'background_rgb': [int(c) for c in bg],
                     'ratio': round(qa.contrast(qa.hexrgb(fg), bg), 2)})
    for name, fg, bg, size in (
            ('Type on the page', 'maroon', 'page', 'all sizes'), ('Type on a card', 'maroon', 'card', 'all sizes'),
            ('The plans line on the page', 'muted', 'page', '24 px mono'), ('Labels on a card', 'muted', 'card', '24 px'),
            ('Cream type on maroon (the call to action)', 'cream', 'maroon', 'all sizes'),
            ('Maroon type on a cream button (the refund)', 'maroon', 'cream', '30 px serif')):
        rows.append({'pair': name, 'frame': None, 'size': size, 'text': f'{fg} {COL[fg]}', 'background_rgb': [int(c) for c in qa.hexrgb(COL[bg])],
                     'ratio': round(qa.contrast(qa.hexrgb(COL[fg]), qa.hexrgb(COL[bg])), 2)})
    m['contrast'] = rows
    Image.fromarray(fr[0]).save(os.path.join(QA, f'first7-{LANG}.png'))
    Image.fromarray(fr[LAST]).save(os.path.join(QA, f'last7-{LANG}.png'))
    pause_test({n: fr[n] for n in pause})
    qa.run(['ffmpeg', '-y', '-v', 'error', '-i', MASTER, '-vf', 'fps=1,scale=240:-1,tile=7x6:padding=4:margin=4:color=white', '-frames:v', '1',
            os.path.join(QA, f'contact7-{LANG}.png')])
    m['pause_frames'] = pause

    with open(os.path.join(QA, f'measurements7-{LANG}.json'), 'w') as fh:
        json.dump(m, fh, indent=1)
    write_md(m)
    print(os.path.join(QA, f'measurements7-{LANG}.md'))


def write_md(m):
    L = [f'# Measurements: v7, {"English" if LANG == "en" else "Azerbaijani"}', '',
         'Generated by `scripts/qa7.py` from the finished files. The judgement and the checks that need eyes or ears are in '
         '`report7.md`.', '', '## Files', '',
         '| File | MB | Seconds | Frames | Video | Peak 1 s | Audio | CFR | Faststart |', '|---|---|---|---|---|---|---|---|---|']
    for f in m['files']:
        L.append(f"| `{f['file']}` | {f['size_mb']} | {f['duration_s']} | {f['frames']} | {f['video']}; {f['colour']}; {f['video_mbps']} Mbps "
                 f"| {f['peak_1s_mbps']} Mbps | {f['audio']} | {'yes' if f['cfr'] else 'NO'} (step {f['min_step_ms']}-{f['max_step_ms']} ms) "
                 f"| {'yes' if f['faststart'] else 'NO'} |")
    L += ['', '## Sound', '', '| File | Integrated | True peak | LRA | Offset from the mix | Correlation |', '|---|---|---|---|---|---|']
    for f, v in m['loudness'].items():
        s = m['sync'][f]
        L.append(f"| `{f}` | {v['integrated_lufs']} LUFS | {v['true_peak_dbtp']} dBTP | {v['lra_lu']} LU | {s['lag_ms']} ms | {s['correlation']} |")
    r = m['mix_report']
    L += ['', f"Mix (before encoding): {r['integrated_lufs']} LUFS, {r['true_peak_dbtp']} dBTP, limiter at most {r['limiter_max_reduction_db']} dB; "
          f"no-music {r['nomusic_integrated_lufs']} LUFS, {r['nomusic_true_peak_dbtp']} dBTP.", '', '### The two hits', '',
          '| Hit | Cue frame | Low end starts | Offset | Gap before it (master RMS / peak) |', '|---|---|---|---|---|']
    for name, h in m['hit_check'].items():
        L.append(f"| {name} | {h['cue_frame']} | {h['onset_frame']} | {h['offset_ms']} ms | {h['gap_master_rms_dbfs']} / {h['gap_master_peak_dbfs']} dBFS |")
    fl = m['flashes']
    L += ['', '## Picture', '', f"Flashes (WCAG 2.3.1, approximate): at most {fl['max_flashes_in_1s']} in any second "
          f"({fl['max_changes_in_1s']} changes; strict count {fl['max_overlapping_pairs_in_1s']}); saturated red at most "
          f"{fl['max_saturated_red_fraction']} of the frame.", '', '| Contrast | Frame | Size | Ratio |', '|---|---|---|---|']
    for c in m['contrast']:
        L.append(f"| {c['pair']} | {c['frame'] if c['frame'] is not None else 'palette'} | {c['size']} | {c['ratio']}:1 |")
    L += ['', 'Grain (std of 8-bit luma, frame to frame): ' + ', '.join(f"{k} {v['std_levels']}" for k, v in m['grain'].items()) + '.',
          '', '## Words', '', f"{m['copy']['strings_checked']} strings checked. Banned words: {m['copy']['banned_word_hits'] or 'none'}. "
          f"Exclamation marks: {m['copy']['exclamation_marks'] or 'none'}. In the source: {m['copy']['source_hits'] or 'none'}.",
          '', f"Pause test frames: {', '.join(str(n) for n in m['pause_frames'])}.", '']
    with open(os.path.join(QA, f'measurements7-{LANG}.md'), 'w') as fh:
        fh.write('\n'.join(L))


if __name__ == '__main__':
    main()
