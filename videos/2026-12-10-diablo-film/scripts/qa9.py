#!/usr/bin/env python3
"""Measure the v9 film's deliverables for one language and write qa/measurements9-<lang>.md and .json, and the QA
images (qa/contact9-<lang>.png, qa/pause9-<lang>.png, qa/first9-<lang>.png, qa/last9-<lang>.png; not in git).

Run from the project folder after scripts/assemble9.sh:
    python3 scripts/qa9.py en      (or az)

The measuring helpers are v4's (scripts/qa.py); this file only says what to measure in the v9 film (1920 × 1080). What
needs a person's eyes or ears is in qa/report9.md.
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

qa.W, qa.H = 1920, 1080  # the helpers read the frame size from their module
LANG = sys.argv[1] if len(sys.argv) > 1 else 'en'
ROOT, OUT, QA, BUILD = qa.ROOT, qa.OUT, qa.QA, qa.BUILD
FPS, W, H, SR = qa.FPS, qa.W, qa.H, qa.SR
AUDIO = os.path.join(BUILD, 'audio9', LANG)
NAME = f'diablo-v9-{LANG}'
MASTER = os.path.join(OUT, f'{NAME}-1080.mp4')
FILES = [f'{NAME}-1080.mp4', f'{NAME}-nomusic.mp4', f'{NAME}-preview.mp4']
REF_WAV = {f'{NAME}-1080.mp4': 'mix.wav', f'{NAME}-nomusic.mp4': 'nomusic.wav', f'{NAME}-preview.mp4': 'mix.wav'}
CUES = json.load(open(os.path.join(BUILD, f'cues9.{LANG}.json')))
DUR = CUES['duration']
LAST = DUR - 1
TL = CUES['tl']
COL = qa.COL
FIELD = '#DDBFB5'  # remotion/src/v9/config.ts
# The apps' colours, as remotion/src/v8/apps draws them (inbox.tsx and igphone.tsx, birbank.tsx, wolt.tsx, whatsapp.tsx),
# and the browser's address field (remotion/src/v8/browser.tsx).
APP = {
    'ig': {'ink': '#0C1014', 'sub': '#666666', 'fill': '#EFF2F5', 'incoming': '#EFEFEF', 'accent': '#5154EF', 'badge': '#E4163A'},
    'bank': {'red': '#E10B2A', 'ink': '#111111', 'sub': '#585F5E', 'icon': '#656463', 'page': '#F7F6F6', 'field': '#F2F2F4'},
    'wolt': {'blue': '#009DE0', 'blueText': '#0076B3', 'ink': '#202125', 'sub': '#5F6064'},
    'wa': {'ink': '#111111', 'sub': '#5A5A5A', 'time': '#636363', 'panel': '#FCFCFC', 'row': '#E9E9E9', 'bg': '#F0EFEB', 'out': '#E2FCD6',
           'outTime': '#55684A', 'green': '#0C7D47', 'badge': '#178045', 'typing': '#0A6E45'},
    'browser': {'field': '#EEEEF0', 'text': '#1C1C1E'},
}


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


def tap_check(path):
    """The refund's tap (the film's strongest moment; there is no whole-frame hit): where its click starts in the
    finished file against the frame the button is pressed on. The click is the only sound there above 4 kHz that
    rises so fast, so the onset is found on the high band's envelope."""
    a = qa.decoded_audio(path).mean(axis=1)
    hi = signal.sosfilt(signal.butter(4, 4000, 'highpass', fs=SR, output='sos'), a)
    w = int(0.001 * SR)
    env = np.sqrt(np.convolve(hi ** 2, np.ones(w) / w)[:len(hi)])
    t = TL['tap']
    lo, up = round((t - 3) * SR / FPS), round((t + 3) * SR / FPS)
    e = env[lo:up]
    k = int(np.argmax(e >= 0.5 * e.max()))
    return {'cue_frame': t, 'onset_frame': round((lo + k) * FPS / SR, 2), 'offset_ms': round(((lo + k) / SR - t / FPS) * 1000, 1)}


STRINGS_JS = r"""
import path from 'node:path';
import {build} from 'esbuild';
const res = await build({stdin: {contents: "export {COPY9, COPY_9, COPY8_9} from './copy9';",
  resolveDir: path.join(process.cwd(), 'src/v9'), loader: 'ts'}, bundle: true, write: false, format: 'esm', platform: 'node'});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const out = [];
const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
for (const k of ['COPY9', 'COPY_9', 'COPY8_9']) walk(m[k][process.argv[1]]);
console.log(JSON.stringify(out));
"""


def copy_check():
    """Every string the film draws in this language (v9's copy9.ts, which carries the v7 and v8 copy the film uses),
    against the brief's banned words (English) and exclamation marks; the banned words are also looked for anywhere in
    the v9 source, comments included."""
    strings = json.loads(qa.run(['node', '--input-type=module', '-e', STRINGS_JS, LANG], cwd=os.path.join(ROOT, 'remotion')).stdout)
    hits = sorted({s for s in strings for b in qa.BANNED if re.search(r'\b' + re.escape(b) + r'\b', s.lower())})
    bangs = sorted({s for s in strings if '!' in s})
    src_hits = []
    src = os.path.join(ROOT, 'remotion', 'src', 'v9')
    for d, _, files in sorted(os.walk(src)):
        for fn in sorted(files):
            if fn == 'shutter.ts' or not fn.endswith(('.ts', '.tsx')):
                continue
            rel = os.path.relpath(os.path.join(d, fn), src)
            for i, line in enumerate(open(os.path.join(d, fn), encoding='utf-8'), 1):
                for b in qa.BANNED:
                    if re.search(r'\b' + re.escape(b) + r'\b', line.lower()):
                        src_hits.append(f'{rel}:{i}: {b}')
    return {'language': LANG, 'strings_checked': len(strings), 'banned_word_hits': hits, 'exclamation_marks': bangs,
            'source_hits': src_hits}


# Still, empty patches (frame, x0, y0, x1, y1): the field while the morning card waits for the tap, the night field
# under the clock, the end card's field.
GRAIN_PATCHES = {'field': (640, 40, 860, 240, 1040), 'night field': (470, 40, 860, 240, 1040), 'end card': (1430, 40, 900, 240, 1060)}


def grain(fr):
    out = {}
    for name, (n, x0, y0, x1, y1) in GRAIN_PATCHES.items():
        luma = lambda im: im[y0:y1, x0:x1].astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])
        d = luma(fr[n + 1]) - luma(fr[n])
        out[name] = {'frames': [n, n + 1], 'box': [x0, y0, x1, y1], 'std_levels': round(float(d.std() / np.sqrt(2)), 2)}
    return out


def pause_test(frames):
    """Ten random frames, five by two, into qa/pause9-<lang>.png."""
    from PIL import ImageDraw
    w, h, g = 384, 216, 6
    tile = Image.new('RGB', (5 * w + 6 * g, 2 * h + 3 * g), 'white')
    for i, (n, img) in enumerate(sorted(frames.items())):
        im = Image.fromarray(img).resize((w, h), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 132, 18), fill=(255, 255, 255))
        d.text((6, 4), f'frame {n} ({n / FPS:.1f} s)', fill=(12, 10, 9))
        tile.paste(im, (g + (i % 5) * (w + g), g + (i // 5) * (h + g)))
    tile.save(os.path.join(QA, f'pause9-{LANG}.png'))


def main():
    os.makedirs(QA, exist_ok=True)
    m = {'language': LANG}
    qa.OUT = OUT
    m['files'] = [qa.specs(f) for f in FILES]
    m['loudness'] = {f: qa.ebur128(os.path.join(OUT, f)) for f in REF_WAV}
    m['sync'] = {f: av_offset(os.path.join(OUT, f), w) for f, w in REF_WAV.items()}
    rep = json.load(open(os.path.join(AUDIO, 'report.json')))
    m['mix_report'] = {k: rep[k] for k in rep if k not in ('cues', 'limiter_frames_over_0_1_db')}
    m['tap_check'] = tap_check(MASTER)
    m['flashes'] = qa.flashes(MASTER, w=426, h=240)
    m['copy'] = copy_check()

    # Contrast: the type whose ground is not one flat colour (the median of the area behind it in the master, so a box
    # sits on the text's ground with the text inside it); then the pairs of flat colours, the film's and each app's.
    rng = np.random.default_rng(11)
    pause = sorted(int(n) for n in rng.choice(DUR, 10, replace=False))
    probes = {  # name: (frame, box, text colour, size); the boxes sit on the text's ground in both languages
        'The ask in its bubble (cream on maroon)': (120, (1200, 310, 1500, 382), COL['cream'], '44 px serif'),
        "What's next? in the bar (muted on white)": (120, (440, 728, 1000, 792), COL['muted'], '46 px serif'),
        '"Introducing" on its pill (maroon on white)': (260, (862, 268, 1058, 312), COL['maroon'], '28 px sans, bold'),
        'The line under the name (maroon over the field)': (260, (660, 596, 1260, 664), COL['maroon'], '64 px serif'),
        'The night statement (maroon over the field)': (350, (120, 330, 780, 545), COL['maroon'], '100 px serif'),
        'The night statement, deep in the night (maroon)': (470, (120, 330, 780, 545), COL['maroon'], '100 px serif'),
        'The clock on its pill (maroon on white)': (470, (150, 605, 420, 675), COL['maroon'], '64 px mono'),
        "The browser's address (dark grey on its field)": (350, (1150, 199, 1580, 227), APP['browser']['text'], '26 px'),
        "Instagram: the customer's bubble (ink)": (350, (1370, 730, 1735, 800), APP['ig']['ink'], '26 px'),
        'Instagram: a last message on the open row (grey)': (350, (1010, 478, 1290, 508), APP['ig']['sub'], '26 px'),
        "Instagram: the chat's time (grey)": (350, (1500, 684, 1630, 712), APP['ig']['sub'], '26 px'),
        "Instagram: the shop's answer on its blue-violet bubble (white)": (470, (1430, 718, 1800, 792), '#FFFFFF', '26 px'),
        "The cursor's name tag (cream on maroon)": (350, (1385, 592, 1470, 620), COL['cream'], '26 px mono'),
        "The morning card's message (maroon on the card)": (640, (186, 470, 700, 600), COL['maroon'], '44 px serif'),
        "The morning card's time (muted)": (640, (636, 388, 740, 424), COL['muted'], '31 px mono'),
        '"Later" on its outlined button (maroon)': (640, (330, 645, 440, 690), COL['maroon'], '36 px serif'),
        'The refund on its maroon button (cream)': (640, (500, 645, 720, 690), COL['cream'], '36 px serif'),
        'The morning statement (maroon over the field)': (640, (900, 440, 1750, 650), COL['maroon'], '100 px serif'),
        'A step still to come (muted on the card)': (760, (410, 730, 780, 778), COL['muted'], '36 px serif'),
        'Bank: a heading on its page (grey)': (760, (1100, 258, 1300, 292), APP['bank']['sub'], '30 px'),
        'Bank: the amount in its field (ink)': (760, (1110, 465, 1420, 525), APP['bank']['ink'], '40 px'),
        'Bank: Continue on its red (white)': (760, (1110, 945, 1570, 1000), '#FFFFFF', '32 px bold'),
        'A step done (maroon on the card)': (930, (410, 650, 800, 700), COL['maroon'], '36 px serif'),
        'The second ask in its bubble (cream on maroon)': (1100, (1200, 310, 1500, 382), COL['cream'], '44 px serif'),
        "The reminder's name (maroon on white)": (1100, (598, 452, 980, 500), COL['maroon'], '40 px serif'),
        "The reminder's lines (muted on white)": (1100, (596, 532, 1060, 622), COL['muted'], '32 px serif'),
        'The evening statement (maroon over the field)': (1250, (120, 360, 680, 585), COL['maroon'], '100 px serif'),
        'WhatsApp: the reminder on its green bubble (ink)': (1250, (1405, 684, 1790, 756), APP['wa']['ink'], '28 px'),
        'WhatsApp: the time on the green bubble': (1250, (1690, 728, 1765, 756), APP['wa']['outTime'], '26 px'),
        "WhatsApp: Mom's answer on white (ink)": (1250, (1310, 772, 1630, 808), APP['wa']['ink'], '28 px'),
        'WhatsApp: "online" in the header (grey)': (1250, (1358, 272, 1440, 300), APP['wa']['sub'], '26 px'),
        'WhatsApp: the day over the doodles (grey)': (1250, (1515, 640, 1590, 664), APP['wa']['sub'], '26 px'),
        'The line on the end card (maroon over the field)': (1430, (660, 540, 1260, 610), COL['maroon'], '64 px serif'),
        'The call to action on maroon (cream)': (1430, (840, 690, 1080, 735), COL['cream'], '40 px serif'),
        'The plans line on the end card (muted over the field)': (1430, (740, 810, 1180, 850), COL['muted'], '32 px serif'),
    }
    want = sorted({v[0] for v in probes.values()} | set(pause) | {0, LAST} | {n + k for n, *_ in GRAIN_PATCHES.values() for k in (0, 1)})
    fr = qa.frames_at(MASTER, want)
    m['grain'] = grain(fr)
    rows = []
    for name, (n, (x0, y0, x1, y1), fg, size) in probes.items():
        bg = np.median(fr[n][y0:y1, x0:x1].reshape(-1, 3), axis=0)
        rows.append({'pair': name, 'frame': n, 'size': size, 'text': fg, 'background_rgb': [int(c) for c in bg],
                     'ratio': round(qa.contrast(qa.hexrgb(fg), bg), 2)})
    flat = [  # (name, text, ground, size): the film's pairs, then each app's (the colours in remotion/src/v8/apps)
        ('Type over the field', COL['maroon'], FIELD, 'all sizes'), ('Muted type over the field', COL['muted'], FIELD, '32 px'),
        ('Type on white', COL['maroon'], '#FFFFFF', 'all sizes'), ('Muted type on white', COL['muted'], '#FFFFFF', '32 px and up'),
        ('Type on the card', COL['maroon'], COL['card'], 'all sizes'), ('Muted type on the card', COL['muted'], COL['card'], '31 px and up'),
        ('Cream type on maroon', COL['cream'], COL['maroon'], 'all sizes'),
        ("The browser's address on its field", APP['browser']['text'], APP['browser']['field'], '26 px'),
        ('Instagram: text on white', APP['ig']['ink'], '#FFFFFF', '24 px and up'),
        ('Instagram: grey text on white', APP['ig']['sub'], '#FFFFFF', '24 px'),
        ('Instagram: grey text on the grey fills', APP['ig']['sub'], APP['ig']['fill'], '24 px'),
        ("Instagram: text on the customer's bubble", APP['ig']['ink'], APP['ig']['incoming'], '24 px'),
        ("Instagram: white on the shop's blue-violet bubble", '#FFFFFF', APP['ig']['accent'], '24 px'),
        ('Instagram: white on the unread count', '#FFFFFF', APP['ig']['badge'], '24 px bold'),
        ('Bank: text on white', APP['bank']['ink'], '#FFFFFF', '24 px and up'),
        ('Bank: text on the home page', APP['bank']['ink'], APP['bank']['page'], '24 px and up'),
        ('Bank: grey text on the home page', APP['bank']['sub'], APP['bank']['page'], '24 px'),
        ('Bank: grey text on white', APP['bank']['sub'], '#FFFFFF', '24 px'),
        ('Bank: grey text on its fields', APP['bank']['sub'], APP['bank']['field'], '24 px'),
        ('Bank: white on its red', '#FFFFFF', APP['bank']['red'], '28 px bold'),
        ('Wolt: text on white', APP['wolt']['ink'], '#FFFFFF', '24 px and up'),
        ('Wolt: grey text on white', APP['wolt']['sub'], '#FFFFFF', '24 px'),
        ('Wolt: blue text on white', APP['wolt']['blueText'], '#FFFFFF', '24 px'),
        ("Wolt: white on its blue button (the app's own colour; large bold type, kept on purpose)", '#FFFFFF', APP['wolt']['blue'], '28 px bold'),
        ('WhatsApp: text on the white panel', APP['wa']['ink'], APP['wa']['panel'], '24 px and up'),
        ('WhatsApp: a last message on the list', APP['wa']['sub'], APP['wa']['panel'], '24 px'),
        ('WhatsApp: a last message on the open row', APP['wa']['sub'], APP['wa']['row'], '24 px'),
        ('WhatsApp: times and the placeholder on the panel', APP['wa']['time'], APP['wa']['panel'], '24 px'),
        ("WhatsApp: the day over the chat's background", APP['wa']['sub'], APP['wa']['bg'], '24 px'),
        ("WhatsApp: text on the owner's green bubble", APP['wa']['ink'], APP['wa']['out'], '26 px'),
        ("WhatsApp: the time on the owner's green bubble", APP['wa']['outTime'], APP['wa']['out'], '24 px'),
        ('WhatsApp: an unread time (green)', APP['wa']['green'], APP['wa']['panel'], '24 px'),
        ('WhatsApp: white on an unread count', '#FFFFFF', APP['wa']['badge'], '24 px bold'),
    ]
    for name, fg, bg, size in flat:
        rows.append({'pair': name, 'frame': None, 'size': size, 'text': fg, 'background_rgb': [int(c) for c in qa.hexrgb(bg)],
                     'ratio': round(qa.contrast(qa.hexrgb(fg), qa.hexrgb(bg)), 2)})
    m['contrast'] = rows
    Image.fromarray(fr[0]).save(os.path.join(QA, f'first9-{LANG}.png'))
    Image.fromarray(fr[LAST]).save(os.path.join(QA, f'last9-{LANG}.png'))
    pause_test({n: fr[n] for n in pause})
    qa.run(['ffmpeg', '-y', '-v', 'error', '-i', MASTER, '-vf', 'fps=1,scale=256:-1,tile=7x7:padding=4:margin=4:color=white', '-frames:v', '1',
            os.path.join(QA, f'contact9-{LANG}.png')])
    m['pause_frames'] = pause

    with open(os.path.join(QA, f'measurements9-{LANG}.json'), 'w') as fh:
        json.dump(m, fh, indent=1)
    write_md(m)
    print(os.path.join(QA, f'measurements9-{LANG}.md'))


def write_md(m):
    L = [f'# Measurements: v9, {"English" if LANG == "en" else "Azerbaijani"}', '',
         'Generated by `scripts/qa9.py` from the finished files. The judgement and the checks that need eyes or ears are in '
         '`report9.md`.', '', '## Files', '',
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
    t = m['tap_check']
    L += ['', f"Mix (before encoding): {r['integrated_lufs']} LUFS, {r['true_peak_dbtp']} dBTP, limiter at most {r['limiter_max_reduction_db']} dB "
          f"(effects bus {r['fx_limiter_max_reduction_db']} dB); no-music {r['nomusic_integrated_lufs']} LUFS, {r['nomusic_true_peak_dbtp']} dBTP.",
          '', f"The refund's tap (no whole-frame hit in this film): pressed on frame {t['cue_frame']}, its click starts on frame "
          f"{t['onset_frame']} in the master ({t['offset_ms']} ms)."]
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
    with open(os.path.join(QA, f'measurements9-{LANG}.md'), 'w') as fh:
        fh.write('\n'.join(L))


if __name__ == '__main__':
    main()
