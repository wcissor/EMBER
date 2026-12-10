#!/usr/bin/env python3
"""Measure the deliverables in out/ and write qa/measurements.md, qa/measurements.json and the QA images.

Run from the project folder after scripts/assemble.sh, and after `node scripts/qa-timing.mjs` in remotion/:
    python3 scripts/qa.py

Everything here is measured from the finished files (or from the film's own timing code). What needs a person's
eyes or ears is listed in qa/report.md.
"""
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
MASTER = os.path.join(OUT, 'diablo-intro-1080p.mp4')
FILES = ['diablo-intro-1080p.mp4', 'diablo-intro-nomusic.mp4', 'diablo-intro-deck.mp4', 'diablo-intro-preview.mp4',
         'diablo-system-loop.mp4']
REF_WAV = {'diablo-intro-1080p.mp4': 'mix.wav', 'diablo-intro-nomusic.mp4': 'nomusic.wav', 'diablo-intro-deck.mp4': 'mix.wav',
           'diablo-intro-preview.mp4': 'mix.wav'}
FPS, W, H = 30, 1920, 1080
SR = 48000
CUES = json.load(open(os.path.join(BUILD, 'cues.json')))
DUR = CUES['duration']  # frames
LAST = DUR - 1
HITS = {'send (hit 1)': CUES['tl']['send'], 'Go live (hit 2)': CUES['tl']['tap'], 'mark lands (hit 3)': CUES['tl']['hit']}


def run(cmd, text=True):
    return subprocess.run(cmd, capture_output=True, text=text, check=True)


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
    """The three whole-frame hits in the finished file: where each one's low end starts (the first point, within 6
    frames of its cue, where the 2 ms envelope of everything under 120 Hz reaches half of its peak there; causal
    filters, so it can read a few ms late but never early), and how quiet the gap is that the music leaves before
    the last one (frames hit - 3 to hit, measured over its first 2.5 frames so the codec's smear of the attack is
    not counted)."""
    a = decoded_audio(path).mean(axis=1)
    low = signal.sosfilt(signal.butter(4, 120, 'lowpass', fs=SR, output='sos'), a)
    w = int(0.002 * SR)
    env = np.sqrt(np.convolve(low ** 2, np.ones(w) / w)[:len(low)])  # causal too: the onset can read a few ms late, never early
    out = {}
    for name, h in HITS.items():
        lo, hi = round((h - 6) * SR / FPS), round((h + 6) * SR / FPS)
        e = env[lo:hi]
        k = int(np.argmax(e >= 0.5 * e.max()))
        out[name] = {'cue_frame': h, 'onset_frame': round((lo + k) * FPS / SR, 2), 'offset_ms': round(((lo + k) / SR - h / FPS) * 1000, 1)}
    h = HITS['mark lands (hit 3)']
    g0, g1 = round((h - 3) * SR / FPS), round((h - 0.5) * SR / FPS)
    _, ref = wavfile.read(os.path.join(BUILD, 'audio', 'mix.wav'))
    db = lambda x: round(float(20 * np.log10(max(x, 1e-9))), 1)
    gap = {'frames': [h - 3, h], 'master_rms_dbfs': db(np.sqrt(np.mean(a[g0:g1] ** 2))), 'master_peak_dbfs': db(np.abs(a[g0:g1]).max()),
           'mix_wav_peak_dbfs': db(np.abs(ref[g0:g1]).max())}  # the same window as the master's
    return {'hits': out, 'gap_before_hit_3': gap}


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


GRAIN_PATCHES = {'cream page': (400, 1560, 660, 1850, 780), 'end card': (1180, 100, 800, 400, 1000)}  # frame, x0, y0, x1, y1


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


def flashes(path, w=240, h=135, win=30, stride=15):
    """WCAG 2.3.1 general and red flashes, approximately: the relative luminance of every 30x30 window of a 1/8-size
    decode (each window is 240x240 px at full size: about 25 % of a 10-degree field at 1080p), turned into
    transitions (a swing of at least 0.1 whose darker end is under 0.8); a flash is a pair of opposing transitions."""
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
    worst, biggest = 0, []
    for k in range(L.shape[1]):
        piv = zigzag(L[:, k], 0.01)
        segs = [(piv[j], piv[j + 1]) for j in range(len(piv) - 1)]
        counted = [abs(L[b, k] - L[a, k]) >= 0.1 and min(L[a, k], L[b, k]) < 0.8 for a, b in segs]
        for (a, b), c in zip(segs, counted):
            if c:
                biggest.append((round(abs(float(L[b, k] - L[a, k])), 3), int(a), int(b)))
        pairs = [segs[j + 1][1] for j in range(len(segs) - 1) if counted[j] and counted[j + 1] and segs[j + 1][1] - segs[j][0] <= FPS]
        for e in pairs:
            worst = max(worst, sum(1 for e2 in pairs if e - FPS < e2 <= e))
    biggest = sorted(set(biggest), reverse=True)
    return {'frames': L.shape[0], 'windows': L.shape[1], 'max_flashes_in_1s': worst,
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


def loop_seam(path, w=480, h=270):
    raw = run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'],
              text=False).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(float)
    d = np.abs(np.diff(f, axis=0)).mean(axis=(1, 2))
    seam = float(np.abs(f[0] - f[-1]).mean())
    return {'frames': len(f), 'seam_last_to_first': round(seam, 3), 'inner_median': round(float(np.median(d)), 3),
            'inner_max': round(float(d.max()), 3)}


# ---- Copy


BANNED = ['llm', 'evals', 'orchestration', 'pipeline', 'revolutionary', 'seamless', 'unlock', 'the future of', 'game-changing',
          'groundbreaking', 'cutting-edge', 'next-level', 'supercharge', 'empower', 'unleash', 'elevate', 'delve', 'imagine']
# Every string the film draws comes from config.ts. It is evaluated with esbuild and every exported value is walked, so
# an apostrophe in a comment cannot pair with a quote and hide a string from the check.
STRINGS_JS = r"""
import path from 'node:path';
import {build} from 'esbuild';
const res = await build({stdin: {contents: "export * from './config';", resolveDir: path.join(process.cwd(), 'src/diablo'),
  loader: 'ts'}, bundle: true, write: false, format: 'esm', platform: 'node'});
const m = await import(`data:text/javascript;base64,${Buffer.from(res.outputFiles[0].text).toString('base64')}`);
const out = [];
const walk = (v) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach(walk);
  else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
Object.values(m).forEach(walk);
console.log(JSON.stringify(out));
"""


def copy_check():
    strings = json.loads(subprocess.run(['node', '--input-type=module', '-e', STRINGS_JS], cwd=os.path.join(ROOT, 'remotion'),
                                        check=True, capture_output=True, text=True).stdout)
    hits = sorted({s for s in strings for b in BANNED if b in s.lower()})
    bangs = sorted({s for s in strings if '!' in s})
    return {'strings_checked': len(strings), 'banned_word_hits': hits, 'exclamation_marks': bangs}


# ---- Images for the eyes


def contact_sheet():
    run(['ffmpeg', '-y', '-v', 'error', '-i', MASTER, '-vf', 'fps=1,scale=320:-1,tile=6x8:padding=4:margin=4:color=white', '-frames:v', '1',
         os.path.join(QA, 'contact.png')])


def pause_test(frames):
    tile = Image.new('RGB', (5 * 384 + 6 * 6, 2 * 216 + 3 * 6), 'white')
    for i, (n, img) in enumerate(sorted(frames.items())):
        im = Image.fromarray(img).resize((384, 216), Image.LANCZOS)
        ImageDraw.Draw(im).text((8, 6), f'frame {n} ({n / FPS:.1f} s)', fill=(12, 10, 9))
        tile.paste(im, (6 + (i % 5) * 390, 6 + (i // 5) * 222))
    tile.save(os.path.join(QA, 'pause-test.png'))


def main():
    os.makedirs(QA, exist_ok=True)
    m = {'files': [specs(f) for f in FILES]}
    poster = Image.open(os.path.join(OUT, 'poster.png'))
    m['poster'] = {'size': f'{poster.width}x{poster.height}', 'mode': poster.mode, 'mb': round(os.path.getsize(os.path.join(OUT, 'poster.png')) / 1e6, 2)}
    m['loudness'] = {f: ebur128(os.path.join(OUT, f)) for f in REF_WAV}
    m['sync'] = {f: av_offset(os.path.join(OUT, f), w) for f, w in REF_WAV.items()}
    m['mix_report'] = json.load(open(os.path.join(BUILD, 'audio', 'report.json')))
    m['timing'] = json.load(open(os.path.join(BUILD, 'qa-timing.json')))
    m['hit_check'] = hit_check(MASTER)
    m['flashes'] = flashes(MASTER)
    m['loop'] = loop_seam(os.path.join(OUT, 'diablo-system-loop.mp4'))
    m['copy'] = copy_check()

    # Contrast: the text colour from the code against the background as rendered (median of the area behind it).
    tok = json.load(open(os.path.join(ROOT, 'reference', 'tokens.json')))['colour']
    rng = np.random.default_rng(7)
    pause = sorted(int(n) for n in rng.choice(DUR, 10, replace=False))
    probes = {  # name: (frame, x0, y0, x1, y1, text colour, text opacity, size note)
        'Hook on the page': (20, 640, 300, 1380, 380, tok['maroon'], 1.0, '128 px'),
        'Typed sentence on glass': (130, 540, 460, 1680, 580, tok['maroon'], 1.0, '36 px at 1.12x'),
        'Plan detail on the card': (200, 800, 290, 1390, 505, tok['rose'], 1.0, '24 px'),
        'Plan index on the card': (200, 520, 290, 560, 505, tok['muted'], 1.0, '22 px mono'),
        'Caption on the page': (280, 620, 925, 1620, 975, tok['maroon'], 1.0, '52 px'),
        'Section label on the page': (280, 1700, 69, 1798, 95, tok['muted'], 1.0, '26 px mono'),
        'Agent name on glass': (375, 520, 260, 780, 318, tok['maroon'], 1.0, '30 px'),
        'Row label on the page': (375, 500, 216, 640, 240, tok['maroon'], 1.0, '20 px mono'),
        'File chip (cream on maroon)': (375, 675, 490, 827, 522, tok['cream'], 1.0, '22 px mono'),
        'Slab name on glass': (375, 555, 660, 640, 692, tok['maroon'], 1.0, '24 px'),
        'Tile label on paper': (375, 168, 86, 278, 120, tok['maroon'], 1.0, '26 px mono'),
        'Code on the card': (415, 650, 260, 1260, 500, tok['maroon'], 1.0, '25 px mono'),
        'Tests panel question': (690, 1150, 185, 1420, 392, tok['maroon'], 1.0, '24 px'),
        'Test answer': (690, 1480, 185, 1544, 392, tok['muted'], 1.0, '16 px mono'),
        'Count on the card': (690, 1106, 430, 1300, 500, tok['maroon'], 1.0, '72 px'),
        'Truth tag on the page': (690, 1502, 797, 1798, 823, tok['muted'], 1.0, '26 px mono'),
        'Go live (cream on maroon glass)': (740, 1190, 290, 1460, 360, tok['cream'], 1.0, '30 px mono'),
        'Chat, patient (maroon on the card)': (840, 1126, 250, 1420, 290, tok['maroon'], 1.0, '28 px'),
        'Chat, agent (cream on maroon)': (840, 1260, 384, 1526, 424, tok['cream'], 1.0, '28 px'),
        'Version chip on glass': (950, 1110, 300, 1540, 348, tok['maroon'], 1.0, '28 px'),
        'Introducing on the end card': (1200, 840, 462, 1080, 496, tok['cream'], 0.78, '24 px mono'),
        'Name on the end card': (1200, 742, 530, 1178, 648, tok['cream'], 1.0, '150 px'),
        'Tagline on the end card': (1200, 660, 668, 1260, 702, tok['cream'], 0.86, '26 px mono'),
        'Caption on the end card': (1200, 900, 925, 1340, 975, tok['cream'], 1.0, '52 px'),
    }
    grain_frames = {n + k for n, *_ in GRAIN_PATCHES.values() for k in (0, 1)}
    want = sorted({v[0] for v in probes.values()} | set(pause) | {0, LAST} | grain_frames)
    fr = frames_at(MASTER, want)
    m['grain'] = grain(fr)
    m['decode_check_field_rgb'] = [int(v) for v in np.median(fr[0][20:60, 20:60].reshape(-1, 3), axis=0)]
    rows = []
    for name, (n, x0, y0, x1, y1, fg, alpha, size) in probes.items():
        bg = np.median(fr[n][y0:y1, x0:x1].reshape(-1, 3), axis=0)
        text = alpha * hexrgb(fg) + (1 - alpha) * bg
        rows.append({'pair': name, 'frame': n, 'size': size, 'text': fg + (f' at {alpha:.0%}' if alpha < 1 else ''),
                     'background_rgb': [int(c) for c in bg], 'ratio': round(contrast(text, bg), 2)})
    for name, key in (('Line numbers and punctuation (muted on the card)', 'muted'), ('Strings in code (rose on the card)', 'rose')):
        rows.append({'pair': name, 'frame': None, 'size': '20-25 px mono', 'text': tok[key], 'background_rgb': [int(c) for c in hexrgb(tok['field'])],
                     'ratio': round(contrast(hexrgb(tok[key]), hexrgb(tok['field'])), 2)})
    m['contrast'] = rows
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
          f"Decode check: the field at the top left of frame 0 decodes to RGB {m['decode_check_field_rgb']} (the field is 252, 248, 238).", '',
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
          '', 'Loudest 3 s of each shot (LUFS; shot 1 is shorter than the window, so it shows the 3 s nearest its middle):', '',
          '| Shot | Mix | Music | Interface sound |', '|---|---|---|---|']
    for s in r['shots_loudest_3s_lufs']:
        L.append(f"| {s['shot']} | {s['mix']} | {s['music']} | {s['sfx']} |")
    hc = m['hit_check']
    L += ['', 'The three whole-frame hits in the master (where the low end starts, against the picture\'s cue frame):', '',
          '| Hit | Cue frame | Sound starts | Offset |', '|---|---|---|---|']
    for name, v in hc['hits'].items():
        L.append(f"| {name} | {v['cue_frame']} | frame {v['onset_frame']} | {v['offset_ms']:+} ms |")
    gp = hc['gap_before_hit_3']
    L += ['', f"The gap before hit 3 (frames {gp['frames'][0]} to {gp['frames'][1] - 0.5:g}, stopping half a frame short so the hit's own "
          f"attack is not counted): {gp['mix_wav_peak_dbfs']} dBFS peak in the mix; in the master's AAC {gp['master_rms_dbfs']} dBFS RMS, "
          f"{gp['master_peak_dbfs']} dBFS peak.",
          '', 'Every cue, placed against the music under it (LU over it; negative is under):', '',
          '| Frame | Cue | Target | Gain | Limiters (fx / master, dB) |', '|---|---|---|---|---|']
    for c in r['cues']:
        L.append(f"| {c['frame']:g} | {c['cue']} | {c['target_lu']:+g} LU | {c['gain_db']:+.1f} dB | {c.get('fx_limiter_db', 0):g} / "
                 f"{c.get('master_limiter_db', 0):g} |")
    t = m['timing']
    L += ['', '## Text on screen', '', 'Statements (from the curves the film draws them with):', '',
          '| Statement | Words | Legible (every word at least half risen) | Settled (every word in place) | Read-twice guideline (0.3 s a word + 0.5 s) | Brief minimum 0.8 s |',
          '|---|---|---|---|---|---|']
    for s in t['lines']:
        L.append(f"| {s['text']} | {s['words']} | {s['legibleS']:.2f} s | {s['settledS']:.2f} s | {s['guidelineS']:.1f} s "
                 f"{'met' if s['legibleS'] >= s['guidelineS'] else 'short by %.2f s' % (s['guidelineS'] - s['legibleS'])} | "
                 f"{'met' if s['settledS'] >= 0.8 else 'NOT met'} |")
    e = t['endCard']
    L += ['', f"End card, settled until the last frame: \"Introducing\" {e['introS']:.2f} s, the name {e['wordS']:.2f} s, the tagline "
          f"{e['taglineS']:.2f} s, the caption {e['captionS']:.2f} s (the brief asks for at least 2 s); the mark is on screen for {e['markS']:.2f} s, "
          f"from frame {e['markIn']}.", '',
          'Contrast (WCAG 2.x), text colour from the code against the background as rendered:', '',
          '| Pair | Frame | Size | Text | Background (RGB) | Ratio |', '|---|---|---|---|---|---|']
    for c in m['contrast']:
        L.append(f"| {c['pair']} | {c['frame'] if c['frame'] is not None else '-'} | {c['size']} | {c['text']} | {tuple(c['background_rgb'])} "
                 f"| {c['ratio']}:1 |")
    cp = m['copy']
    L += ['', f"Copy: {cp['strings_checked']} strings exported by `config.ts` checked; banned words found: {cp['banned_word_hits'] or 'none'}; "
          f"exclamation marks: {cp['exclamation_marks'] or 'none'}.", '', '## Comfort and the loop', '']
    fl = m['flashes']
    big = '; '.join(f"{b['swing']} from frame {b['from_frame']} to {b['to_frame']}" for b in fl['largest_transitions']) or 'none'
    L += [f"Flashes (WCAG 2.3.1, {fl['windows']} windows over {fl['frames']} frames): at most {fl['max_flashes_in_1s']} in any one second "
          f"(the limit is 3). Largest luminance swings that count as transitions: {big}. Saturated red (R share ≥ 0.8) covers at most "
          f"{fl['max_saturated_red_fraction']:.3%} of any frame.", '']
    lp = m['loop']
    L += [f"Loop ({lp['frames']} frames): last frame to first differs by {lp['seam_last_to_first']} grey levels on average; frame to frame "
          f"inside the loop the median is {lp['inner_median']} and the largest {lp['inner_max']}.", '',
          f"Pause test frames: {', '.join(str(n) for n in m['pause_frames'])} (`pause-test.png`). Contact sheet at one frame a second: "
          '`contact.png`. First and last frames: `first.png`, `last.png`.', '']
    with open(os.path.join(QA, 'measurements.md'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(L))


if __name__ == '__main__':
    main()
