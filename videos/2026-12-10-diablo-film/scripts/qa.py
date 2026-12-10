#!/usr/bin/env python3
"""Measure the deliverables in out/ and write qa/measurements.md, qa/measurements.json and the QA images.

Run from the project folder after scripts/assemble.sh:
    python3 scripts/qa.py

Everything here is measured from the finished files (or from the film's own config). What needs a person's eyes or
ears is listed in qa/report.md.
"""
import glob
import json
import os
import re
import struct
import subprocess

import numpy as np
from PIL import Image, ImageDraw
from scipy import signal
from scipy.io import wavfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
OUT, QA, BUILD = (os.path.join(ROOT, d) for d in ('out', 'qa', 'build'))
NAME = 'diablo-film'
MASTER = os.path.join(OUT, f'{NAME}-1080.mp4')
FILES = [f'{NAME}-1080.mp4', f'{NAME}-nomusic.mp4', f'{NAME}-preview.mp4']
REF_WAV = {f'{NAME}-1080.mp4': 'mix.wav', f'{NAME}-nomusic.mp4': 'nomusic.wav', f'{NAME}-preview.mp4': 'mix.wav'}
FPS, W, H = 30, 1080, 1080
SR = 48000
CUES = json.load(open(os.path.join(BUILD, 'cues.json')))
DUR = CUES['duration']  # frames
LAST = DUR - 1
HITS = {'dive into the chat field (hit 1)': CUES['tl']['field'], 'the bull (hit 2)': CUES['tl']['bull']}
# The palette (remotion/src/film/theme.ts).
COL = {'page': '#F5EFE4', 'card': '#FFFCF7', 'tile': '#F9F4EB', 'maroon': '#550119', 'deep': '#28000A', 'cream': '#FCF8EE',
       'muted': '#664650', 'rose': '#7A394C', 'ochreText': '#7D5A10', 'tagOnField': '#E9D3D6', 'maroonDeep': '#3E0012'}


def run(cmd, text=True, cwd=None):
    return subprocess.run(cmd, capture_output=True, text=text, check=True, cwd=cwd)


# ---- Container and streams


def probe(path):
    return json.loads(run(['ffprobe', '-v', 'error', '-count_packets', '-show_streams', '-show_format', '-of', 'json', path]).stdout)


def top_atoms(path):
    """Top-level MP4 boxes in file order (faststart puts moov before mdat)."""
    names, pos, total = [], 0, os.path.getsize(path)
    with open(path, 'rb') as fh:
        while pos + 8 <= total:
            fh.seek(pos)
            size, kind = struct.unpack('>I4s', fh.read(8))
            if size == 1:
                size = struct.unpack('>Q', fh.read(8))[0]
            elif size == 0:
                size = total - pos
            names.append(kind.decode('latin1'))
            pos += size
    return names


def video_timing(path):
    """Frame timestamps in display order (constant frame rate?) and the largest bitrate over any one second."""
    rows = run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=pts_time,size', '-of', 'csv=p=0',
                path]).stdout.split()
    pk = sorted((float(a), int(b)) for a, b in (r.split(',')[:2] for r in rows))
    pts = np.array([p for p, _ in pk])
    size = np.array([s for _, s in pk], float)
    d = np.diff(pts)
    peak = float(np.convolve(size * 8, np.ones(FPS), 'valid').max() / 1e6) if len(size) >= FPS else float(size.sum() * 8 / 1e6)
    return {'frames': len(pts), 'first_pts': round(float(pts[0]), 4), 'cfr': bool(np.allclose(d, 1 / FPS, atol=2e-4)),
            'min_step_ms': round(float(d.min()) * 1000, 2), 'max_step_ms': round(float(d.max()) * 1000, 2),
            'peak_1s_mbps': round(peak, 1)}


def specs(name):
    path = os.path.join(OUT, name)
    p = probe(path)
    v = next(s for s in p['streams'] if s['codec_type'] == 'video')
    a = next((s for s in p['streams'] if s['codec_type'] == 'audio'), None)
    atoms = top_atoms(path)
    info = {
        'file': name,
        'size_mb': round(os.path.getsize(path) / 1e6, 1),
        'duration_s': round(float(p['format']['duration']), 3),
        'bitrate_mbps': round(int(p['format']['bit_rate']) / 1e6, 1),
        'video': f"{v['codec_name']} {v.get('profile')} L{int(v.get('level', 0)) / 10:g}, {v['width']}x{v['height']}, {v['pix_fmt']}, "
                 f"{v['r_frame_rate']} (avg {v['avg_frame_rate']})",
        'colour': f"{v.get('color_primaries', '?')}/{v.get('color_transfer', '?')}/{v.get('color_space', '?')}, {v.get('color_range', '?')} range",
        'video_mbps': round(int(v.get('bit_rate', 0)) / 1e6, 1),
        'audio': (f"{a['codec_name']} {a.get('profile')}, {a['sample_rate']} Hz, {a['channels']} ch, {round(int(a['bit_rate']) / 1000)} kbps"
                  if a else 'none (silent)'),
        'audio_start_s': float(a['start_time']) if a else None,
        'video_start_s': float(v['start_time']),
        'faststart': atoms.index('moov') < atoms.index('mdat'),
        'atoms': ' '.join(atoms),
    }
    info.update(video_timing(path))
    return info


# ---- Sound


def ebur128(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true:framelog=quiet',
                          '-f', 'null', '-'], capture_output=True, text=True).stderr
    s = err[err.rfind('Summary:'):]
    num = lambda pat: float(re.search(pat, s).group(1))
    return {'integrated_lufs': num(r'I:\s+(-?[\d.]+) LUFS'), 'lra_lu': num(r'LRA:\s+(-?[\d.]+) LU'),
            'true_peak_dbtp': num(r'Peak:\s+(-?[\d.]+) dBFS')}


def decoded_audio(path):
    raw = run(['ffmpeg', '-v', 'error', '-i', path, '-map', '0:a:0', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], text=False).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2)


def av_offset(path, ref_name):
    """Cross-correlate the decoded AAC with the mix it was made from: the lag is the sound's offset from the picture."""
    _, ref = wavfile.read(os.path.join(BUILD, 'audio', ref_name))
    dec = decoded_audio(path)
    n = 12 * SR
    a, b = dec[:n].mean(axis=1), ref[:n].mean(axis=1)
    c = signal.correlate(a, b, mode='full', method='fft')
    lag = int(np.argmax(c)) - (len(b) - 1)
    k = slice(max(0, lag), n + min(0, lag))
    r = np.corrcoef(a[k], b[k.start - lag:k.stop - lag])[0, 1]
    return {'lag_samples': lag, 'lag_ms': round(lag / SR * 1000, 2), 'correlation': round(float(r), 4),
            'decoded_s': round(len(dec) / SR, 3), 'reference_s': round(len(ref) / SR, 3)}


def hit_check(path):
    """The two whole-frame hits in the finished file: where each one's low end starts (the first point, within 6
    frames of its cue, where the 2 ms envelope of everything under 120 Hz reaches half of its peak there; causal
    filters, so it can read a few ms late but never early), and how quiet the gap is that the music leaves before
    each (frames hit - 3 to hit, measured over its first 2.5 frames so the codec's smear of the attack is not
    counted)."""
    a = decoded_audio(path).mean(axis=1)
    low = signal.sosfilt(signal.butter(4, 120, 'lowpass', fs=SR, output='sos'), a)
    w = int(0.002 * SR)
    env = np.sqrt(np.convolve(low ** 2, np.ones(w) / w)[:len(low)])
    _, ref = wavfile.read(os.path.join(BUILD, 'audio', 'mix.wav'))
    db = lambda x: round(float(20 * np.log10(max(x, 1e-9))), 1)
    out = {}
    for name, h in HITS.items():
        lo, hi = round((h - 6) * SR / FPS), round((h + 6) * SR / FPS)
        e = env[lo:hi]
        k = int(np.argmax(e >= 0.5 * e.max()))
        g0, g1 = round((h - 3) * SR / FPS), round((h - 0.5) * SR / FPS)
        out[name] = {'cue_frame': h, 'onset_frame': round((lo + k) * FPS / SR, 2), 'offset_ms': round(((lo + k) / SR - h / FPS) * 1000, 1),
                     'gap_frames': [h - 3, h], 'gap_master_rms_dbfs': db(np.sqrt(np.mean(a[g0:g1] ** 2))),
                     'gap_master_peak_dbfs': db(np.abs(a[g0:g1]).max()), 'gap_mix_wav_peak_dbfs': db(np.abs(ref[g0:g1]).max())}
    return out


# ---- Picture


def srgb_to_linear(u8):
    c = u8 / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


LIN = srgb_to_linear(np.arange(256))


def rel_lum(rgb):
    r, g, b = (srgb_to_linear(np.asarray(rgb, float)))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(fg, bg):
    hi, lo = sorted([rel_lum(fg), rel_lum(bg)], reverse=True)
    return (hi + 0.05) / (lo + 0.05)


def hexrgb(h):
    return np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], float)


def frames_at(path, numbers):
    """Full-size RGB frames by number, in one decoding pass."""
    sel = '+'.join(f'eq(n\\,{n})' for n in numbers)
    raw = run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'select={sel}', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt',
               'rgb24', '-'], text=False).stdout
    arr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    return dict(zip(sorted(numbers), arr))


# Still, empty patches (frame, x0, y0, x1, y1): the page while the topics hold, the maroon field above the saved
# versions, the end card.
GRAIN_PATCHES = {'page': (775, 40, 300, 200, 700), 'maroon field': (1425, 40, 120, 240, 320), 'end card': (1785, 40, 120, 240, 420)}


def grain(fr):
    """The grain as the viewer gets it. In a still, empty patch the grain is the only thing that changes from one frame
    to the next (a new pattern every frame), so its standard deviation is that of the difference over the square root
    of 2 (BT.709 luma of the decoded frames, in 8-bit levels)."""
    out = {}
    for name, (n, x0, y0, x1, y1) in GRAIN_PATCHES.items():
        luma = lambda im: im[y0:y1, x0:x1].astype(np.float64) @ np.array([0.2126, 0.7152, 0.0722])
        d = luma(fr[n + 1]) - luma(fr[n])
        out[name] = {'frames': [n, n + 1], 'box': [x0, y0, x1, y1], 'std_levels': round(float(d.std() / np.sqrt(2)), 2)}
    return out


def flashes(path, w=240, h=240, win=30, stride=15):
    """WCAG 2.3.1 general and red flashes, approximately: the relative luminance of every 30x30 window of a 2/9-size
    decode (each window is 135x135 px at full size, about a quarter of a 10-degree field at a phone's viewing
    distance), turned into transitions (a swing of at least 0.1 whose darker end is under 0.8); a flash is a pair of
    opposing transitions."""
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24',
                          '-'], stdout=subprocess.PIPE)
    ys, xs = np.arange(0, h - win + 1, stride), np.arange(0, w - win + 1, stride)
    series, red = [], []
    while True:
        buf = p.stdout.read(w * h * 3)
        if len(buf) < w * h * 3:
            break
        a = np.frombuffer(buf, np.uint8).reshape(h, w, 3)
        lin = LIN[a]
        y = 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]
        s = np.pad(y.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
        m = (s[ys[:, None] + win, xs[None, :] + win] - s[ys[:, None], xs[None, :] + win] - s[ys[:, None] + win, xs[None, :]]
             + s[ys[:, None], xs[None, :]]) / win ** 2
        series.append(m.ravel())
        tot = a.astype(int).sum(axis=2)
        red.append(float(((a[..., 0] / np.maximum(tot, 1) >= 0.8) & (tot >= 60)).mean()))
    p.wait()
    L = np.array(series)  # frames x windows
    nx = len(xs)
    where = lambda k: {'x': int(xs[k % nx] * W // w), 'y': int(ys[k // nx] * H // h)}  # window's top left, full size
    # Two counts. Standard (as WCAG's "pair of opposing changes" and the usual analysers read it): every change that
    # counts, ending inside a one-second window, two changes to a flash. Strict: overlapping pairs, so each change is
    # used twice (five changes give four "flashes"); kept as the cautious upper bound.
    worst_t, worst_t_at, worst_p, worst_p_at, biggest = 0, None, 0, None, []
    for k in range(L.shape[1]):
        piv = zigzag(L[:, k], 0.01)
        segs = [(piv[j], piv[j + 1]) for j in range(len(piv) - 1)]
        counted = [abs(L[b, k] - L[a, k]) >= 0.1 and min(L[a, k], L[b, k]) < 0.8 for a, b in segs]
        for (a, b), c in zip(segs, counted):
            if c:
                biggest.append((round(abs(float(L[b, k] - L[a, k])), 3), int(a), int(b)))
        ends = [b for (a, b), c in zip(segs, counted) if c]
        for e in ends:
            inside = [e2 for e2 in ends if e - FPS < e2 <= e]
            if len(inside) > worst_t:
                worst_t, worst_t_at = len(inside), {'frames': [int(inside[0]), int(e)], **where(k)}
        pairs = [segs[j + 1][1] for j in range(len(segs) - 1) if counted[j] and counted[j + 1] and segs[j + 1][1] - segs[j][0] <= FPS]
        for e in pairs:
            inside = [e2 for e2 in pairs if e - FPS < e2 <= e]
            if len(inside) > worst_p:
                worst_p, worst_p_at = len(inside), {'frames': [int(inside[0]), int(e)], **where(k)}
    biggest = sorted(set(biggest), reverse=True)
    return {'frames': L.shape[0], 'windows': L.shape[1], 'window_px': win * W // w,
            'max_changes_in_1s': worst_t, 'max_flashes_in_1s': worst_t // 2, 'worst_at': worst_t_at,
            'max_overlapping_pairs_in_1s': worst_p, 'overlapping_worst_at': worst_p_at,
            'largest_transitions': [{'swing': s, 'from_frame': a, 'to_frame': b} for s, a, b in biggest[:3]],
            'max_saturated_red_fraction': round(max(red), 5)}


def zigzag(x, th):
    """Turning points of a series, ignoring wiggles smaller than th."""
    piv, d, e = [0], 0, 0
    for i in range(1, len(x)):
        if d >= 0 and x[i] > x[e] or d <= 0 and x[i] < x[e]:
            e = i
        if d == 0 and abs(x[e] - x[0]) > th:
            d = 1 if x[e] > x[0] else -1
        elif d == 1 and x[e] - x[i] > th:
            piv.append(e)
            d, e = -1, i
        elif d == -1 and x[i] - x[e] > th:
            piv.append(e)
            d, e = 1, i
    if e != piv[-1]:
        piv.append(e)
    return piv


# ---- Copy


BANNED = ['llm', 'evals', 'orchestration', 'pipeline', 'revolutionary', 'seamless', 'unlock', 'the future of', 'game-changing',
          'groundbreaking', 'cutting-edge', 'next-level', 'supercharge', 'empower', 'unleash', 'elevate', 'delve', 'imagine']
# Every string the film draws comes from config.ts. It is evaluated with esbuild and every exported value is walked, so
# an apostrophe in a comment cannot pair with a quote and hide a string from the check.
STRINGS_JS = r"""
import path from 'node:path';
import {build} from 'esbuild';
const res = await build({stdin: {contents: "export * from './config';", resolveDir: path.join(process.cwd(), 'src/film'),
  loader: 'ts'}, bundle: true, write: false, format: 'esm', platform: 'node'});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const out = [];
const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
Object.values(m).forEach(walk);
console.log(JSON.stringify({strings: out, captions: m.CAPTIONS}));
"""


def copy_check():
    got = json.loads(run(['node', '--input-type=module', '-e', STRINGS_JS], cwd=os.path.join(ROOT, 'remotion')).stdout)
    strings = got['strings']
    hits = sorted({s for s in strings for b in BANNED if re.search(r'\b' + re.escape(b) + r'\b', s.lower())})
    bangs = sorted({s for s in strings if '!' in s})
    # A second net: the banned words anywhere in the film's source, comments included.
    src_hits = []
    for path in sorted(glob.glob(os.path.join(ROOT, 'remotion', 'src', 'film', '*.ts*'))):
        if path.endswith('shutter.ts'):
            continue
        for i, line in enumerate(open(path, encoding='utf-8'), 1):
            for b in BANNED:
                if re.search(r'\b' + re.escape(b) + r'\b', line.lower()):
                    src_hits.append(f'{os.path.basename(path)}:{i}: {b}')
    return {'strings_checked': len(strings), 'banned_word_hits': hits, 'exclamation_marks': bangs, 'source_hits': src_hits}, got['captions']


def caption_timing(captions):
    """Each caption from its first word to its exit, against the read-twice guideline (0.3 s a word + 0.5 s), and how
    long it holds with every word in place (its words come in 3 frames apart and ease in over 9; ui.tsx)."""
    rows = []
    for c in captions:
        words = len(c['text'].split())
        on = (c['out'] - c['at']) / FPS
        settled = (c['out'] - (c['at'] + 3 * (words - 1) + 9)) / FPS
        rows.append({'text': c['text'], 'words': words, 'on_s': round(on, 2), 'settled_s': round(settled, 2),
                     'guideline_s': round(0.3 * words + 0.5, 2)})
    return rows


# ---- Images for the eyes


def contact_sheet():
    run(['ffmpeg', '-y', '-v', 'error', '-i', MASTER, '-vf', 'fps=1,scale=240:-1,tile=10x6:padding=4:margin=4:color=white', '-frames:v', '1',
         os.path.join(QA, 'contact.png')])


def pause_test(frames):
    s = 300
    tile = Image.new('RGB', (5 * s + 6 * 6, 2 * s + 3 * 6), 'white')
    for i, (n, img) in enumerate(sorted(frames.items())):
        im = Image.fromarray(img).resize((s, s), Image.LANCZOS)
        d = ImageDraw.Draw(im)
        d.rectangle((0, 0, 132, 18), fill=(255, 255, 255))
        d.text((6, 4), f'frame {n} ({n / FPS:.1f} s)', fill=(12, 10, 9))
        tile.paste(im, (6 + (i % 5) * (s + 6), 6 + (i // 5) * (s + 6)))
    tile.save(os.path.join(QA, 'pause-test.png'))


def main():
    os.makedirs(QA, exist_ok=True)
    m = {'files': [specs(f) for f in FILES]}
    poster = Image.open(os.path.join(OUT, 'poster.png'))
    m['poster'] = {'size': f'{poster.width}x{poster.height}', 'mode': poster.mode, 'mb': round(os.path.getsize(os.path.join(OUT, 'poster.png')) / 1e6, 2)}
    m['loudness'] = {f: ebur128(os.path.join(OUT, f)) for f in REF_WAV}
    m['sync'] = {f: av_offset(os.path.join(OUT, f), w) for f, w in REF_WAV.items()}
    m['mix_report'] = json.load(open(os.path.join(BUILD, 'audio', 'report.json')))
    m['hit_check'] = hit_check(MASTER)
    m['flashes'] = flashes(MASTER)
    m['copy'], captions = copy_check()
    m['captions'] = caption_timing(captions)

    # Contrast. Rendered: the captions and the truth tag, whose ground changes (median of the area behind them in the
    # master). The rest of the type sits on flat colours of the palette, so those pairs come from the palette.
    rng = np.random.default_rng(7)
    pause = sorted(int(n) for n in rng.choice(DUR, 10, replace=False))
    probes = {  # name: (frame, x0, y0, x1, y1, text colour, size note)
        'Caption on the opening field (cream)': (120, 140, 966, 940, 1026, COL['cream'], '40 px'),
        'Caption on the page (maroon)': (400, 140, 966, 940, 1026, COL['maroon'], '40 px'),
        'Caption on the chat field (cream)': (700, 140, 966, 940, 1026, COL['cream'], '40 px'),
        'Caption on the page, scene O (maroon)': (1000, 140, 966, 940, 1026, COL['maroon'], '40 px'),
        'Caption on the versions field (cream)': (1400, 140, 966, 940, 1026, COL['cream'], '40 px'),
        'Truth tag on the page (muted)': (400, 700, 66, 1012, 92, COL['muted'], '28 px mono'),
        'Truth tag on the chat field': (700, 700, 66, 1012, 92, COL['tagOnField'], '28 px mono'),
        'Truth tag on the versions field': (1400, 700, 66, 1012, 92, COL['tagOnField'], '28 px mono'),
    }
    want = sorted({v[0] for v in probes.values()} | set(pause) | {0, LAST} | {n + k for n, *_ in GRAIN_PATCHES.values() for k in (0, 1)})
    fr = frames_at(MASTER, want)
    m['grain'] = grain(fr)
    rows = []
    for name, (n, x0, y0, x1, y1, fg, size) in probes.items():
        bg = np.median(fr[n][y0:y1, x0:x1].reshape(-1, 3), axis=0)
        rows.append({'pair': name, 'frame': n, 'size': size, 'text': fg, 'background_rgb': [int(c) for c in bg],
                     'ratio': round(contrast(hexrgb(fg), bg), 2)})
    for name, fg, bg, size in (
            ('Type on the page', 'maroon', 'page', 'all sizes'), ('Type on a card', 'maroon', 'card', 'all sizes'),
            ('Labels and numbers on the page', 'muted', 'page', '22-30 px'), ('Labels and numbers on a card', 'muted', 'card', '22-30 px'),
            ('Labels on a tile', 'muted', 'tile', '24 px'), ('Code strings on the card', 'rose', 'card', '23 px mono'),
            ('The counter while it counts', 'ochreText', 'page', '76 px'), ('Cream type on maroon', 'cream', 'maroon', 'all sizes'),
            ('Cream type on the opening field', 'cream', 'deep', 'all sizes'), ('Cream type on the field\'s edge', 'cream', 'maroonDeep', 'all sizes')):
        rows.append({'pair': name, 'frame': None, 'size': size, 'text': f'{fg} {COL[fg]}', 'background_rgb': [int(c) for c in hexrgb(COL[bg])],
                     'ratio': round(contrast(hexrgb(COL[fg]), hexrgb(COL[bg])), 2)})
    m['contrast'] = rows
    m['decode_check_first_frame_rgb'] = [int(v) for v in np.median(fr[0][20:60, 20:60].reshape(-1, 3), axis=0)]
    Image.fromarray(fr[0]).save(os.path.join(QA, 'first.png'))
    Image.fromarray(fr[LAST]).save(os.path.join(QA, 'last.png'))
    pause_test({n: fr[n] for n in pause})
    contact_sheet()
    m['pause_frames'] = pause

    with open(os.path.join(QA, 'measurements.json'), 'w') as fh:
        json.dump(m, fh, indent=1)
    write_md(m)
    print(os.path.join(QA, 'measurements.md'))


def write_md(m):
    L = ['# Measurements', '', 'Generated by `scripts/qa.py` from the finished files. The judgement and the checks that need eyes or ears '
         'are in `report.md`.', '', '## Files', '',
         '| File | MB | Seconds | Frames | Video | Peak 1 s | Audio | CFR | Faststart |', '|---|---|---|---|---|---|---|---|---|']
    for f in m['files']:
        L.append(f"| `{f['file']}` | {f['size_mb']} | {f['duration_s']} | {f['frames']} | {f['video']}; {f['colour']}; {f['video_mbps']} Mbps "
                 f"| {f['peak_1s_mbps']} Mbps | {f['audio']} | {'yes' if f['cfr'] else 'NO'} (step {f['min_step_ms']}-{f['max_step_ms']} ms) "
                 f"| {'yes' if f['faststart'] else 'NO'} ({f['atoms']}) |")
    p = m['poster']
    L += ['', f"Poster: `poster.png`, {p['size']}, {p['mode']}, {p['mb']} MB.", '',
          f"Decode check: the top left of frame 0 decodes to RGB {m['decode_check_first_frame_rgb']} (the opening field there lies between maroon, 85, 1, 25, and its deep edge, 62, 0, 18).", '',
          'Grain in the master (standard deviation of the frame-to-frame change in a still, empty patch, over the square root of 2): '
          + '; '.join(f"{k} {v['std_levels']} levels (frames {v['frames'][0]}-{v['frames'][1]})" for k, v in m['grain'].items()) + '.', '',
          '## Sound', '', '| File | Integrated | True peak | Loudness range | Offset from the mix | Correlation |', '|---|---|---|---|---|---|']
    for f, v in m['loudness'].items():
        s = m['sync'][f]
        L.append(f"| `{f}` | {v['integrated_lufs']} LUFS | {v['true_peak_dbtp']} dBTP | {v['lra_lu']} LU | {s['lag_samples']} samples "
                 f"({s['lag_ms']} ms) | {s['correlation']} |")
    r = m['mix_report']
    L += ['', f"The mix before encoding: {r['integrated_lufs']} LUFS, {r['true_peak_dbtp']} dBTP; music alone {r['music_integrated_lufs']} LUFS; "
          f"master limiter at most {abs(r['limiter_max_reduction_db'])} dB, effects-bus limiter at most {abs(r['fx_limiter_max_reduction_db'])} dB.",
          '', 'Loudest 3 s of each scene (LUFS; a scene shorter than the window shows the 3 s nearest its middle):', '',
          '| Scene | Mix | Music | Interface sound |', '|---|---|---|---|']
    for s in r['scenes_loudest_3s_lufs']:
        L.append(f"| {s['scene']} | {s['mix']} | {s['music']} | {s['sfx']} |")
    L += ['', 'The two whole-frame hits in the master (where the low end starts, against the picture\'s cue frame), and the gap '
          'the music leaves before each (frames hit - 3 to hit - 0.5, so the hit\'s own attack is not counted):', '',
          '| Hit | Cue frame | Sound starts | Offset | Gap: mix peak | Gap: master RMS / peak |', '|---|---|---|---|---|---|']
    for name, v in m['hit_check'].items():
        L.append(f"| {name} | {v['cue_frame']} | frame {v['onset_frame']} | {v['offset_ms']:+} ms | {v['gap_mix_wav_peak_dbfs']} dBFS "
                 f"| {v['gap_master_rms_dbfs']} / {v['gap_master_peak_dbfs']} dBFS |")
    L += ['', 'Every cue, placed against the music under it (LU over it; negative is under):', '',
          '| Frame | Cue | Target | Gain | Limiters (fx / master, dB) |', '|---|---|---|---|---|']
    for c in r['cues']:
        L.append(f"| {c['frame']:g} | {c['cue']} | {c['target_lu']:+g} LU | {c['gain_db']:+.1f} dB | {c.get('fx_limiter_db', 0):g} / "
                 f"{c.get('master_limiter_db', 0):g} |")
    L += ['', '## Text on screen', '', 'Captions (from config.ts): on screen from the first word to the exit, and held with every word in place:', '',
          '| Caption | Words | On screen | Read-twice guideline (0.3 s a word + 0.5 s) | Held whole | Brief minimum 0.8 s |', '|---|---|---|---|---|---|']
    for c in m['captions']:
        L.append(f"| {c['text']} | {c['words']} | {c['on_s']:.2f} s | {c['guideline_s']:.1f} s "
                 f"{'met' if c['on_s'] >= c['guideline_s'] else 'short by %.2f s' % (c['guideline_s'] - c['on_s'])} | {c['settled_s']:.2f} s | "
                 f"{'met' if c['settled_s'] >= 0.8 else 'NOT met'} |")
    L += ['', 'Contrast (WCAG 2.x). Rendered rows: the text colour from the code against the median of the area behind it in the master. '
          'Palette rows: the flat colours the type is set on.', '',
          '| Pair | Frame | Size | Text | Background (RGB) | Ratio |', '|---|---|---|---|---|---|']
    for c in m['contrast']:
        L.append(f"| {c['pair']} | {c['frame'] if c['frame'] is not None else 'palette'} | {c['size']} | {c['text']} | {tuple(c['background_rgb'])} "
                 f"| {c['ratio']}:1 |")
    cp = m['copy']
    L += ['', f"Copy: {cp['strings_checked']} strings exported by `config.ts` checked; banned words found: {cp['banned_word_hits'] or 'none'}; "
          f"exclamation marks: {cp['exclamation_marks'] or 'none'}; banned words anywhere in the film's source: {cp['source_hits'] or 'none'}.",
          '', '## Comfort', '']
    fl = m['flashes']
    big = '; '.join(f"{b['swing']} from frame {b['from_frame']} to {b['to_frame']}" for b in fl['largest_transitions']) or 'none'
    at = lambda a: (f"frames {a['frames'][0]}-{a['frames'][1]}, in the {fl['window_px']} px square at x {a['x']}, y {a['y']}"
                    if a else 'nowhere')
    L += [f"Flashes (WCAG 2.3.1, {fl['windows']} sample squares of {fl['window_px']} px over {fl['frames']} frames): at most "
          f"{fl['max_flashes_in_1s']} in any one second, the limit being 3. That counts each change of luminance once, two changes to a "
          f"flash: at most {fl['max_changes_in_1s']} changes in a second ({at(fl['worst_at'])}). A stricter count that uses each change "
          f"in two overlapping pairs gives at most {fl['max_overlapping_pairs_in_1s']} ({at(fl['overlapping_worst_at'])}); "
          'the frames behind both counts are looked at in `report.md`.',
          '', f"Largest luminance swings that count as changes: {big}. Saturated red (R share ≥ 0.8) covers at most "
          f"{fl['max_saturated_red_fraction']:.3%} of any frame.", '',
          f"Pause test frames: {', '.join(str(n) for n in m['pause_frames'])} (`pause-test.png`). Contact sheet at one frame a second: "
          '`contact.png`. First and last frames: `first.png`, `last.png`.', '']
    with open(os.path.join(QA, 'measurements.md'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(L))


if __name__ == '__main__':
    main()
