"""Measured checks on the finished files, written to out/qa/report.md (plus contact sheets and first/last frames).

Usage: python3 scripts/qa.py [A B C]      (from the project folder, after scripts/assemble.sh)
For each version: specs (codec, size, frame rate, frame count, colour, audio, faststart), loudness and true peak
(ffmpeg's EBU R128 meter), the length of picture vs. sound, a flash count (WCAG 2.3.1: no more than 3 general
flashes in any second), the end card's QR code decoded from the last frame (OpenCV), a 1-frame-per-second contact sheet
and the first and last frames. What still needs a person's eyes or ears is listed at the end of the report.
"""
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
QA = os.path.join(OUT, 'qa')
W, H, FPS = 1080, 1920, 30
SITE = 'https://voluntrack.site'


def sh(args, **kw):
    return subprocess.run(args, capture_output=True, check=True, **kw)


def atoms(path):
    """Top-level MP4 boxes in order (faststart = moov before mdat)."""
    names, pos, size_all = [], 0, os.path.getsize(path)
    with open(path, 'rb') as fh:
        while pos < size_all:
            fh.seek(pos)
            hdr = fh.read(16)
            if len(hdr) < 8:
                break
            size = int.from_bytes(hdr[:4], 'big')
            if size == 1:
                size = int.from_bytes(hdr[8:16], 'big')
            elif size == 0:
                size = size_all - pos
            names.append(hdr[4:8].decode('latin-1'))
            pos += size
    return names


def probe(path):
    j = json.loads(sh(['ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-show_format', '-of', 'json', path],
                      text=True).stdout)
    v = next(s for s in j['streams'] if s['codec_type'] == 'video')
    a = next(s for s in j['streams'] if s['codec_type'] == 'audio')
    r = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null',
            '-'], text=True).stderr
    s = r[r.rfind('Summary:'):]
    box = atoms(path)
    return {
        'frames': int(v['nb_read_frames']),
        'video': f"{v['codec_name']} {v.get('profile')}, {v['width']}×{v['height']}, {v['r_frame_rate']} fps, "
                 f"{v['pix_fmt']}, {v.get('color_range')} range, "
                 f"{v.get('color_space')}/{v.get('color_primaries')}/{v.get('color_transfer')}",
        'audio': f"{a['codec_name']} {a.get('profile', '')}, {a['sample_rate']} Hz, {a['channels']} ch, "
                 f"{int(a.get('bit_rate', 0)) // 1000} kb/s",
        'vdur': float(v['duration']), 'adur': float(a['duration']),
        'size_mb': os.path.getsize(path) / 1e6,
        'lufs': float(s.split('I:')[1].split('LUFS')[0]),
        'tp': float(s.split('Peak:')[1].split('dBFS')[0]),
        'faststart': 'moov' in box and 'mdat' in box and box.index('moov') < box.index('mdat'),
        'ok_video': (v['codec_name'], v.get('profile'), v['width'], v['height'], v['r_frame_rate'], v['pix_fmt'],
                     v.get('color_range'), v.get('color_space'), v.get('color_primaries'), v.get('color_transfer'))
                    == ('h264', 'High', W, H, '30/1', 'yuv420p', 'tv', 'bt709', 'bt709', 'bt709'),
        'ok_audio': (a['codec_name'], a['sample_rate']) == ('aac', '48000'),
    }


def frames_gray(path, w=108, h=192):
    """Every frame, downscaled, as 0–1 relative luminance (BT.709 on linearised RGB)."""
    raw = sh(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo',
              '-pix_fmt', 'rgb24', '-']).stdout
    x = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3).astype(np.float32) / 255.0
    lin = np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)


def flashes(y):
    """WCAG 2.3.1 general flashes, simplified: a pair of opposing changes of at least 10 % of the maximum relative
    luminance where the darker state is under 0.8, over at least a quarter of the frame. Returns the worst count in
    any 1-second window."""
    n = len(y)
    big = np.zeros(n, dtype=int)  # +1 brighter, -1 darker, 0 neither (per frame transition)
    for i in range(1, n):
        d = y[i] - y[i - 1]
        dark = np.minimum(y[i], y[i - 1]) < 0.8
        up, dn = (d >= 0.1) & dark, (d <= -0.1) & dark
        if up.mean() >= 0.25:
            big[i] = 1
        elif dn.mean() >= 0.25:
            big[i] = -1
    ev = [(i, s) for i, s in enumerate(big) if s]
    pairs = []
    last = None
    for i, s in ev:
        if last is not None and s == -last[1]:
            pairs.append(i)
            last = None
        else:
            last = (i, s)
    worst = 0
    for i in pairs:
        worst = max(worst, sum(1 for j in pairs if i <= j < i + FPS))
    return worst, len(ev)


def qr_last_frame(path):
    """Decode the QR code on the last frame, at full size and at a quarter size (a small code in a phone photo)."""
    try:
        import cv2
    except ImportError:
        return None
    raw = sh(['ffmpeg', '-v', 'error', '-sseof', '-0.05', '-i', path, '-update', '1', '-frames:v', '1', '-f', 'rawvideo',
              '-pix_fmt', 'bgr24', '-']).stdout
    img = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
    det = cv2.QRCodeDetector()
    full = det.detectAndDecode(img)[0]
    quarter = det.detectAndDecode(cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA))[0]
    return full, quarter


def sheet(path, out, cols=8):
    tmp = out + '.part.jpg'
    sh(['ffmpeg', '-v', 'error', '-y', '-i', path, '-vf', f'fps=1,scale=216:-1,tile={cols}x5:padding=6:color=0x0B1530',
        '-frames:v', '1', '-q:v', '3', tmp])
    os.replace(tmp, out)


def main():
    hooks = sys.argv[1:] or ['A', 'B', 'C']
    os.makedirs(QA, exist_ok=True)
    rows, notes, qrs = [], [], []
    for h in hooks:
        for kind in ('', '-nomusic'):
            name = f'saturday-secret-en-{h}{kind}.mp4'
            p = probe(os.path.join(OUT, name))
            rows.append((name, p))
        main_file = os.path.join(OUT, f'saturday-secret-en-{h}.mp4')
        y = frames_gray(main_file)
        worst, changes = flashes(y)
        notes.append((h, worst, changes, len(y)))
        qrs.append((h, qr_last_frame(main_file)))
        sheet(main_file, os.path.join(QA, f'contact-{h}.jpg'))
        for tag, args in (('first', ['-i', main_file, '-frames:v', '1']),
                          ('last', ['-sseof', '-0.05', '-i', main_file, '-update', '1', '-frames:v', '1'])):
            outp = os.path.join(QA, f'{tag}-{h}.jpg')
            sh(['ffmpeg', '-v', 'error', '-y'] + args + ['-vf', 'scale=540:-1', '-q:v', '3', outp])
    lines = ['# QA report', '', 'Measured by `scripts/qa.py`. Targets: H.264 High, 1080×1920, 30 fps, yuv420p, BT.709 '
             'limited range; AAC 48 kHz; faststart; −14 LUFS (±0.5) and true peak at or under −1 dBTP for the files '
             'with the score.', '', '| file | frames | video | audio | length (picture / sound) | LUFS | true peak | '
             'faststart | size | specs |', '|---|---|---|---|---|---|---|---|---|---|']
    for name, p in rows:
        ok = p['ok_video'] and p['ok_audio'] and p['faststart'] and abs(p['vdur'] - p['adur']) < 0.05
        lines.append(f"| `{name}` | {p['frames']} | {p['video']} | {p['audio']} | {p['vdur']:.3f} s / {p['adur']:.3f} s | "
                     f"{p['lufs']:.1f} | {p['tp']:.1f} dBTP | {'yes' if p['faststart'] else 'NO'} | {p['size_mb']:.1f} MB | "
                     f"{'pass' if ok else 'CHECK'} |")
    lines += ['', '## Flashes (WCAG 2.3.1)', '', '| version | frames | big luminance changes | worst flashes in any second | '
              'result |', '|---|---|---|---|---|']
    for h, worst, changes, n in notes:
        lines.append(f"| {h} | {n} | {changes} | {worst} | {'pass' if worst <= 3 else 'FAIL'} |")
    lines += ['', '## End card QR code', '', f'Decoded from the last frame of each file with the score; it must open '
              f'{SITE}.', '', '| version | full size | quarter size | result |', '|---|---|---|---|']
    for h, r in qrs:
        if r is None:
            lines.append(f'| {h} | not checked (no OpenCV) | | CHECK |')
        else:
            lines.append(f"| {h} | {r[0] or 'not read'} | {r[1] or 'not read'} | {'pass' if r[0] == SITE else 'FAIL'} |")
    lines += ['', 'Contact sheets (one frame per second): `contact-<A/B/C>.jpg`. First and last frames: '
              '`first-<A/B/C>.jpg`, `last-<A/B/C>.jpg`. Spoken words against the script: `speech-<A/B/C>.md` '
              '(`scripts/qa_speech.py`). The independent review\'s findings and what changed for each: `review.md`.', '',
              '## Not measured here', '',
              '- How it sounds: the voices\' acting, the mix balance, and that nothing clips or hisses on a phone speaker '
              'and on headphones.',
              '- How it looks in motion: continuity between shots, who holds what and where people look, and that every '
              'beat reads with the sound off.',
              '- Whether the QR code scans from a real phone pointed at another screen.', '']
    rep = os.path.join(QA, 'report.md')
    with open(rep + '.part', 'w') as fh:
        fh.write('\n'.join(lines))
    os.replace(rep + '.part', rep)
    print('\n'.join(lines))


if __name__ == '__main__':
    main()
