"""Measured checks on the finished files, written to out/qa/report.md (plus a contact sheet and first/last frames).

Usage: python3 -I scripts/qa.py      (from anywhere, after scripts/assemble.sh)
For the film and its no-music version: specs (codec, size, frame rate, frame count, colour, audio, faststart),
loudness and true peak (ffmpeg's EBU R128 meter), the length of picture vs. sound. For the film: a flash count (WCAG
2.3.1: no more than 3 general flashes in any second), one-frame flicker and repeating ghosts (a tile that differs from
both neighbouring frames while they agree: a stale paint from one render tab, or a small fast object), the end card's
QR code decoded from the last frame (OpenCV), a 1-frame-per-second contact sheet and the first and last frames.
What still needs a person's eyes or ears is listed at the end of the report.
"""
import json
import os
import subprocess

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
    r = sh(['ffmpeg', '-nostdin', '-hide_banner', '-nostats', '-i', path, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null',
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
    raw = sh(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area', '-f', 'rawvideo',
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


def tiles_gray(path, w=270, h=480, tile=6):
    """Every frame at a quarter size in 6×6 tiles (24×24 px at full size), 8-bit luma means."""
    raw = sh(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area,format=gray', '-f',
              'rawvideo', '-']).stdout
    y = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)
    th, tw = h // tile, w // tile
    return y[:, :th * tile, :tw * tile].reshape(len(y), th, tile, tw, tile).mean(axis=(2, 4))


def flicker_and_ghosts(t, thr=6.0, scale=24):
    """One-frame flicker: tiles where frame f differs from f-1 and f+1 while those two agree. Ghosts: such a tile at
    the same place three or more times within 15 frames, never on two frames in a row (a moving object does not come
    back to one spot; a stale paint from one of several render tabs does). Returns ([(frame, tiles, box)], ghost
    frames)."""
    hits, flag = [], {}
    for f in range(1, len(t) - 1):
        a, b, c = t[f - 1], t[f], t[f + 1]
        d1, d2, d0 = np.abs(b - a), np.abs(b - c), np.abs(a - c)
        m = (d1 > thr) & (d2 > thr) & (d0 < 0.35 * np.minimum(d1, d2))
        if m.any():
            ys, xs = np.nonzero(m)
            hits.append((f, int(m.sum()), (int(xs.min() * scale), int(ys.min() * scale), int((xs.max() + 1) * scale),
                                           int((ys.max() + 1) * scale))))
            for yy, xx in zip(ys, xs):
                flag.setdefault((int(yy), int(xx)), []).append(f)
    ghosts = set()
    for fs in flag.values():
        for i in range(len(fs)):
            run = [g for g in fs if fs[i] <= g < fs[i] + 15]
            if len(run) >= 3 and all(q - p >= 2 for p, q in zip(run, run[1:])):
                ghosts.update(run)
    return hits, sorted(ghosts)


def repeatable(path, frames):
    """Render `frames` again on their own (remotion/scripts/stills.mjs) and compare each with the same frame of the
    film: a stale paint or anything else that depends on which render tab drew a frame shows up as a tile that
    differs. Returns [(frame, mean abs difference, worst 24×24 px tile)] in 8-bit luma, or None if it can't run."""
    if not frames:
        return []
    try:
        sh(['node', 'scripts/stills.mjs', '--comp=Film'] + [str(f) for f in frames], cwd=os.path.join(ROOT, 'remotion'))
    except (subprocess.CalledProcessError, FileNotFoundError):
        return None
    w709 = np.array([0.2126, 0.7152, 0.0722], np.float32)
    out = []
    for f in frames:
        raw = sh(['ffmpeg', '-nostdin', '-v', 'error', '-i', path, '-vf', f"select='eq(n,{f})',format=rgb24", '-vsync',
                  '0', '-frames:v', '1', '-f', 'rawvideo', '-']).stdout
        v = np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float32) @ w709
        still = os.path.join(ROOT, 'qa', 'stills', f'film-{f:04d}.jpg')
        s = np.asarray(Image.open(still).convert('RGB')).astype(np.float32) @ w709
        d = np.abs(v - s)
        t = d[:H // 24 * 24, :W // 24 * 24].reshape(H // 24, 24, W // 24, 24).mean(axis=(1, 3))
        out.append((f, float(d.mean()), float(t.max())))
    return out


def qr_last_frame(path):
    """Decode the QR code on the last frame, at full size and at a quarter size (a small code in a phone photo)."""
    try:
        import cv2
    except ImportError:
        return None
    raw = sh(['ffmpeg', '-nostdin', '-v', 'error', '-sseof', '-0.05', '-i', path, '-update', '1', '-frames:v', '1', '-f', 'rawvideo',
              '-pix_fmt', 'bgr24', '-']).stdout
    img = np.frombuffer(raw, np.uint8).reshape(H, W, 3)
    det = cv2.QRCodeDetector()
    full = det.detectAndDecode(img)[0]
    quarter = det.detectAndDecode(cv2.resize(img, (W // 4, H // 4), interpolation=cv2.INTER_AREA))[0]
    return full, quarter


def sheet(path, out, cols=8):
    tmp = out + '.part.jpg'
    sh(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', path, '-vf', f'fps=1,scale=216:-1,tile={cols}x3:padding=6:color=0x0B1530',
        '-frames:v', '1', '-q:v', '3', tmp])
    os.replace(tmp, out)


NAME = 'sifir-az'


def main():
    os.makedirs(QA, exist_ok=True)
    rows = []
    for kind in ('', '-nomusic', '-light'):
        name = f'{NAME}{kind}.mp4'
        rows.append((name, probe(os.path.join(OUT, name))))
    film = os.path.join(OUT, f'{NAME}.mp4')
    y = frames_gray(film)
    worst, changes = flashes(y)
    hits, ghosts = flicker_and_ghosts(tiles_gray(film))
    # render again the frames the tile check flags most (at most 8, spread over the film) and compare
    pick = []
    for f, _k, _box in sorted(hits, key=lambda h: -h[1]):
        if all(abs(f - g) > 20 for g in pick):
            pick.append(f)
        if len(pick) == 8:
            break
    again = repeatable(film, sorted(pick))
    qr = qr_last_frame(film)
    sheet(film, os.path.join(QA, 'contact.jpg'))
    for tag, args in (('first', ['-i', film, '-frames:v', '1']),
                      ('last', ['-sseof', '-0.05', '-i', film, '-update', '1', '-frames:v', '1'])):
        sh(['ffmpeg', '-nostdin', '-v', 'error', '-y'] + args + ['-vf', 'scale=540:-1', '-q:v', '3',
                                                                 os.path.join(QA, f'{tag}.jpg')])
    lines = ['# QA report', '', 'Measured by `scripts/qa.py`. Targets: H.264 High, 1080×1920, 30 fps, yuv420p, BT.709 '
             'limited range; AAC 48 kHz; faststart; −14 LUFS (±0.5) and true peak at or under −1 dBTP for the film '
             'with the score (the no-music file keeps the same gains, so it lands near the target, not on it). `-light` is the 2.5 Mbit/s copy '
             'for sending in a chat.', '', '| file | frames | video | audio | length (picture / sound) | LUFS | true '
             'peak | faststart | size | specs |', '|---|---|---|---|---|---|---|---|---|---|']
    for name, p in rows:
        ok = p['ok_video'] and p['ok_audio'] and p['faststart'] and abs(p['vdur'] - p['adur']) < 0.05
        lines.append(f"| `{name}` | {p['frames']} | {p['video']} | {p['audio']} | {p['vdur']:.3f} s / {p['adur']:.3f} s | "
                     f"{p['lufs']:.1f} | {p['tp']:.1f} dBTP | {'yes' if p['faststart'] else 'NO'} | {p['size_mb']:.1f} MB | "
                     f"{'pass' if ok else 'CHECK'} |")
    lines += ['', '## Flashes (WCAG 2.3.1)', '', f'{len(y)} frames, {changes} big luminance changes, worst flashes in any '
              f"second: {worst} ({'pass' if worst <= 3 else 'FAIL'}).", '', '## Render repeatability', '']
    if again is None:
        lines.append('Not checked (the still renderer did not run): CHECK.')
    else:
        ok = all(t < 8 for _f, _m, t in again)
        lines += ['The frames the tile check below flags most, rendered again on their own and compared with the same '
                  'frames of the film (8-bit luma; compression alone gives a worst 24×24 px tile of about 3–5). A '
                  'stale paint, or anything else that depends on which render tab drew a frame, would show as a tile '
                  f"far off: {'pass' if ok else 'CHECK'}.", '', '| frame | mean difference | worst tile |', '|---|---|---|']
        lines += [f'| {f} | {m:.2f} | {t:.2f} |' for f, m, t in again]
    lines += ['', '## One-frame changes (to look at)', '',
              f'{len(hits)} frames have a tile (24×24 px) that differs from both neighbouring frames while they agree. '
              'In this film most come from motion: lip sync, blinks, the head nodding while talking, typed '
              'characters, the zero peeling and rolling. The same tile flagged 3 or more times within 15 frames, never '
              f'two in a row (the signature of a stale paint in 2D films): {len(ghosts)} frames. The repeatability '
              'check above is the one that decides.', '', '| frame | tiles | box (x0, y0, x1, y1) |', '|---|---|---|']
    for f, k, box in hits[:60]:
        lines.append(f'| {f} | {k} | {box} |')
    if len(hits) > 60:
        lines.append(f'| … | {len(hits) - 60} more | |')
    lines += ['', '## End card QR code', '', f'Decoded from the last frame; it must open {SITE}.', '']
    if qr is None:
        lines.append('Not checked (no OpenCV): CHECK.')
    else:
        lines.append(f"Full size: {qr[0] or 'not read'}; quarter size: {qr[1] or 'not read'} "
                     f"({'pass' if qr[0] == SITE else 'FAIL'}).")
    lines += ['', 'Contact sheet (one frame per second): `contact.jpg`. First and last frames: `first.jpg`, `last.jpg`. '
              'Spoken words against the script: `speech.md` (`scripts/qa_speech.py`). The independent review\'s '
              'findings and what changed for each: `review.md`.', '', '## Not measured here', '',
              '- How it sounds: the voices\' acting and Azerbaijani pronunciation (a native speaker should listen), '
              'the mix balance, and that nothing clips or hisses on a phone speaker and on headphones.',
              '- How it looks in motion: continuity between shots, where people look, and that every beat reads with '
              'the sound off.',
              '- The verify page is a real capture of voluntrack.site; its own small print (under 28 px at this size) is '
              'shown as the page draws it, not as on-screen copy of the film.',
              '- Whether the QR code scans from a real phone pointed at another screen.', '']
    rep = os.path.join(QA, 'report.md')
    with open(rep + '.part', 'w') as fh:
        fh.write('\n'.join(lines))
    os.replace(rep + '.part', rep)
    print('\n'.join(lines))


if __name__ == '__main__':
    main()
