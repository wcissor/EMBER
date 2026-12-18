#!/usr/bin/env python3
"""Measured checks on the finished files, written to qa/report.md (plus a contact sheet and the first/last frames).

Usage: python3 -I scripts/qa.py      (from anywhere, after scripts/assemble.sh)
Specs (codec, size, frame rate, frame count, colour, audio, faststart), loudness and true peak (ffmpeg's EBU R128
meter on the encoded AAC), picture vs. sound length, a flash count (WCAG 2.3.1: no more than 3 general flashes in any
second), the night background's colour after encoding (it must still be the site's #080D1C), the end card's QR code
decoded from the last frame (OpenCV, at full and quarter size), a 1-frame-per-second contact sheet and the first and
last frames. The speech check is scripts/qa_speech.py. What still needs a person's eyes or ears is listed at the end.
"""
import json
import os
import subprocess

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'out')
QA = os.path.join(ROOT, 'qa')
NAME = 'voluntrack-add-a-zero-en'
W, H, FPS = 1080, 1920, 30
SITE = 'https://voluntrack.site'
NIGHT = (0x08, 0x0D, 0x1C)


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
    r = sh(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true',
            '-f', 'null', '-'], text=True).stderr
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
        'lra': float(s.split('LRA:')[1].split('LU')[0]),
        'tp': float(s.split('Peak:')[1].split('dBFS')[0]),
        'faststart': 'moov' in box and 'mdat' in box and box.index('moov') < box.index('mdat'),
        'ok_video': (v['codec_name'], v.get('profile'), v['width'], v['height'], v['r_frame_rate'], v['avg_frame_rate'],
                     v['pix_fmt'], v.get('color_range'), v.get('color_space'), v.get('color_primaries'), v.get('color_transfer'))
                    == ('h264', 'High', W, H, '30/1', '30/1', 'yuv420p', 'tv', 'bt709', 'bt709', 'bt709'),
        'ok_audio': (a['codec_name'], a['sample_rate'], a['channels']) == ('aac', '48000', 2),
    }


def frames_rgb(path, w=108, h=192):
    raw = sh(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo',
              '-pix_fmt', 'rgb24', '-']).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)


def luminance(rgb):
    """0–1 relative luminance (BT.709 on linearised sRGB)."""
    x = rgb.astype(np.float32) / 255.0
    lin = np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722], np.float32)


def flashes(y):
    """WCAG 2.3.1 general flashes, simplified: a pair of opposing changes of at least 10 % of the maximum relative
    luminance where the darker state is under 0.8, over at least a quarter of the frame. Returns the worst count of
    pairs in any 1-second window and the number of big changes."""
    n = len(y)
    big = np.zeros(n, dtype=int)
    for i in range(1, n):
        d = y[i] - y[i - 1]
        dark = np.minimum(y[i], y[i - 1]) < 0.8
        up, dn = (d >= 0.1) & dark, (d <= -0.1) & dark
        if up.mean() >= 0.25:
            big[i] = 1
        elif dn.mean() >= 0.25:
            big[i] = -1
    ev = [(i, s) for i, s in enumerate(big) if s]
    pairs, last = [], None
    for i, s in ev:
        if last is not None and s == -last[1]:
            pairs.append(i)
            last = None
        else:
            last = (i, s)
    worst = max([sum(1 for j in pairs if i <= j < i + FPS) for i in pairs] or [0])
    return worst, [i for i, _ in ev]


def frame_at(path, seconds=None, last=False, fmt='bgr24'):
    pre = ['-sseof', '-0.05'] if last else ['-ss', f'{seconds:.3f}']
    raw = sh(['ffmpeg', '-nostdin', '-v', 'error'] + pre + ['-i', path, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt',
                                                            fmt, '-']).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3)


def qr_last_frame(path):
    """Decode the QR code on the last frame, at full size and at a quarter size (a small code in a phone photo)."""
    import cv2
    img = frame_at(path, last=True)
    det = cv2.QRCodeDetector()
    full = det.detectAndDecode(img)[0]
    quarter = det.detectAndDecode(cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA))[0]
    return full, quarter


def background(path):
    """The night background's colour, read from an empty corner of a dark frame (the hook at 0.5 s)."""
    img = frame_at(path, 0.5, fmt='rgb24')
    patch = img[1700:1880, 40:240].reshape(-1, 3)
    return tuple(int(round(c)) for c in np.median(patch, axis=0))


def sheet(path, out, cols=8):
    tmp = out + '.part.jpg'
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', path, '-vf',
        f'fps=1,scale=216:-1,tile={cols}x4:padding=6:color=0x0B1530', '-frames:v', '1', '-q:v', '3', tmp])
    os.replace(tmp, out)


def main():
    os.makedirs(QA, exist_ok=True)
    main_file = os.path.join(OUT, f'{NAME}.mp4')
    rows = [(f'{NAME}{k}.mp4', probe(os.path.join(OUT, f'{NAME}{k}.mp4'))) for k in ('', '-nomusic')]
    y = luminance(frames_rgb(main_file))
    worst, changes = flashes(y)
    qr = qr_last_frame(main_file)
    bg = background(main_file)
    bg_err = max(abs(a - b) for a, b in zip(bg, NIGHT))
    sheet(main_file, os.path.join(QA, 'contact.jpg'))
    for tag, args in (('first', ['-i', main_file, '-frames:v', '1']),
                      ('last', ['-sseof', '-0.05', '-i', main_file, '-update', '1', '-frames:v', '1'])):
        sh(['ffmpeg', '-nostdin', '-v', 'error', '-y'] + args + ['-vf', 'scale=540:-1', '-q:v', '3', os.path.join(QA, f'{tag}.jpg')])

    lines = ['# QA report', '',
             'Measured by `scripts/qa.py` on the encoded files. Targets: H.264 High, 1080×1920, constant 30 fps, '
             'yuv420p, BT.709 limited range; AAC 48 kHz stereo; faststart; −14 LUFS (±0.5) and true peak at or under '
             '−1 dBTP.', '',
             '| file | frames | video | audio | length (picture / sound) | LUFS | LRA | true peak | faststart | size | specs |',
             '|---|---|---|---|---|---|---|---|---|---|---|']
    for name, p in rows:
        ok = p['ok_video'] and p['ok_audio'] and p['faststart'] and abs(p['vdur'] - p['adur']) < 0.05
        lines.append(f"| `{name}` | {p['frames']} | {p['video']} | {p['audio']} | {p['vdur']:.3f} s / {p['adur']:.3f} s | "
                     f"{p['lufs']:.1f} | {p['lra']:.1f} LU | {p['tp']:.1f} dBTP | {'yes' if p['faststart'] else 'NO'} | "
                     f"{p['size_mb']:.1f} MB | {'pass' if ok else 'CHECK'} |")
    m = rows[0][1]
    nm = rows[1][1] if len(rows) > 1 else None
    nm_line = ''
    if nm:
        nm_ok = abs(nm['lufs'] + 14) <= 0.5 and nm['tp'] <= -1.0
        nm_line = (f" The no-music file keeps the master's gains and measures {nm['lufs']:.1f} LUFS, {nm['tp']:.1f} dBTP "
                   f"({'pass' if nm_ok else 'CHECK'}): without the score, the loudness gate leaves out the quiet gaps "
                   f"between lines, so it reads about the same as the master.")
    lines += ['', f"Loudness of the master: {'pass' if abs(m['lufs'] + 14) <= 0.5 and m['tp'] <= -1.0 else 'FAIL'} "
              f"({m['lufs']:.1f} LUFS, {m['tp']:.1f} dBTP).{nm_line}", '',
              '## Flashes (WCAG 2.3.1)', '',
              f"{len(y)} frames; big luminance changes (a quarter of the frame or more) at frames "
              f"{', '.join(str(i) for i in changes) or 'none'}; worst flashes in any second: {worst} "
              f"({'pass' if worst <= 3 else 'FAIL'}).", '',
              '## Colour after encoding', '',
              f"Night background read back from the master: #{bg[0]:02X}{bg[1]:02X}{bg[2]:02X} (site token #080D1C, "
              f"largest channel error {bg_err}: {'pass' if bg_err <= 3 else 'CHECK'}).", '',
              '## End card QR code', '',
              f"Decoded from the last frame; it must open {SITE}. Full size: {qr[0] or 'not read'}; quarter size: "
              f"{qr[1] or 'not read'} ({'pass' if qr[0] == SITE and qr[1] == SITE else 'CHECK'}).", '',
              'Contact sheet (one frame per second): `contact.jpg`. First and last frames: `first.jpg`, `last.jpg` '
              '(kept local: they show the site capture). Spoken words against the script: `speech.md` '
              '(`scripts/qa_speech.py`).', '']
    rep = os.path.join(QA, 'report-measured.md')
    with open(rep + '.part', 'w') as fh:
        fh.write('\n'.join(lines))
    os.replace(rep + '.part', rep)
    print('\n'.join(lines))


if __name__ == '__main__':
    main()
