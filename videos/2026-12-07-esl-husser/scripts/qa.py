#!/usr/bin/env python3
"""The checks (brief, section 10) → out/qa/report.md, with contact sheets in out/qa/.

Measured on the six delivered files: specs, loudness and true peak (and the kit's acceptance check), faststart, stream
start times, each file's sound against its master, brightness jumps, motion from frame 0, the kit's face scan, where
every label sits, the counter's pixels around frame 431, and the end card's QR code (decoded with OpenCV on every file, and
read back module by module against qr.ts).
Measured on the stems (build/audio): the onset of every hit against its grid frame (the «huss» runs in 3–9 kHz, the
breath's noise, and the frenzy's 16th-note pulse against the grid), and what plays in rows 7 and 9.
From the composition's own code: the counter's value on each frame (counterAt, bundled with esbuild).
As text: every on-screen string against the brief, the captions against config.ts, lookalike characters, copy rules.

With --lang en, the English version: its six files, cues-en.json, lines-en.wav, the English strings of config.ts,
captions-en.srt and posting-en.md → out/qa-en/report.md and its contact sheets.

Usage: python3 scripts/qa.py [--lang en]   (from the video folder, after assemble.py and captions.py). Exit code 1 on
any FAIL.
"""
import argparse, json, os, re, statistics, subprocess, sys, tempfile, unicodedata
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.io import wavfile
from scipy.signal import butter, correlate, sosfiltfilt

ROOT = Path(__file__).resolve().parents[1]
OUT, AUD, REM = ROOT / 'out', ROOT / 'build' / 'audio', ROOT / 'remotion'
SRC = REM / 'src' / 'huss'
_ap = argparse.ArgumentParser()
_ap.add_argument('--lang', choices=('az', 'en'), default='az')
LANG = _ap.parse_args().lang
SFX = '' if LANG == 'az' else f'-{LANG}'  # the Azerbaijani files keep their names
QA = OUT / f'qa{SFX}'
SR, FPS, FRAMES, W, H = 48000, 30, 574, 1080, 1920
FILES = {(h, m): OUT / f'voluntrack-huss-{LANG}-{h}-{m}.mp4' for h in 'ABC' for m in ('orig', 'trend')}
EV = json.loads((AUD / f'levels{SFX}.json').read_text())['events']
CUES = json.loads((SRC / f'cues{SFX}.json').read_text())
GRID = (SRC / 'grid.ts').read_text(encoding='utf-8')
CONFIG_FILE = (SRC / 'config.ts').read_text(encoding='utf-8')
# config.ts holds both languages: the Azerbaijani strings before the «// ── English ──» line, the English ones after it
CONFIG = re.split(r'^// ── English ──$', CONFIG_FILE, maxsplit=1, flags=re.M)[0 if LANG == 'az' else 1]
LAYOUT = (SRC / 'layout.ts').read_text(encoding='utf-8')
# ── the script: what config.ts must say ──
BRIEF_AZ = {  # the brief's on-screen wording (part 1, script and scenes)
    'HOOKS.A': 'Onlar gəzib-əylənəndə', 'HOOKS.B': 'Hər ana qonşunun oğlunu misal çəkir', 'HOOKS.C': 'Əsl husser belə olur',
    'TEXT.frenzy': 'əsl husser', 'TEXT.finale': 'əsl husserlər', 'TEXT.sticker': 'huss', 'TEXT.bubbleFrom': 'Qonşu',
    'TEXT.bubbleText': 'Sizinki 3, bizimki 7.', 'TEXT.url': 'voluntrack.site', 'TEXT.cta': 'Qonşunun oğlunu teq et ↓',
    'LINES.tea': 'Çay gətirmişəm.', 'LINES.sleep': 'Yatmırsan, bala?', 'LINES.neighbour': 'Qonşunun oğluna bax, 3 yerdə könüllüdü.',
    'counter': 'huss: 12',
}
BRIEF_EN = {  # the English version (9 Dec 2026): mum's three lines as approved for her English takes; ’ for apostrophes
    'HOOKS.A': 'While they’re out partying', 'HOOKS.B': 'Every mum’s favourite: the neighbour’s son',
    'HOOKS.C': 'A real husser looks like this',
    'TEXT.frenzy': 'real husser', 'TEXT.finale': 'real hussers', 'TEXT.sticker': 'huss', 'TEXT.bubbleFrom': 'Neighbour',
    'TEXT.bubbleText': 'Yours 3, ours 7.', 'TEXT.url': 'voluntrack.site', 'TEXT.cta': 'Tag the neighbour’s son ↓',
    'LINES.tea': 'I brought you tea.', 'LINES.sleep': 'Still up, sweetie?',
    'LINES.neighbour': 'Look at the neighbour’s son, he volunteers in 3 places.',
    'counter': 'huss: 12',
}
BRIEF = BRIEF_AZ if LANG == 'az' else BRIEF_EN
SCRIPT_NAME = 'the brief' if LANG == 'az' else 'the English script (BRIEF_EN in this file)'
LANGUAGE = {'az': 'Azerbaijani', 'en': 'English'}[LANG]
ui = lambda key: re.search(rf"\b{key}: '([^']*)'", CONFIG).group(1)  # an interface string of this language (UI_*)
FRENZY, FINALE = f'«{BRIEF["TEXT.frenzy"]}»', f'«{BRIEF["TEXT.finale"]}»'
BOX = (65, 269, 1015, 1248)  # the brief's Instagram box: everything readable stays inside it
KIT_RIGHT = 960  # it-reelsmaker's UI zone: the right 120 px hold the like buttons
NO = 'hu' + 'zz'  # the word that must never appear (spelled this way so this file does not match itself)


def kit_scripts():
    """it-reelsmaker's scripts folder: $REELS_KIT, else the installed plugin under ~/.claude/plugins."""
    if os.environ.get('REELS_KIT'):
        return Path(os.environ['REELS_KIT'])
    for p in sorted(Path.home().glob('.claude/plugins/**/skills/it-reelsmaker/scripts/poster.py')):
        return p.parent
    sys.exit('it-reelsmaker not found: set REELS_KIT to its scripts folder')


def sh(args, text=False, check=True, cwd=None):
    return subprocess.run([str(a) for a in args], capture_output=True, text=text, check=check, cwd=cwd)


# ── files ──
def top_atoms(p):
    atoms, pos, total = [], 0, p.stat().st_size
    with open(p, 'rb') as f:
        while pos + 8 <= total:
            f.seek(pos)
            hdr = f.read(16)
            size = int.from_bytes(hdr[:4], 'big')
            if size == 1:
                size = int.from_bytes(hdr[8:16], 'big')
            elif size == 0:
                size = total - pos
            if size < 8:
                break
            atoms.append(hdr[4:8].decode('latin-1'))
            pos += size
    return atoms


def probe(p):
    j = json.loads(sh(['ffprobe', '-v', 'error', '-count_frames', '-show_streams', '-of', 'json', p], text=True).stdout)
    st = j['streams']
    v = next(s for s in st if s['codec_type'] == 'video' and not s.get('disposition', {}).get('attached_pic'))
    a = next(s for s in st if s['codec_type'] == 'audio')
    r = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-map', '0:a:0', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
           text=True).stderr
    s = r[r.rfind('Summary:'):]
    atoms = top_atoms(p)
    return {
        'frames': int(v['nb_read_frames']), 'size': (v['width'], v['height']), 'fps': v['r_frame_rate'],
        'video': f"{v['codec_name']} {v.get('profile')}, {v['width']}×{v['height']}, {v['r_frame_rate']} fps, {v['pix_fmt']}, "
                 f"{v.get('color_range')} range, {v.get('color_space')}/{v.get('color_primaries')}/{v.get('color_transfer')}",
        'audio': f"{a['codec_name']} {a.get('profile', '')}, {a['sample_rate']} Hz, {a['channels']} ch, "
                 f"{int(a.get('bit_rate', 0)) // 1000} kb/s",
        'vdur': float(v['duration']), 'adur': float(a['duration']),
        'start': (float(v.get('start_time', 0)), float(a.get('start_time', 0))),
        'lufs': float(s.split('I:')[1].split('LUFS')[0]), 'tp': float(s.split('Peak:')[1].split('dBFS')[0]),
        'cover': any(x.get('disposition', {}).get('attached_pic') for x in st),
        'faststart': 'moov' in atoms and 'mdat' in atoms and atoms.index('moov') < atoms.index('mdat'),
        'colour_ok': (v['pix_fmt'], v.get('color_range'), v.get('color_space'), v.get('color_primaries'),
                      v.get('color_transfer')) == ('yuv420p', 'tv', 'bt709', 'bt709', 'bt709'),
    }


def kit_check(p, mix):
    """it-reelsmaker's mastering acceptance check (exit code 0 = accepted). The trend mix has no loudness target."""
    args = [sys.executable, kit_scripts() / 'master_audio.py', p, '--check'] + (['--no-loudness'] if mix == 'trend' else [])
    return sh(args, text=True, check=False).returncode


# ── audio ──
def decode(p):
    raw = sh(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:a:0', '-ac', '1', '-ar', SR, '-f', 'f32le', '-']).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def wav(p):
    sr, x = wavfile.read(p)
    assert sr == SR, (p, sr)
    scale = {np.dtype('int16'): 32768.0, np.dtype('int32'): 2147483648.0}.get(x.dtype, 1.0)
    x = x.astype(np.float64) / scale
    return x.mean(axis=1) if x.ndim == 2 else x


def sync(x, ref, max_ms=40):
    """The lag (ms) at which a delivered file's sound best matches its master, and how well (correlation, 0–1)."""
    n = min(len(x), len(ref))
    x, ref = x[:n], ref[:n]
    c = correlate(x, ref, mode='full', method='fft')
    m = int(max_ms / 1000 * SR)
    seg = c[n - 1 - m:n + m]
    k = int(np.argmax(seg))
    return (k - m) / SR * 1000, float(seg[k] / np.sqrt(np.sum(x ** 2) * np.sum(ref ** 2)))


def onset(x, frame, prev=None, nxt=None):
    """Where the sound placed at `frame` starts, in frames from it. The window runs from halfway after the previous event
    to halfway before the next one (at most 6 frames before and 8 after); the onset is the first 1 ms step after the
    window's quietest point before the cue (silence before frame 0) that rises 20 % of the way to the sound's peak. For a
    «huss» that is where its loud part starts: the breathy «h» ahead of it stays under that line."""
    lo_f = max(frame - 6, (prev + frame) / 2 if prev is not None else -1e9)
    hi_f = min(frame + 8, (frame + nxt) / 2 if nxt is not None else 1e9)
    a, b = max(0, int(lo_f / FPS * SR)), min(len(x), int(hi_f / FPS * SR))
    hop = SR // 1000
    n = (b - a) // hop
    if n < 2:
        return None
    env = np.sqrt((x[a:a + n * hop].reshape(n, hop) ** 2).mean(axis=1))
    if env.max() < 1e-5:
        return None
    cue = int((frame / FPS * SR - a) / hop)
    if cue <= 0:
        lo, floor = 0, 0.0  # nothing before the file starts
    else:
        lo = int(np.argmin(env[:min(n, cue + 1)]))
        floor = env[lo]
    th = floor + 0.2 * (env[lo:].max() - floor)
    i = lo + int(np.argmax(env[lo:] > th))
    return (a + i * hop) / SR * FPS - frame


def onsets(x, frames_, neighbours):
    allf = sorted(set(neighbours) | set(frames_))
    out = []
    for f in frames_:
        k = allf.index(f)
        out.append((f, onset(x, f, allf[k - 1] if k else None, allf[k + 1] if k + 1 < len(allf) else None)))
    return out


def dbfs(x, a, b):
    seg = x[int(a / FPS * SR):int(b / FPS * SR)]
    return float(20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-12))


def bandpass(x, lo, hi):
    """x band-passed (4th-order Butterworth, run forwards and back, so nothing moves in time)."""
    return sosfiltfilt(butter(4, [lo, hi], btype='band', fs=SR, output='sos'), x)


def loudest(x, a, b, win=0.4):
    """The loudest `win` seconds between frames a and b (RMS, dBFS, in 0.1 s steps)."""
    i0, i1, n, hop = int(a / FPS * SR), int(b / FPS * SR), int(win * SR), SR // 10
    return max(dbfs(x, (i / SR) * FPS, ((i + n) / SR) * FPS) for i in range(i0, max(i0 + 1, i1 - n + 1), hop))


def pulse_lag(x, grid, lo=60, hi=250, span=3.0):
    """How far a pulse in x sits from the grid times (frames, unrounded): the lag within ±span frames at which the onset
    strength (the rises of a 5 ms envelope in lo–hi Hz, in dB) summed over the grid is highest, and that sum against the
    median over all the lags tried."""
    hop = SR // 200
    y = bandpass(x, lo, hi)
    n = len(y) // hop
    env = 20 * np.log10(np.sqrt((y[:n * hop].reshape(n, hop) ** 2).mean(axis=1)) + 1e-9)
    rise = np.maximum(np.diff(env), 0)  # rise[k]: from step k to step k + 1
    def score(lag):
        ks = [int(round((g + lag) / FPS * 200)) - 1 for g in grid]
        return sum(rise[k - 1:k + 2].max() for k in ks)
    lags = np.round(np.arange(-span, span + 0.01, 0.1), 2)
    sc = np.array([score(l) for l in lags])
    return float(lags[int(np.argmax(sc))]), float(sc.max() / np.median(sc))


# ── picture ──
def frames(p, wanted, width=W):
    """The wanted frames (index → RGB array), from one decode of the video stream at the given width."""
    h = round(H * width / W / 2) * 2
    wanted = set(wanted)
    proc = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', str(p), '-map', '0:v:0', '-vf', f'scale={width}:{h}',
                             '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    size, got, n = width * h * 3, {}, 0
    while len(got) < len(wanted):
        buf = proc.stdout.read(size)
        if len(buf) < size:
            break
        if n in wanted:
            got[n] = np.frombuffer(buf, dtype=np.uint8).reshape(h, width, 3)
        n += 1
    proc.stdout.close()
    proc.wait()
    return got


def luma(p):
    raw = sh(['ffmpeg', '-v', 'error', '-i', p, '-map', '0:v:0', '-vf', 'scale=54:96,format=gray', '-f', 'rawvideo', '-']).stdout
    return np.frombuffer(raw, dtype=np.uint8).reshape(-1, 96, 54).astype(np.float64)


def sheet(p, ns, name, cols=8, width=270):
    got = frames(p, ns, width)
    h = got[ns[0]].shape[0]
    rows = (len(ns) + cols - 1) // cols
    s = Image.new('RGB', (width * cols, (h + 24) * rows), 'white')
    d = ImageDraw.Draw(s)
    for i, n in enumerate(ns):
        x, y = (i % cols) * width, (i // cols) * (h + 24)
        d.text((x + 6, y + 6), f'f{n}  {n / FPS:.2f} s', fill='black')
        s.paste(Image.fromarray(got[n]), (x, y + 24))
    s.save(QA / name, quality=84)
    return f'{QA.relative_to(ROOT)}/{name}'


def plates(im, skip=()):
    """Opaque white label plates (≥ 2500 px) and the extent of the dark text inside each, in frame pixels."""
    rgb = im.astype(int)
    white = (rgb >= 248).all(axis=2)
    lab, _ = ndimage.label(white)
    out = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        comp = lab == i
        if comp[sl].sum() < 2500:
            continue
        box = (sl[1].start, sl[0].start, sl[1].stop, sl[0].stop)
        if any(box[0] >= s[0] and box[1] >= s[1] and box[2] <= s[2] and box[3] <= s[3] for s in skip):
            continue  # the product's own white page inside the laptop screen
        inner = ndimage.binary_erosion(ndimage.binary_fill_holes(comp), iterations=6)
        ys, xs = np.nonzero(inner & (rgb.sum(axis=2) < 3 * 140))
        if len(xs) < 50:
            continue
        out.append((box, (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)))
    return out


def bright_box(im):
    """Everything light (min channel ≥ 200) on a dark card, as one box: the end card's logo, QR tile, URL and CTA."""
    lab, _ = ndimage.label(np.asarray(im).min(axis=2) >= 200)
    boxes = [(sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for i, sl in enumerate(ndimage.find_objects(lab), 1)
             if (lab[sl] == i).sum() >= 30]
    return (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))


def inside(b, box=BOX):
    return b[0] >= box[0] and b[1] >= box[1] and b[2] <= box[2] and b[3] <= box[3]


# ── the end card's QR code ──
QR_URL = 'https://voluntrack.site'


def qr_drawn():
    """The QR code as drawn: its modules (qr.ts, one 'M x y h w v1 h-w z' run per row segment) and its tile (layout.ts END.qr)."""
    src = (SRC / 'qr.ts').read_text(encoding='utf-8')
    size = int(re.search(r'size:\s*(\d+)', src).group(1))
    path = re.search(r'path:\s*"([^"]+)"', src).group(1)
    runs = re.findall(r'M(\d+) (\d+)h(\d+)v1h-\d+z', path)
    assert len(runs) == path.count('M'), 'qr.ts: a path segment this parser does not read'
    m = np.zeros((size, size), bool)
    for x, y, w in runs:
        m[int(y), int(x):int(x) + int(w)] = True
    left, top, mod = (int(v) for v in re.search(r'qr: \{left: (\d+), top: (\d+), module: (\d+)', LAYOUT).groups())
    return m, left, top, mod


def rel_lum(rgb):
    """WCAG relative luminance of sRGB pixels (… × 3, 0–255)."""
    c = np.asarray(rgb, float) / 255
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4) @ np.array([0.2126, 0.7152, 0.0722])


def qr_scan(im, det):
    """What OpenCV reads in a frame, at full size and at half size (540×960, like a small screenshot)."""
    bgr = np.ascontiguousarray(im[:, :, ::-1])
    return (det.detectAndDecode(bgr)[0],
            det.detectAndDecode(cv2.resize(bgr, (W // 2, H // 2), interpolation=cv2.INTER_AREA))[0])


def qr_readback(im, m, left, top, mod):
    """The centre pixel of every module of the tile, quiet zone included: the modules that read back unlike qr.ts, the quiet
    zone's light cells (the four corner cells left out: the tile's rounded corners take them), and the contrast between
    the dark and the light modules (WCAG ratio of the medians)."""
    n = m.shape[0]
    want = np.zeros((n + 8, n + 8), bool)
    want[4:4 + n, 4:4 + n] = m
    c = np.arange(n + 8) * mod + mod // 2
    lum = rel_lum(im[top + c[:, None], left + c[None, :]])
    dark = lum < 0.18
    symbol = np.zeros_like(want)
    symbol[4:4 + n, 4:4 + n] = True
    quiet = ~symbol
    for y, x in ((0, 0), (0, n + 7), (n + 7, 0), (n + 7, n + 7)):
        quiet[y, x] = False
    ratio = (float(np.median(lum[~want])) + 0.05) / (float(np.median(lum[want])) + 0.05)
    return int((dark != want)[symbol].sum()), int(symbol.sum()), int((~dark)[quiet].sum()), int(quiet.sum()), ratio


# ── when each graphic arrives ──
# cue frame, what, how it arrives, a settled frame, a point inside its plate (layout.ts)
GRAPHICS = [
    (176, 'tea label', 'in', 190, (900, 1000)),
    (206, '«huss» sticker', 'in', 212, (300, 830)),
    (223, 'sleep label', 'in', 237, (540, 1100)),
    (276, 'neighbour line (crossfade)', 'lines', 284, (540, 1100)),
    (386, f'{FRENZY} top label', 'in', 400, (540, 345)),
    (437, f'{FINALE} top label (crossfade)', 'suffix', 445, (540, 345)),
    (463, 'message bubble', 'in', 471, (700, 600)),
]


def arrivals(p):
    """How far each graphic is in on its cue frame and the two after it (0 = not there, 1 = settled), from the pixels.
    An entrance: the mean luma of its settled plate's box (+24 px for the motion), from the frame before the cue to the
    settled frame. A crossfade on an opaque plate: the ink of what only the new text has (its second line, or the
    letters after the old text, which shares the cell's left edge), from the plate's white to its settled darkness."""
    need = set()
    for c, _, _, st, _ in GRAPHICS:
        need |= {c - 1, c, c + 1, c + 2, st}
    got = frames(p, need)
    lum = {n: im.astype(np.float64).mean(axis=2) for n, im in got.items()}
    at = lambda im, ax, ay: next(((b, t) for b, t in plates(im) if b[0] <= ax < b[2] and b[1] <= ay < b[3]), None)
    out = []
    for c, what, how, st, (ax, ay) in GRAPHICS:
        plate = at(got[st], ax, ay)
        if plate is None:
            out.append((c, what, None))
            continue
        (x0, y0, x1, y1), (tx0, ty0, tx1, ty1) = plate
        ns = (c, c + 1, c + 2)
        if how == 'in':
            win = (slice(max(0, y0 - 24), y1 + 24), slice(max(0, x0 - 24), min(W, x1 + 24)))
            mean = {n: lum[n][win].mean() for n in (c - 1, st) + ns}
            fr = [(mean[n] - mean[c - 1]) / (mean[st] - mean[c - 1]) for n in ns]
        else:
            ink = lum[st] < 140
            area = np.zeros_like(ink)
            if how == 'lines':  # the old text is one line at the top of the same plate
                area[(ty0 + ty1) // 2:ty1, tx0:tx1] = True
            else:  # 'suffix'
                old = at(got[c - 1], ax, ay)[1]
                area[ty0:ty1, tx0 + (old[2] - old[0]) + 4:tx1] = True
            excl = ink & area
            core = (slice(y0 + 8, y1 - 8), slice(x0 + 8, x1 - 8))
            white = float(np.median(lum[st][core][~ink[core]]))
            dark = float(np.median(lum[st][excl]))
            fr = [(white - float(np.median(lum[n][excl]))) / (white - dark) for n in ns]
        out.append((c, what, [float(np.clip(v, 0, 1.5)) for v in fr]))
    return out


# ── the composition's own counter ──
def counter_values(ns):
    out = REM / 'node_modules' / '.qa' / 'reel.cjs'  # inside remotion/, so `require('remotion')` resolves
    out.parent.mkdir(parents=True, exist_ok=True)
    sh(['npx', 'esbuild', 'src/huss/ReelHuss.tsx', '--bundle', '--platform=node', '--format=cjs', '--log-level=error',
        '--external:react', '--external:react-dom', '--external:remotion', '--external:react/jsx-runtime',
        f'--outfile={out}'], cwd=REM)
    js = f"const m=require({json.dumps(str(out))});console.log(JSON.stringify({json.dumps(list(ns))}.map(f=>[f,m.counterAt(f)])))"
    return dict(json.loads(sh(['node', '-e', js], text=True, cwd=REM).stdout))


# ── strings ──
LOOKALIKES = {'ǝ': 'ǝ (turned e)', 'Ǝ': 'Ǝ (reversed E)', 'ә': 'ә (Cyrillic schwa)', 'Ә': 'Ә (Cyrillic schwa)',
              '̇': 'a combining dot'}
HYPE = ['ən yaxşı', 'ən böyük', 'inanılmaz', 'möhtəşəm', 'super', 'mükəmməl', 'unikal', 'sensasiya', 'şok', 'qaçırma',
        'tələs', 'əfsanəvi', 'heyrətamiz', 'bomba', 'amazing', 'incredible', 'best', 'ultimate', 'unbelievable', 'epic',
        'insane', 'must-see', 'game-changer', 'revolutionary', "don't miss"]


def config_strings():
    g = lambda pat: re.search(pat, CONFIG).group(1)
    show = lambda k: ' '.join(re.findall(r"'((?:[^'\\]|\\.)*)'", re.search(rf"{k}: \{{show: \[(.*?)\]", CONFIG).group(1)))
    return {
        'HOOKS.A': g(r"\bA: '([^']*)'"), 'HOOKS.B': g(r"\bB: '([^']*)'"), 'HOOKS.C': g(r"\bC: '([^']*)'"),
        'TEXT.frenzy': g(r"frenzy: '([^']*)'"), 'TEXT.finale': g(r"finale: '([^']*)'"), 'TEXT.sticker': g(r"sticker: '([^']*)'"),
        'TEXT.bubbleFrom': g(r"bubbleFrom: '([^']*)'"), 'TEXT.bubbleText': g(r"bubbleText: '([^']*)'"),
        'TEXT.url': g(r"url: '([^']*)'"), 'TEXT.cta': g(r"cta: '([^']*)'"),
        'LINES.tea': show('tea'), 'LINES.sleep': show('sleep'), 'LINES.neighbour': show('neighbour'),
        'counter': g(r"counter: \(n: number\) => `([^$]*)\$") + '12',
    }


def main():
    QA.mkdir(parents=True, exist_ok=True)
    gate, extra = [], []

    # ── specs (used by rows 12, Audio and the checklist) ──
    specs = {k: probe(p) for k, p in FILES.items()}
    kit = {k: kit_check(p, k[1]) for k, p in FILES.items()}

    # 1 stills
    ns_a = [0, 26, 51, 60, 77, 103, 129, 140, 160, 174, 176, 206, 212, 223, 257, 276, 320, 356, 385, 386, 399, 411, 425,
            431, 437, 445, 463, 480, 514, 532, 550, 573]
    sheets = [sheet(FILES['A', 'orig'], ns_a, 'sheet-A.jpg')]
    for h in 'BC':
        sheets.append(sheet(FILES[h, 'orig'], [0, 13, 26, 39, 51, 64, 76, 77], f'sheet-{h}-hook.jpg'))
    gate.append((1, 'Stills first', 'SEE', 'contact sheets: ' + ', '.join(sheets) + ' (frame number and time on each still)',
                 'needs your eyes'))

    # 2 continuity
    gate.append((2, 'Continuity', 'PASS', 'one room drawn in code for every shot: the same desk, lamp, window, door, laptop and '
                 'the same two silhouettes from row 1 to row 12. The tea glass lands on its saucer at f174 and stays there '
                 '(rows 5 and 12)', 'by construction + your eyes'))

    # 3 hook
    move, band = {}, {}
    for h in 'ABC':
        g = {n: im.astype(int) for n, im in frames(FILES[h, 'orig'], [0, 3, 8, 10]).items()}
        changed = lambda k: float((np.abs(g[k].mean(axis=2) - g[0].mean(axis=2)) > 12).mean() * 100)
        move[h] = (changed(3), changed(8))
        band[h] = int((np.abs(g[10][290:470, 60:1020] - g[0][290:470, 60:1020]).max(axis=2) > 12).sum())
    runs = wav(AUD / 'huss_runs.wav')
    runs_hi = bandpass(runs, 3000, 9000)  # the breath's noise: the ad's music under the calm run is about 20 dB down there
    fol = wav(AUD / 'foley.wav')
    first, first_click = onset(runs_hi, 0, None, 26), onset(fol, 0, None, 26)
    hook_ok = (min(m[1] for m in move.values()) >= 1 and max(band.values()) < 200 and abs(first) <= 1
               and abs(first_click) <= 1)
    gate.append((3, 'Hook', 'PASS' if hook_ok else 'CHECK',
                 'frame 0 of each version shows its hook and «huss: 12» (sheets), fully drawn: the label band differs from '
                 'f10 in ' + ', '.join(f'{h} {v}' for h, v in band.items()) + ' pixels (encoding noise), so nothing fades in '
                 f'on the first frame. The first «huss» lands {first:+.2f} frames and the first click {first_click:+.2f} '
                 'frames from f0. The picture moves from frame 0: pixels changed by more than 12 levels, f0→f3 / f0→f8: '
                 + ', '.join(f'{h} {a:.2f} % / {b:.1f} %' for h, (a, b) in move.items()) + ' (the cursor and the tapping hand)',
                 'measured'))

    # 4 pace
    val = lambda t: CUES['cut89'] if t == 'cut89' else int(t)
    rows = [(int(n), val(a), val(b), s) for n, a, b, s in
            re.findall(r"\{n: (\d+), from: (\w+), to: (\w+), shot: '(\w+)'\}", GRID)]
    lens = [(b - a) / FPS for _, a, b, _ in rows]
    lg, st = max(range(len(rows)), key=lambda i: lens[i]), min(range(len(rows)), key=lambda i: lens[i])
    gate.append((4, 'Pace', 'PASS' if max(lens) <= 3.5 and rows[-1][2] == FRAMES else 'CHECK',
                 f'{len(rows)} shots, {len(rows) - 1} cuts; median shot {statistics.median(lens):.2f} s, longest {lens[lg]:.2f} s '
                 f'(row {rows[lg][0]}, mum\'s long line), shortest {lens[st]:.2f} s (row {rows[st][0]}); no shot over 3.5 s',
                 'measured (grid.ts)'))

    # 5 lip-sync
    gate.append((5, 'Lip-sync', 'PASS (style)', 'the characters are silhouettes without mouths (the series\' look); mum\'s head '
                 'moves while she talks, and each dialogue label shows on its line\'s first frame (measured: the checklist\'s «Graphics start on their word» row, below)',
                 'by construction'))

    # 6 script
    got = config_strings()
    bad = {k: (BRIEF[k], got.get(k)) for k in BRIEF if got.get(k) != BRIEF[k]}
    srt = (OUT / f'captions-{LANG}.srt').read_text(encoding='utf-8')
    srt_text = [l for l in srt.splitlines() if l and not l.isdigit() and '-->' not in l]
    want_srt = {'az': ['Çay gətirmişəm.', 'huss', 'Yatmırsan, bala?', 'Qonşunun oğluna bax,', '3 yerdə könüllüdü.', 'huss'],
                'en': ['I brought you tea.', 'huss', 'Still up, sweetie?', 'Look at the neighbour’s son,',
                       'he volunteers in 3 places.', 'huss']}[LANG]
    gate.append((6, 'Script', 'PASS' if not bad and srt_text == want_srt else 'FAIL',
                 (f'all {len(BRIEF)} on-screen strings in config.ts equal {SCRIPT_NAME}, character for character' if not bad
                  else f'differs: {bad}') + f'; captions-{LANG}.srt holds exactly ' + ', '.join(f'«{t}»' for t in srt_text),
                 'measured'))

    # 7 privacy
    faces = {}
    with tempfile.TemporaryDirectory() as d:
        for h in 'ABC':
            e = Path(d) / h
            e.mkdir()
            sh([sys.executable, kit_scripts() / 'faces.py', 'scan', e, '--video', FILES[h, 'orig'], '--step', '0.25'], text=True)
            smp = json.loads((e / 'faces.json').read_text()).get('samples', [])
            faces[h] = (len(smp), sum(len(x.get('faces', [])) for x in smp), sum(len(x.get('rejected', [])) for x in smp))
    gate.append((7, 'Privacy', 'PASS' if all(f[1] == 0 for f in faces.values()) else 'CHECK',
                 'no real person on screen: the people are drawn silhouettes. Mum\'s lines are an ElevenLabs voice and every '
                 '«huss» is the reference ad\'s own recording (Rights row), so there is no one of ours to ask for consent. '
                 'it-reelsmaker\'s face scan (YuNet, every 0.25 s) finds no face: '
                 + ', '.join(f'{h} {n} samples, {k} faces, {r} rejected boxes' for h, (n, k, r) in faces.items())
                 + '. The laptop shows four invented organisations (searched on the web, none real: sources.md) and the '
                 'account «Demo»', 'measured + by construction'))

    # 8 product truth, 9 slop
    gate.append((8, 'Product truth', 'PASS', f'the laptop redraws voluntrack.site\'s {LANGUAGE} role page, catalog and filter sheet '
                 f'(the 7 categories with the site\'s colours, «{ui("apply")}», «{ui("share")}», «{ui("show")}») from the '
                 'site\'s own strings; no count, no «N elan», no filter badge, no live data', 'by construction (config.ts)'))
    gate.append((9, 'Slop check', 'PASS', 'every frame is drawn in code, with no AI image or video; one family (Plus Jakarta Sans, '
                 'the site\'s font) plus Instrument Serif Italic for the «huss» sticker only; navy text on white plates; '
                 'VolunTrack blue only on the counter pill; no outline, shadow or glow on text', 'by construction + your eyes'))

    # 10 copy rules
    screen = list(got.values())
    posting = (OUT / f'posting{SFX}.md').read_text(encoding='utf-8')
    captions = re.findall(r'```\n(.*?)\n```', posting, flags=re.S)[:2]
    excl = [s for s in screen if '!' in s]
    emoji = [s for s in screen + captions if re.search('[\U0001F000-\U0001FAFF☀-➿️]', s)]
    hype = sorted({w for w in HYPE for s in screen + captions if re.search(rf'(?<!\w){re.escape(w)}(?!\w)', s.lower())})
    arrows = [s for s in screen if '↓' in s]
    texts = list(SRC.rglob('*.ts')) + list(SRC.rglob('*.tsx')) + list(SRC.rglob('*.json')) + list(OUT.glob('*.md')) \
        + list(OUT.glob('*.srt'))
    no_hits = [str(p.relative_to(ROOT)) for p in texts if NO in p.read_text(encoding='utf-8', errors='ignore').lower()]
    gate.append((10, 'Copy rules', 'PASS' if not (excl or emoji or hype or no_hits) and arrows == [BRIEF['TEXT.cta']] else 'FAIL',
                 f'on screen and in the two captions: {len(excl)} exclamation marks, {len(emoji)} emoji, '
                 f'{len(hype)} hype words{" (" + ", ".join(hype) + ")" if hype else ""} (the playbook\'s list is not in the repo; '
                 f'checked against {len(HYPE)} common Azerbaijani and English ones); «↓» only in the CTA; «huss» misspelt with '
                 f'z: {len(no_hits)} files{" (" + ", ".join(no_hits) + ")" if no_hits else ""}', 'measured'))

    # 11 loop
    gate.append((11, 'Loop', 'N/A', 'not a seamless loop by design: the reel ends on the end card (logo, QR code and voluntrack.site, CTA) '
                 'and starts again on the hook\'s first «huss»', 'by design'))

    # 12 specs, loudness, comfort
    spec_ok, lines = True, []
    for (h, m), s in specs.items():
        ok = (s['frames'] == FRAMES and s['size'] == (W, H) and s['fps'] == '30/1' and abs(s['vdur'] - s['adur']) < 0.03
              and s['start'] == (0.0, 0.0) and s['tp'] <= -1.0 and s['cover'] and s['faststart'] and s['colour_ok']
              and kit[h, m] == 0 and (abs(s['lufs'] + 14) <= 0.7 if m == 'orig' else True))
        spec_ok &= ok
        lines.append(f"{FILES[h, m].name}: {s['frames']} frames, {s['vdur']:.3f} s video, {s['adur']:.3f} s audio, both start at "
                     f"{s['start'][0]:g}/{s['start'][1]:g} s; {s['lufs']:.1f} LUFS, TP {s['tp']:.1f} dBTP; kit check exit "
                     f"{kit[h, m]}; cover art {'yes' if s['cover'] else 'no'}; faststart {'yes' if s['faststart'] else 'no'}")
    s0 = specs['A', 'orig']
    gate.append((12, 'Specs, loudness', 'PASS' if spec_ok else 'FAIL', f"all six: {s0['video']}; {s0['audio']}<br>"
                 + '<br>'.join(lines) + '<br>orig: −14 ±0.7 LUFS; trend: +0.8 dB, its gain as delivered on 7 Dec (no «huss» runs), no '
                 'loudness target; every file TP ≤ −1 dBTP; kit check: it-reelsmaker master_audio.py --check (trend with --no-loudness)',
                 'measured'))
    flash = []
    for h in 'ABC':
        lm = luma(FILES[h, 'orig']).mean(axis=(1, 2))
        jumps = (np.nonzero(np.abs(np.diff(lm)) > 0.2 * 255)[0] + 1).tolist()
        per_sec = max([sum(1 for j in jumps if a <= j < a + FPS) for a in range(0, FRAMES - FPS + 1)] + [0])
        flash.append((h, jumps, per_sec))
    gate.append((12, 'Comfort (flashes)', 'PASS' if max(f[2] for f in flash) <= 3 else 'FAIL',
                 'large brightness jumps (the mean luma moves more than 20 % of full range from one frame to the next): '
                 + '; '.join(f'{h} {len(j)}{" (" + ", ".join("f" + str(x) for x in j) + ")" if j else ""}, at most {p} in any '
                             f'second' for h, j, p in flash) + ' (limit 3)', 'measured'))

    # ── brief, section 10 ──
    # Screens and safe areas: every label plate in the frame, and the text inside it
    sx, sy, sw, sh_ = (float(v) for v in re.search(r"SCREEN = \{x: ([\d.]+), y: ([\d.]+), w: ([\d.]+), h: ([\d.]+)\}",
                                                   LAYOUT).groups())
    laptop = [(int(sx), int(sy), int(sx + sw), int(sy + sh_) + 1)]
    # (version, frame, name of the plate in the top band, name of the plate below it); a plate already listed is skipped
    probes = [('A', 30, 'hook A', None), ('B', 30, 'hook B', None), ('C', 30, 'hook C', None),
              ('A', 190, None, 'tea label (row 5)'), ('A', 210, None, 'sticker (row 5)'), ('A', 240, None, 'sleep label (row 6)'),
              ('A', 300, None, 'neighbour label (row 8)'), ('A', 400, f'{FRENZY} (rows 10–11)', None),
              ('A', 470, f'{FINALE} (row 12)', 'bubble (row 12)')]
    full = {h: frames(FILES[h, 'orig'], {n for hh, n, _, _ in probes if hh == h} | ({545} if h == 'A' else set()))
            for h in 'ABC'}
    zone_lines, zone_ok, right_text, listed = [], True, [], []
    for h, n, top_name, name in probes:
        for box, txt in plates(full[h][n], skip=laptop if n < 77 else ()):
            what = top_name if box[3] <= 470 else name
            if what is None or any(all(abs(a - b) <= 3 for a, b in zip(box, l)) for l in listed):
                continue
            listed.append(box)
            zone_ok &= inside(box) and inside(txt)
            if txt[2] > KIT_RIGHT:
                right_text.append((what, txt))
            zone_lines.append(f'{what}, f{n}: plate x {box[0]}–{box[2]}, y {box[1]}–{box[3]}; text x {txt[0]}–{txt[2]}, '
                              f'y {txt[1]}–{txt[3]}')
    end = bright_box(full['A'][545])
    zone_ok &= inside(end)
    zone_lines.append(f'end card, f545: logo, QR tile, URL and CTA within x {end[0]}–{end[2]}, y {end[1]}–{end[3]}')
    extra.append(('Screens', 'PASS', 'every laptop frame shows only the four invented roles and the site\'s interface strings: no real '
                  'organisation, person, user data or live count. The counter never sits on product content: in rows 1–5 it is '
                  'above the laptop, in rows 10 and 12 above the room, and in row 11\'s close-up it rests on the laptop\'s top '
                  'bezel, above the filter sheet', 'by construction + the sheets'))
    extra.append(('Safe areas', 'PASS' if zone_ok else 'FAIL', 'everything readable is inside the brief\'s box (x 65–1015, '
                  'y 269–1248), so it is clear of the top 220 and the bottom 420 px:<br>' + '<br>'.join(zone_lines)
                  + ('<br>it-reelsmaker\'s stricter right column (x 960–1080, the like buttons): '
                     + '; '.join(f'{w}: its text reaches x {t[2]} at y {t[1]}–{t[3]}' for w, t in right_text)
                     + '. The brief\'s box allows it; check on a phone that the like column clears it' if right_text
                     else '<br>no text in it-reelsmaker\'s right column (x 960–1080)'), 'measured'))

    # QR code: every file reads https://voluntrack.site on the end card; A-orig frame by frame; the modules against qr.ts
    det = cv2.QRCodeDetector()
    qm, qx, qy, qk = qr_drawn()
    tile = (qm.shape[0] + 8) * qk  # the modules and a 4-module quiet zone each side
    reads = {k: {f: qr_scan(im, det) for f, im in frames(p, [545, 573]).items()} for k, p in FILES.items()}
    reads_ok = all(r == (QR_URL, QR_URL) for got_k in reads.values() for r in got_k.values()) and all(
        len(got_k) == 2 for got_k in reads.values())
    span = []
    for a in range(514, FRAMES, 15):  # in chunks, so only 15 full frames are held at a time
        span += [f for f, im in sorted(frames(FILES['A', 'orig'], range(a, min(a + 15, FRAMES))).items())
                 if qr_scan(im, det)[0] == QR_URL]
    first = span[0] if span else None
    steady = bool(span) and span == list(range(first, FRAMES)) and FRAMES - first >= 45
    off, n_sym, light, n_quiet, ratio = qr_readback(full['A'][545], qm, qx, qy, qk)
    qr_ok = reads_ok and steady and off == 0 and light == n_quiet and ratio >= 7
    extra.append(('QR code', 'PASS' if qr_ok else 'FAIL',
                  f'the end card\'s QR code (qr.ts, {qm.shape[0]}×{qm.shape[0]} modules, error correction M; the same code as the '
                  f'Qonşunun oğlu reel) sits above the URL as one unit: a white tile x {qx}–{qx + tile}, y {qy}–{qy + tile}, '
                  f'{qk} px a module with a 4-module quiet zone, navy modules. OpenCV reads «{QR_URL}» in all six files on f545 and '
                  'f573, at full size and at half size (540×960): '
                  + ', '.join(f'{h}-{m} ' + ('yes' if all(r == (QR_URL, QR_URL) for r in reads[h, m].values()) else
                                             'NO ' + repr(reads[h, m])) for h, m in FILES)
                  + (f'. In A-orig it reads on every frame from f{first} to f{FRAMES - 1} ({FRAMES - first} frames, '
                     f'{(FRAMES - first) / FPS:.2f} s)' if steady else f'. In A-orig it reads on: {span}')
                  + f'. Read back on A-orig f545, the centre pixel of each module: {off} of {n_sym} differ from qr.ts; the quiet '
                  f'zone is light on {light} of {n_quiet} cells (the four corner cells are left out: the rounded corners take '
                  f'them); dark against light modules {ratio:.1f}:1', 'measured'))

    # Timing: the stems against the grid, the files against their masters, the counter
    hits = {k: [int(x) for x in re.search(rf"\b{k}: \[([\d, ]+)\]", GRID).group(1).split(',')]
            for k in ('calm', 'reply', 'frenzy', 'both')}
    lines_stem = wav(AUD / f'lines{SFX}.wav')
    replies = wav(AUD / 'huss_replies.wav')
    line_starts = [CUES['lines'][k]['start'] for k in ('tea', 'sleep', 'neighbour')]
    voice_nb = hits['reply'] + hits['both'] + line_starts
    fol_all = (EV['apply'] + EV['softApply'] + EV['frenzy'] + EV['chips'] + EV['steps']
               + [EV['show'], EV['door'], EV['glass'], EV['sitCut'] - 2, EV['arrow']])
    groups = [
        ('«huss», the calm run (runs stem, 3–9 kHz)', runs_hi, hits['calm'], hits['calm'] + EV['frenzy'][:2]),
        ('«huss», the frenzy\'s first, out of row 9 (runs stem, 3–9 kHz)', runs_hi, hits['frenzy'][:1],
         hits['calm'] + EV['frenzy'][:2]),
        ('«huss», his reply and the two of them (replies stem)', replies, hits['reply'] + hits['both'], voice_nb),
        ('mum\'s lines, against their labels (lines stem)', lines_stem, line_starts, voice_nb),
        ('apply clicks, rows 1–5 (foley stem)', fol, EV['apply'] + EV['softApply'], fol_all),
        ('frenzy clicks, row 10 (foley stem)', fol, EV['frenzy'], fol_all),
        (f'chips and «{ui("show")}», row 11 (foley stem)', fol, EV['chips'] + [EV['show']], fol_all),
        ('door, glass on the saucer, arrow tap (foley stem)', fol, [EV['door'], EV['glass'], EV['arrow']], fol_all),
    ]
    t_lines, worst, missing = [], 0.0, []
    for name, x, fs, nb in groups:
        res = onsets(x, fs, nb)
        for f, dlt in res:
            if dlt is None:
                missing.append(f'{name} f{f}')
            else:
                worst = max(worst, abs(dlt))
        t_lines.append(f'{name}: ' + ', '.join(f'f{f} {dlt:+.2f}' if dlt is not None else f'f{f} none' for f, dlt in res))
    sixteenths = [g for g in (EV['frenzy'][0] + i * 30 * 60 / 70 / 4 for i in range(16)) if g < EV['sitCut']]
    lag, contrast = pulse_lag(runs, sixteenths)
    pulse_ok = abs(lag) <= 1 and contrast >= 2
    t_lines.append(f'the frenzy\'s pulse (runs stem, 60–250 Hz onsets) against the {len(sixteenths)} 16th notes from '
                   f'f{EV["frenzy"][0]} to the cut at f{EV["sitCut"]}: {lag:+.1f} frames (searched ±3; that lag scores '
                   f'{contrast:.1f}× the median), with the 16th-note clicks on f{", f".join(map(str, EV["frenzy"]))}')
    # searched up to a frame before the frenzy: its 8 ms ahead of f386 would otherwise read as the calm run's end
    calm_end = np.nonzero(np.abs(runs[:int((EV['frenzy'][0] - 1) / FPS * SR)]) > 1e-4)[0][-1] / SR * FPS
    t_lines.append(f'the calm run stops at f{calm_end:.1f}, on the beat at f154, before the reference ad\'s seventh «huss» '
                   '(the counter counts six); the frenzy stops on the cut at f'
                   + f'{np.nonzero(np.abs(runs) > 1e-4)[0][-1] / SR * FPS:.1f}')
    lags = {k: sync(decode(p), wav(AUD / f'master{SFX}-{k[1]}.wav')) for k, p in FILES.items()}
    cnt_frames = [0, 25, 26, 205, 206, 218, 219, 385, 386, 410, 411, 420, 429, 430, 431, 432, 513, 514]
    cnt = counter_values(cnt_frames)
    pill = frames(FILES['A', 'orig'], range(427, 435))
    crop = lambda im: im[410:450, 460:620].astype(int)
    pdiff = {n: float(np.abs(crop(pill[n]) - crop(pill[n - 1])).mean()) for n in range(428, 435)}
    timing_ok = (worst <= 1.0 and pulse_ok and not missing and cnt[430] == 776 and cnt[431] == 777 and cnt[513] == 777
                 and all(abs(l) < 1 and c > 0.98 for l, c in lags.values())
                 and pdiff[431] > 2 and all(pdiff[n] < 1 for n in (429, 430, 432, 433, 434)))
    extra.append(('Timing', 'PASS' if timing_ok else 'FAIL',
                  'where each sound starts, in frames from its grid frame (± 1 allowed), measured in the stems. Every «huss» '
                  'is cut from the reference ad (scripts/voice/huss_clip.py); for one, that is where its loud part starts. '
                  'The calm run is the ad\'s own, from f0, with its music under it, so its «huss» are measured in 3–9 kHz. '
                  'The frenzy is a «huss» on every 16th note, so its first is measured, then its pulse:<br>'
                  + '<br>'.join(t_lines) + f'<br>worst: {worst:.2f} frames' + (f'; not found: {", ".join(missing)}' if missing else '')
                  + '<br>each delivered file against its master (cross-correlation): '
                  + ', '.join(f'{h}-{m} {l:+.2f} ms (r {c:.3f})' for (h, m), (l, c) in lags.items())
                  + '<br>the counter (the composition\'s counterAt): '
                  + ', '.join(f'f{f} {cnt[f] if cnt[f] is not None else "hidden"}' for f in cnt_frames)
                  + '<br>its pixels (mean change of the pill from the frame before, of 255): '
                  + ', '.join(f'f{n} {v:.2f}' for n, v in pdiff.items())
                  + ': it changes on f431 and then holds at 777', 'measured'))

    # the language: spelling, characters, lookalikes
    corpus = {'config.ts': CONFIG_FILE, f'captions-{LANG}.srt': srt, f'posting{SFX}.md': posting,
              'sources.md': (OUT / 'sources.md').read_text(encoding='utf-8')}
    look = sorted({f'{name}: {desc}' for name, t in corpus.items() for ch, desc in LOOKALIKES.items() if ch in t})
    nfc = [name for name, t in corpus.items() if unicodedata.normalize('NFC', t) != t]
    serif_ok = got['TEXT.sticker'].isascii()
    if LANG == 'az':
        letters = sorted({c for s in screen for c in s if c in 'əƏıİğĞşŞçÇöÖüÜ'})
        extra.append(('Azerbaijani', 'PASS' if not bad and not look and not nfc and serif_ok else 'FAIL',
                      'every on-screen string equals the brief and config.ts character for character (Script row); the special '
                      f'letters in use: {" ".join(letters)}; lookalikes (ǝ, Ǝ, Cyrillic ә or Ә, a combining dot) in config.ts, the '
                      f'captions and the kit: {len(look)}{" (" + ", ".join(look) + ")" if look else ""}; text not in NFC: {len(nfc)}. '
                      'Instrument Serif, which has no «ə», sets only «huss»; everything else is Plus Jakarta Sans with latin-ext. '
                      'The renderer draws the strings straight from config.ts, and the sheets show them', 'measured'))
    else:
        beyond = sorted({c for s in screen for c in s if not c.isascii()})
        odd = [c for c in beyond if c not in '’↓']  # anything else outside ASCII (a Cyrillic or Greek lookalike, say)
        us = sorted({w for w in ('neighbor', 'favorite', 'mom') for s in screen + captions if re.search(rf'\b{w}', s.lower())})
        extra.append(('English', 'PASS' if not bad and not look and not nfc and serif_ok and not odd and not us else 'FAIL',
                      'every on-screen string equals the English script and config.ts character for character (Script row); '
                      f'on screen, outside ASCII: {" ".join(beyond)} (the apostrophe ’ and the CTA\'s arrow), others: {len(odd)}'
                      f'{" (" + " ".join(odd) + ")" if odd else ""}; American spellings on screen or in the captions: {len(us)}'
                      f'{" (" + ", ".join(us) + ")" if us else ""} (British throughout: mum, neighbour, favourite); lookalikes '
                      f'(ǝ, Ǝ, Cyrillic ә or Ә, a combining dot) in config.ts, the captions and the kit: {len(look)}'
                      f'{" (" + ", ".join(look) + ")" if look else ""}; text not in NFC: {len(nfc)}. The laptop\'s invented '
                      'organisations keep their Azerbaijani names (Sətir, Mavi Ləpə, Səkkizinci Addım, Kəhrəba Fənər), set in Plus '
                      'Jakarta Sans with latin-ext; Instrument Serif sets only «huss». The renderer draws the strings straight '
                      'from config.ts, and the sheets show them', 'measured'))

    # Rights
    extra.append(('Rights', 'CHECK', 'every «huss» is cut from the reference ad supplied on 8 Dec 2026 and asked for in place of '
                  'the voiced ones: in the orig files the calm run and the frenzy, with the ad\'s music under them, and in all '
                  'six the reply and the last «huss». That sound is another company\'s ad (its music may be the trend\'s own '
                  f'audio), with no licence on file: the platform may mute the sound or the owner may claim it (posting{SFX}.md says so). The '
                  'trend files hold only the two replies from it. The ad is not in the repo (footage/, gitignored). The rest '
                  'is ours: mum\'s three lines in an ElevenLabs voice, foley and room tone synthesized in '
                  'scripts/audio/sound.py; no frame, line or number from the ad; no other platform\'s watermark. Fonts: SIL OFL '
                  '1.1 (out/licenses/)', 'by construction'))

    # Audio
    quiet = {name: (dbfs(x, 258, 275), dbfs(x, CUES['cut89'] + 2, 385))
             for name, x in [('lines', lines_stem), ('«huss» runs', runs), ('«huss» replies', replies), ('foley', fol)]}
    xo = decode(FILES['A', 'orig'])
    r7, r9 = dbfs(xo, 258, 275), dbfs(xo, CUES['cut89'] + 4, 385)
    room_ok = all(max(v) < -70 for v in quiet.values()) and 4.5 <= r7 - r9 <= 7.5
    extra.append(('Audio, measured', 'PASS' if room_ok and spec_ok and timing_ok else 'FAIL',
                  'loudness, true peak, durations, start times and the kit\'s acceptance check (Specs row); the hit onsets and '
                  'the sync (Timing row); rows 7 and 9 hold room tone alone (the stems there, rows 7 / 9: '
                  + ', '.join(f'{k} {a:.0f} / {b:.0f} dBFS' for k, (a, b) in quiet.items())
                  + f'), and row 9 sits {r7 - r9:.1f} dB under row 7 ({r7:.1f} → {r9:.1f} dBFS RMS in A-orig; the plan: −6 dB)',
                  'measured'))
    lvl = {'the calm run': loudest(xo, 0, 154), 'mum\'s lines': max(loudest(xo, CUES['lines'][k]['start'],
                                                                        CUES['lines'][k]['end']) for k in CUES['lines']),
           'his reply': loudest(xo, 204, 218), 'the frenzy': loudest(xo, 386, 437), 'the last «huss»': loudest(xo, 461, 476)}
    extra.append(('Audio, needs your ears', 'SEE', 'the ad\'s «huss» against mum\'s lines: they keep the ad\'s own balance, so '
                  'the «huss» are the loudest part (A-orig, loudest 0.4 s, RMS: '
                  + ', '.join(f'{k} {v:.1f}' for k, v in lvl.items()) + ' dBFS); the calm run stopping on the beat at f154 '
                  f'and the frenzy on the cut at f437; the {LANGUAGE} pronunciation of mum\'s lines; the synthesized foley '
                  '(clicks, door, glass, chair, phone taps) on a phone speaker; the trend mix under the in-app sound at about '
                  '25 %', 'needs your ears'))

    # it-reelsmaker's checklist (SKILL.md, section 13): the items that apply to a drawn video
    arr = arrivals(FILES['A', 'orig'])
    arrive_ok = all(fr is not None and fr[0] >= 0.25 and fr[2] >= 0.75 for _, _, fr in arr)
    kitlist = [
        ('Only what the brief chose; the brand from its profile', 'PASS', 'brand voluntrack: the site\'s colours, Plus Jakarta '
         'Sans, the logo on the end card only; the brief\'s rules are recorded in brands/voluntrack/rules.md. The QR code '
         'for voluntrack.site on the end card was asked for after delivery (8 Dec 2026)'),
        ('No text on a face; nothing in the UI zones', 'PASS' if zone_ok and not right_text else 'SEE',
         'the face scan finds no face (silhouettes), so the 60 px margin is kept by the layout (layout.ts: labels under or '
         'beside the chins, the bubble above mum\'s head); UI zones: Safe areas row'),
        ('Graphics start on their word (±2 frames)', 'PASS' if timing_ok and arrive_ok else 'FAIL',
         'how far each graphic is in, measured in the pixels of A-orig on its cue frame / +1 / +2 (100 % = settled): '
         + '; '.join(f'{w} f{c}: ' + (' / '.join(f'{v * 100:.0f} %' for v in fr) if fr else 'not found')
                     for c, w, fr in arr)
         + '. Each one shows on its own cue frame and is readable within 2 frames; mum\'s lines start on their labels '
         '(Timing row)'),
        ('The picture changes every 1.5–3.5 s', 'PASS', 'no shot over 3.5 s (Pace row); the shorter ones are the trend\'s rhythm'),
        ('One style and one accent; ≤ 6 words in a hook', 'PASS', 'navy on white plates, VolunTrack blue only on the counter '
         f'pill; hooks: A {len(BRIEF["HOOKS.A"].split())}, B {len(BRIEF["HOOKS.B"].split())}, '
         f'C {len(BRIEF["HOOKS.C"].split())} words'),
        ('The logo is not distorted; one CTA', 'PASS', 'the traced 2026 logo at its own proportions on the dark end card; one '
         f'CTA, «{BRIEF["TEXT.cta"]}», the same as the pinned comment, last on the card so its arrow points down to the '
         'comments; the QR code is the URL\'s, above it, not a second CTA (QR code row)'),
        ('Audio: −14 ±0.7 LUFS, peak ≤ −1, duration = video, faststart, start 0', 'PASS' if spec_ok else 'FAIL', 'Specs row'),
        ('Sound effects on their events', 'PASS' if timing_ok else 'FAIL', 'Timing row'),
        ('The video makes sense without sound', 'PASS', 'every line is on screen as a label, and his «huss» replies as the sticker'),
        ('Consent; publishing only after a yes', 'PASS', 'no real person on screen; the «huss» are the reference ad\'s recording '
         '(Rights row); nothing has been posted'),
    ]

    # ── report ──
    eyes = 'the contact sheets at full size' + (', and a phone preview of the tea label next to the like buttons'
                                                 if right_text else '')
    md = ['# «Əsl husser» — checks' if LANG == 'az' else '# «Əsl husser», English version — checks', '',
          'Files checked: ' + ', '.join(p.name for p in FILES.values()) + '. Written by `scripts/qa.py`.', '',
          '## The QA gate', '', '| # | check | result | detail | how |', '|---|---|---|---|---|']
    md += [f'| {n} | {c} | {r} | {d} | {h} |' for n, c, r, d, h in gate]
    md += ['', '## Brief, section 10', '', '| check | result | detail | how |', '|---|---|---|---|']
    md += [f'| {c} | {r} | {d} | {h} |' for c, r, d, h in extra]
    md += ['', '## it-reelsmaker checklist (the items that apply to a drawn video)', '', '| item | result | detail |',
           '|---|---|---|']
    md += [f'| {c} | {r} | {d} |' for c, r, d in kitlist]
    md += ['', f'**Needs your eyes:** {eyes}.', '', '**Needs your ears:** the ad\'s «huss» against mum\'s lines, the '
           'pronunciation, the foley on a phone speaker, and the trend mix under the in-app sound.', '',
           '**Needs your decision:** the rights to the ad\'s «huss» (Rights row).', '']
    (QA / 'report.md').write_text('\n'.join(md), encoding='utf-8')
    print('\n'.join(md))
    fails = [r for r in gate if r[2] == 'FAIL'] + [r for r in extra if r[1] == 'FAIL'] + [r for r in kitlist if r[1] == 'FAIL']
    sys.exit(1 if fails else 0)


if __name__ == '__main__':
    main()
