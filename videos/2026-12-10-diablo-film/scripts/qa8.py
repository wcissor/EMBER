#!/usr/bin/env python3
"""Measure the v8 film's deliverables for one language and write qa/measurements8-<lang>.md and .json, and the QA
images (qa/contact8-<lang>.png, qa/pause8-<lang>.png, qa/first8-<lang>.png, qa/last8-<lang>.png; not in git).

Run from the project folder after scripts/assemble8.sh:
    python3 scripts/qa8.py en      (or az)

The measuring helpers are v4's (scripts/qa.py) and v7's (scripts/qa7.py); this file only says what to measure in the
v8 film. What needs a person's eyes or ears is in qa/report8.md.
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
AUDIO = os.path.join(BUILD, 'audio8', LANG)
NAME = f'diablo-v8-{LANG}'
MASTER = os.path.join(OUT, f'{NAME}-1080.mp4')
FILES = [f'{NAME}-1080.mp4', f'{NAME}-nomusic.mp4', f'{NAME}-preview.mp4']
REF_WAV = {f'{NAME}-1080.mp4': 'mix.wav', f'{NAME}-nomusic.mp4': 'nomusic.wav', f'{NAME}-preview.mp4': 'mix.wav'}
CUES = json.load(open(os.path.join(BUILD, f'cues8.{LANG}.json')))
DUR = CUES['duration']
LAST = DUR - 1
TL = CUES['tl']
INTRO = CUES['intro']['frames']  # the opening (scene O): the probes below are written in v8's frames and moved on by it
HITS = {'the bull (the one hit)': TL['bull']}
COL = qa.COL
# The apps' colours, as remotion/src/v8/apps draws them (inbox.tsx and igphone.tsx, birbank.tsx, wolt.tsx, whatsapp.tsx).
APP = {
    'ig': {'ink': '#0C1014', 'sub': '#666666', 'fill': '#EFF2F5', 'incoming': '#EFEFEF', 'accent': '#5154EF', 'badge': '#E4163A'},
    'bank': {'red': '#E10B2A', 'ink': '#111111', 'sub': '#585F5E', 'icon': '#656463', 'page': '#F7F6F6', 'field': '#F2F2F4'},
    'wolt': {'blue': '#009DE0', 'blueText': '#0076B3', 'ink': '#202125', 'sub': '#5F6064'},
    'wa': {'ink': '#111111', 'sub': '#5A5A5A', 'time': '#636363', 'panel': '#FCFCFC', 'row': '#E9E9E9', 'bg': '#F0EFEB', 'out': '#E2FCD6',
           'outTime': '#55684A', 'green': '#0C7D47', 'badge': '#178045', 'typing': '#0A6E45'},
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


def hit_check(path):
    """The film's one whole-frame hit, the bull, in the finished file: where its low end starts and how quiet the gap
    before it is. It comes after a tenth of a second of silence, so the onset is looked for from the start of that gap:
    the bass under the roll can sit within 6 dB of the hit's low end, and a search from six frames before would find
    the bass instead of the hit."""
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
const res = await build({stdin: {contents: "export {COPY} from '../v7/copy'; export {COPY8} from './copy8';",
  resolveDir: path.join(process.cwd(), 'src/v8'), loader: 'ts'}, bundle: true, write: false, format: 'esm', platform: 'node'});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const out = [];
const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
walk(m.COPY[process.argv[1]]);
walk(m.COPY8[process.argv[1]]);
console.log(JSON.stringify(out));
"""


def copy_check():
    """Every string the film draws in this language (v7's copy.ts and v8's copy8.ts), against the brief's banned words
    (English) and exclamation marks; the banned words are also looked for anywhere in the v8 source, comments
    included."""
    strings = json.loads(qa.run(['node', '--input-type=module', '-e', STRINGS_JS, LANG], cwd=os.path.join(ROOT, 'remotion')).stdout)
    hits = sorted({s for s in strings for b in qa.BANNED if re.search(r'\b' + re.escape(b) + r'\b', s.lower())})
    bangs = sorted({s for s in strings if '!' in s})
    src_hits = []
    src = os.path.join(ROOT, 'remotion', 'src', 'v8')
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


# Still, empty patches (frame, x0, y0, x1, y1): the field below the morning card while it waits for the tap, the
# empty white of the Instagram chat on the phone before Diablo types, the end card below the plans line.
GRAIN_PATCHES = {'field': (INTRO + 350, 40, 760, 240, 900), 'app white': (INTRO + 536, 620, 260, 1000, 560),
                 'end card': (INTRO + 1150, 40, 820, 240, 1000)}


def grain(fr):
    out = {}
    for name, (n, x0, y0, x1, y1) in GRAIN_PATCHES.items():
        luma = lambda im: im[y0:y1, x0:x1].astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])
        d = luma(fr[n + 1]) - luma(fr[n])
        out[name] = {'frames': [n, n + 1], 'box': [x0, y0, x1, y1], 'std_levels': round(float(d.std() / np.sqrt(2)), 2)}
    return out


def pause_test(frames):
    """Ten random frames side by side, as qa.py's, into qa/pause8-<lang>.png."""
    from PIL import ImageDraw
    s = 300
    tile = Image.new('RGB', (5 * s + 6 * 6, 2 * s + 3 * 6), 'white')
    for i, (n, img) in enumerate(sorted(frames.items())):
        im = Image.fromarray(img).resize((s, s), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 132, 18), fill=(255, 255, 255))
        d.text((6, 4), f'frame {n} ({n / FPS:.1f} s)', fill=(12, 10, 9))
        tile.paste(im, (6 + (i % 5) * (s + 6), 6 + (i // 5) * (s + 6)))
    tile.save(os.path.join(QA, f'pause8-{LANG}.png'))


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
    # master): the film's own type on glass and over the field, and the apps' type on their bubbles and pills; then
    # the pairs of flat colours, the palette's and each app's.
    rng = np.random.default_rng(11)
    pause = sorted(int(n) for n in rng.choice(DUR, 10, replace=False))
    over = lambda c, a: ('over', c, a)  # a colour at an opacity, over the measured ground
    probes = {  # name: (frame, box, text colour, size); the boxes sit on the text, or beside it, in both languages
        '"Introducing" over the opening (muted)': (36, (430, 384, 650, 412), COL['muted'], '28 px mono'),
        "The address in the browser's field (dark grey)": (INTRO + 200, (457, 195, 623, 218), '#2C2C2E', '24 px'),
        'The ask in its bubble (maroon)': (INTRO + 200, (720, 108, 960, 138), COL['maroon'], '30 px serif'),
        "What's next? in the bar (muted at 85 %)": (INTRO + 200, (145, 945, 315, 980), over(COL['muted'], 0.85), '32 px serif'),
        "The morning card's message (maroon)": (INTRO + 340, (330, 495, 660, 580), COL['maroon'], 'serif, sized to fit'),
        "The morning card's time (muted)": (INTRO + 340, (678, 425, 750, 448), COL['muted'], '24 px mono'),
        '"Later" on its outlined button (maroon)': (INTRO + 340, (452, 625, 510, 652), COL['maroon'], '28 px serif'),
        'The refund on its maroon button (cream)': (INTRO + 340, (600, 625, 712, 652), COL['cream'], '28 px serif'),
        'A step still to come (muted at 85 %)': (INTRO + 548, (130, 703, 345, 728), over(COL['muted'], 0.85), '30 px serif'),
        "The reminder card's lines (muted)": (INTRO + 765, (540, 282, 760, 307), COL['muted'], '28 px serif'),
        'The reminder chip over the field (maroon)': (INTRO + 860, (700, 110, 845, 135), COL['maroon'], '30 px serif'),
        "The cursor's name tag (cream)": (INTRO + 860, (897, 891, 972, 912), COL['cream'], '24 px mono'),
        "Instagram: the customer's bubble (ink)": (INTRO + 200, (588, 635, 700, 660), APP['ig']['ink'], '24 px'),
        "Instagram: a conversation's last message (grey)": (INTRO + 200, (222, 810, 420, 835), APP['ig']['sub'], '24 px'),
        "Instagram: the chat's time (grey)": (INTRO + 200, (737, 583, 800, 606), APP['ig']['sub'], '24 px'),
        'Bank: a heading on the home page (grey)': (INTRO + 440, (617, 758, 790, 786), APP['bank']['sub'], '28 px'),
        'Wolt: a second line (grey)': (INTRO + 634, (668, 489, 900, 513), APP['wolt']['sub'], '24 px'),
        "WhatsApp: a sent message on its green bubble (ink)": (INTRO + 860, (620, 744, 950, 770), APP['wa']['ink'], '26 px'),
        'WhatsApp: the time on the green bubble (green grey)': (INTRO + 860, (900, 785, 960, 805), APP['wa']['outTime'], '24 px'),
        'WhatsApp: "last seen" in the header (grey)': (INTRO + 860, (566, 279, 800, 301), APP['wa']['sub'], '24 px'),
        'WhatsApp: the day written over the doodles (grey)': (INTRO + 860, (712, 696, 806, 718), APP['wa']['sub'], '24 px'),
        'The tagline on the end card (maroon)': (INTRO + 1150, (420, 525, 660, 556), COL['maroon'], '42 px serif'),
        'The call to action on maroon (cream)': (INTRO + 1150, (480, 640, 600, 665), COL['cream'], '30 px serif'),
        'The plans line on the end card (muted)': (INTRO + 1150, (350, 722, 730, 742), COL['muted'], '24 px mono'),
    }
    want = sorted({v[0] for v in probes.values()} | set(pause) | {0, LAST} | {n + k for n, *_ in GRAIN_PATCHES.values() for k in (0, 1)})
    fr = qa.frames_at(MASTER, want)
    m['grain'] = grain(fr)
    rows = []
    for name, (n, (x0, y0, x1, y1), fg, size) in probes.items():
        bg = np.median(fr[n][y0:y1, x0:x1].reshape(-1, 3), axis=0)
        if isinstance(fg, tuple):
            _, c, a = fg
            rgb = [x * a + y * (1 - a) for x, y in zip(qa.hexrgb(c), bg)]
            fg = f'{c} at {round(a * 100)} %'
        else:
            rgb = qa.hexrgb(fg)
        rows.append({'pair': name, 'frame': n, 'size': size, 'text': fg, 'background_rgb': [int(c) for c in bg],
                     'ratio': round(qa.contrast(rgb, bg), 2)})
    flat = [  # (name, text, ground, size): the palette's pairs, then each app's (the colours in remotion/src/v8/apps)
        ('Type on the page', COL['maroon'], COL['page'], 'all sizes'), ('Type on a card', COL['maroon'], COL['card'], 'all sizes'),
        ('Labels on a card', COL['muted'], COL['card'], '24 px'), ('Cream type on maroon', COL['cream'], COL['maroon'], 'all sizes'),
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
        ('Bank: the search word on its white pill', APP['bank']['icon'], '#FFFFFF', '24 px'),
        ('Bank: white on its red', '#FFFFFF', APP['bank']['red'], '28 px bold'),
        ('Bank: red text on white (Close)', APP['bank']['red'], '#FFFFFF', '26 px bold'),
        ('Wolt: text on white', APP['wolt']['ink'], '#FFFFFF', '24 px and up'),
        ('Wolt: grey text on white', APP['wolt']['sub'], '#FFFFFF', '24 px'),
        ('Wolt: blue text on white', APP['wolt']['blueText'], '#FFFFFF', '24 px'),
        ("Wolt: white on its blue button (the app's own colour; an open choice)", '#FFFFFF', APP['wolt']['blue'], '28 px bold'),
        ('WhatsApp: text on the white panel', APP['wa']['ink'], APP['wa']['panel'], '24 px and up'),
        ('WhatsApp: a last message on the list', APP['wa']['sub'], APP['wa']['panel'], '24 px'),
        ('WhatsApp: a last message on the open row', APP['wa']['sub'], APP['wa']['row'], '24 px'),
        ('WhatsApp: times and the placeholder on the panel', APP['wa']['time'], APP['wa']['panel'], '24 px'),
        ('WhatsApp: the time in a white bubble', APP['wa']['time'], '#FFFFFF', '24 px'),
        ("WhatsApp: the day over the chat's background", APP['wa']['sub'], APP['wa']['bg'], '24 px'),
        ("WhatsApp: text on the owner's green bubble", APP['wa']['ink'], APP['wa']['out'], '26 px'),
        ("WhatsApp: the time on the owner's green bubble", APP['wa']['outTime'], APP['wa']['out'], '24 px'),
        ('WhatsApp: an unread time (green)', APP['wa']['green'], APP['wa']['panel'], '24 px'),
        ('WhatsApp: white on an unread count', '#FFFFFF', APP['wa']['badge'], '24 px bold'),
        ('WhatsApp: "typing…" on the open row', APP['wa']['typing'], APP['wa']['row'], '24 px'),
    ]
    for name, fg, bg, size in flat:
        rows.append({'pair': name, 'frame': None, 'size': size, 'text': fg, 'background_rgb': [int(c) for c in qa.hexrgb(bg)],
                     'ratio': round(qa.contrast(qa.hexrgb(fg), qa.hexrgb(bg)), 2)})
    m['contrast'] = rows
    Image.fromarray(fr[0]).save(os.path.join(QA, f'first8-{LANG}.png'))
    Image.fromarray(fr[LAST]).save(os.path.join(QA, f'last8-{LANG}.png'))
    pause_test({n: fr[n] for n in pause})
    qa.run(['ffmpeg', '-y', '-v', 'error', '-i', MASTER, '-vf', 'fps=1,scale=240:-1,tile=7x6:padding=4:margin=4:color=white', '-frames:v', '1',
            os.path.join(QA, f'contact8-{LANG}.png')])
    m['pause_frames'] = pause

    with open(os.path.join(QA, f'measurements8-{LANG}.json'), 'w') as fh:
        json.dump(m, fh, indent=1)
    write_md(m)
    print(os.path.join(QA, f'measurements8-{LANG}.md'))


def write_md(m):
    L = [f'# Measurements: v8, {"English" if LANG == "en" else "Azerbaijani"}', '',
         'Generated by `scripts/qa8.py` from the finished files. The judgement and the checks that need eyes or ears are in '
         '`report8.md`.', '', '## Files', '',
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
          f"no-music {r['nomusic_integrated_lufs']} LUFS, {r['nomusic_true_peak_dbtp']} dBTP.", '', '### The hit', '',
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
    with open(os.path.join(QA, f'measurements8-{LANG}.md'), 'w') as fh:
        fh.write('\n'.join(L))


if __name__ == '__main__':
    main()
