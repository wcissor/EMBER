#!/usr/bin/env python3
"""Foley, room tone, the two mixes and the masters for «Əsl husser» (brief, section 8).

The video is drawn, so there is no set recording: every foley sound is synthesized here, one sound per event from the
script table, each placed by the start of its sound on its frame. Two click variants alternate in the frenzy. Room tone
runs under the scenes, −6 dB in row 9 (nothing else plays there), and fades down under the end card.

  build/audio/foley.wav, room.wav   stems (48 kHz stereo, float)
  build/audio/master-orig.wav       the «huss» runs + replies + mum's lines + foley + room tone → −14 LUFS integrated,
                                    true peak ≤ −1 dBTP
  build/audio/master-trend.wav      the replies + mum's lines + foley + room tone (no «huss» runs: the in-app sound brings
                                    them) at +0.8 dB, the gain delivered on 7 Dec, then the same true-peak limiter
  build/audio/levels.json           both masters measured with ffmpeg ebur128 (integrated LUFS, true peak)

The «huss» stems come from scripts/voice/huss_clip.py (cut from the reference ad), mum's lines from scripts/voice/place.py.
With --lang en, the English version: its cues (cues-en.json) and mum's English lines (lines-en.wav), written as
foley-en.wav, room-en.wav, master-en-orig.wav, master-en-trend.wav and levels-en.json. The «huss» stems are shared.

Usage: python3 scripts/audio/sound.py [--lang en]   (from the video folder)
"""
import argparse, json, subprocess, tempfile
import numpy as np
from pathlib import Path
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d
from scipy.signal import butter, sosfilt, resample_poly

ROOT = Path(__file__).resolve().parents[2]
A = ROOT / 'build' / 'audio'
_ap = argparse.ArgumentParser()
_ap.add_argument('--lang', choices=('az', 'en'), default='az')
LANG = _ap.parse_args().lang
SFX = '' if LANG == 'az' else f'-{LANG}'  # the Azerbaijani files keep their names
CUES = json.loads((ROOT / 'remotion' / 'src' / 'huss' / f'cues{SFX}.json').read_text())
SR = 48000
FPS = 30
FRAMES = 574
N = int(round(FRAMES / FPS * SR))

# ── the grid (the same arithmetic as remotion/src/huss/grid.ts, JS rounding) ──
BEAT = 30 * 60 / 70
jsround = lambda x: int(np.floor(x + 0.5))
APPLY = [0, 26, 51, 77, 103]  # rows 1–3: one click with each «huss»
SOFT_APPLY = [129, 206]  # the counter also ticks on these breaths (17, 18): quieter clicks
FRENZY = [jsround(386 + i * BEAT / 4) for i in range(4)]  # row 10: every 16th note
CHIPS = [jsround(411 + i * BEAT / 8) for i in range(7)]  # row 11: the 7 categories
SHOW = jsround(411 + 7 * BEAT / 8)  # «Nəticələri göstər»
DOOR = 133
STEPS = [140, 150, 160]
GLASS = CUES['glassDown']
ROW9 = (CUES['cut89'], 386)
SIT_CUT = 437
TAPS = (442, 460)
END = 514
ARROW = 532
TREND_GAIN = 0.8  # dB: the trend mix's gain as delivered on 7 Dec
t_ = lambda frame: frame / FPS


# ── helpers ──
def noise(n, seed):
    return np.random.default_rng(seed).standard_normal(n)


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, btype=kind, fs=SR, output='sos'), x)


def bp(x, lo, hi, order=2):
    return filt(x, 'band', [lo, hi], order)


def norm_peak(x, db):
    p = np.max(np.abs(x))
    return x if p == 0 else x / p * 10 ** (db / 20)


class Bus:
    def __init__(self):
        self.x = np.zeros((N, 2))

    def add(self, s, frame, pan=0.0, at_s=None):
        i = int(round((t_(frame) if at_s is None else at_s) * SR))
        if i >= N:
            return
        if i < 0:
            s = s[-i:]
            i = 0
        s = s[: N - i]
        self.x[i:i + len(s), 0] += s * np.cos((pan + 1) * np.pi / 4)
        self.x[i:i + len(s), 1] += s * np.sin((pan + 1) * np.pi / 4)


# ── the sounds ──
def click(variant=0):
    """A trackpad click: a short bright press with a little plastic body, then the softer release ~65 ms later.
    Two variants (pitch, brightness, release time) alternate in the frenzy."""
    pitch, bright, rel_at = [(1.0, 1.0, 0.066), (1.13, 1.25, 0.054)][variant]
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    tick = filt(noise(n, 11 + variant), 'high', 1700 * bright) * np.exp(-t / 0.0011)
    body = (np.sin(2 * np.pi * 980 * pitch * t) * np.exp(-t / 0.0055) * 0.32
            + np.sin(2 * np.pi * 2350 * pitch * t) * np.exp(-t / 0.0028) * 0.22)
    x = tick + body
    r0 = int(rel_at * SR)
    tr = t[: n - r0]
    x[r0:] += (filt(noise(n - r0, 21 + variant), 'high', 2600 * bright) * np.exp(-tr / 0.0007) * 0.35
               + np.sin(2 * np.pi * 1300 * pitch * tr) * np.exp(-tr / 0.003) * 0.08)
    return x


def creak(dur, f0, f1, res, seed):
    """Stick–slip creak: an impulse train with a wandering rate through a few resonances."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    wob = filt(noise(n, seed), 'low', 18)
    wob /= np.max(np.abs(wob)) + 1e-9
    rate = (f0 + (f1 - f0) * np.sin(np.pi * np.clip(t / dur, 0, 1))) * (1 + 0.18 * wob)
    ph = np.cumsum(rate) / SR
    imp = np.zeros(n)
    hits = np.nonzero(np.diff(np.floor(ph)) > 0)[0]
    imp[hits] = 0.6 + 0.4 * np.random.default_rng(seed + 1).random(len(hits))
    x = sum(bp(imp, fc * 0.88, fc * 1.12) * g for fc, g in res)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 0.7
    return x * env


def chair_creak():
    return creak(0.42, 38, 85, [(520, 1.0), (1150, 0.7), (2350, 0.3)], seed=31)


def door():
    """The latch (two metal ticks and a short ring), then the hinge's squeak as the leaf swings (~0.35 s)."""
    n = int(0.75 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for k, (at, g) in enumerate([(0.0, 1.0), (0.032, 0.7)]):
        i = int(at * SR)
        m = n - i
        tm = t[:m]
        x[i:] += (filt(noise(m, 40 + k), 'high', 2500) * np.exp(-tm / 0.0012) * g
                  + np.sin(2 * np.pi * 3150 * tm) * np.exp(-tm / 0.03) * 0.25 * g
                  + np.sin(2 * np.pi * 4710 * tm) * np.exp(-tm / 0.02) * 0.12 * g)
    sq = creak(0.36, 260, 420, [(900, 0.8), (1800, 1.0), (3300, 0.4)], seed=44) * 0.55
    i = int(0.07 * SR)
    x[i:i + len(sq)] += sq
    return x


def step(seed, g=1.0):
    """A slipper on the floor: a soft low thud and a short scuff."""
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    thud = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.035) + filt(noise(n, seed), 'low', 700) * np.exp(-t / 0.03) * 0.5
    scuff = bp(noise(n, seed + 1), 900, 4200) * np.exp(-t / 0.05) * np.minimum(1, t / 0.01) * 0.35
    return (thud + scuff) * g


def glass_tick(freq, seed, g=1.0, dec=0.05):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * t) * np.exp(-t / dec) + 0.5 * np.sin(2 * np.pi * freq * 1.47 * t) * np.exp(-t / (dec * 0.6))
            + filt(noise(n, seed), 'high', 4000) * np.exp(-t / 0.001) * 0.5) * g


def glass_on_saucer():
    """An armudu glass set on a ceramic saucer: a dull ceramic 'tok', a short glassy ring, a tiny settle tick."""
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    tok = (np.sin(2 * np.pi * 740 * t) * np.exp(-t / 0.012) * 0.8 + bp(noise(n, 51), 500, 2600) * np.exp(-t / 0.006) * 0.7)
    ring = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / d) * g for f, d, g in [(2870, 0.09, 0.35), (4160, 0.06, 0.22), (6230, 0.035, 0.12)])
    x = tok + ring
    i = int(0.045 * SR)
    tick = glass_tick(3400, 52, 0.18, 0.03)
    x[i:i + len(tick)] += tick[: n - i]
    return x


def chair_scrape():
    """A chair pulled over the floor and sat on: a juddering scrape (~0.45 s), then the seat taking her weight."""
    dur = 0.45
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    m = int(dur * SR)
    tm = t[:m]
    judder = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (22 + 9 * tm / dur) * tm))
    judder = filt(judder, 'low', 400)
    scrape = (bp(noise(m, 61), 350, 2600) * judder + bp(noise(m, 62), 2500, 5000) * judder * 0.25)
    scrape *= np.minimum(1, tm / 0.04) * np.minimum(1, (dur - tm) / 0.08)
    x = np.zeros(n)
    x[:m] += scrape
    i = int(0.5 * SR)  # the seat
    seat = np.sin(2 * np.pi * 64 * t[: n - i]) * np.exp(-t[: n - i] / 0.06) * 0.9
    sc = creak(0.22, 35, 60, [(420, 1.0), (1000, 0.5)], seed=64)
    x[i:] += seat
    x[i + int(0.03 * SR): i + int(0.03 * SR) + len(sc)] += sc * 0.35
    return x


def phone_tap(seed):
    """A fingertip on a phone screen: a tiny soft tick."""
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return (filt(noise(n, seed), 'high', 2200) * np.exp(-t / 0.0007) * 0.6
            + np.sin(2 * np.pi * (1650 + 120 * (seed % 5)) * t) * np.exp(-t / 0.0035) * 0.3)


def soft_tap():
    """The end card's soft tap as the arrow lands: a rounded, muted 'tock'."""
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    f = 560 * (1 - 0.25 * np.minimum(1, t / 0.03))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.035)
    return body + filt(noise(n, 71), 'band', [800, 3000]) * np.exp(-t / 0.002) * 0.25


def room_tone():
    """A quiet night room: a low rumble (the building, the fridge through the wall), a faint 100 Hz hum and air."""
    t = np.arange(N) / SR
    out = np.zeros((N, 2))
    brown = np.cumsum(noise(N, 81))
    brown = filt(brown - brown.mean(), 'high', 22)
    rumble = filt(brown, 'low', 160)
    rumble /= np.std(rumble)
    hum = np.sin(2 * np.pi * 100 * t) * 0.35 + np.sin(2 * np.pi * 200 * t) * 0.12
    for ch in range(2):
        air = filt(filt(noise(N, 90 + ch), 'low', 5000), 'high', 180)
        air /= np.std(air)
        out[:, ch] = rumble * 10 ** (-50 / 20) + hum * 10 ** (-62 / 20) + air * 10 ** (-60 / 20)
    # −6 dB in row 9; fades down (−15 dB) under the end card; 20 ms fade-in at f0
    g = np.ones(N)
    i0, i1 = int(t_(ROW9[0]) * SR), int(t_(ROW9[1]) * SR)
    g[i0:i1] = 10 ** (-6 / 20)
    e = int(t_(END) * SR)
    g[e:] = 10 ** (-15 / 20)
    k = int(0.05 * SR)
    g = np.convolve(np.pad(g, (k, k), mode='edge'), np.ones(k) / k, mode='same')[k:-k]
    g[: int(0.02 * SR)] *= np.linspace(0, 1, int(0.02 * SR))
    return out * g[:, None]


def foley():
    bus = Bus()
    # clicks: rows 1–3 with each «huss» (POV: the right hand, a little right of centre)
    for k, fr in enumerate(APPLY):
        bus.add(norm_peak(click(k % 2), -17), fr, pan=0.15)
    for fr in SOFT_APPLY:
        bus.add(norm_peak(click(0), -26), fr, pan=-0.1)
    # row 3: the chair creaks under the bouncing leg
    bus.add(norm_peak(chair_creak(), -27), 90, pan=0.1)
    # row 4: the door (right of frame), her steps toward him, the tray's glass rattling a little
    bus.add(norm_peak(door(), -22), DOOR, pan=0.3)
    for k, fr in enumerate(STEPS):
        bus.add(norm_peak(step(100 + k), -30 + 2 * k), fr, pan=0.28 - 0.06 * k)
    for k, fr in enumerate([143, 153, 163]):
        bus.add(norm_peak(glass_tick(3900 + 230 * k, 120 + k, dec=0.03), -38), fr, pan=0.25)
    # row 5: the glass meets the saucer
    bus.add(norm_peak(glass_on_saucer(), -16), GLASS, pan=0.12)
    # row 10: a click on every 16th note, two variants alternating
    for k, fr in enumerate(FRENZY):
        bus.add(norm_peak(click(k % 2), -16), fr, pan=-0.1)
    # row 11: the 7 categories, then «Nəticələri göstər»
    for k, fr in enumerate(CHIPS + [SHOW]):
        bus.add(norm_peak(click(k % 2), -16.5), fr, pan=0.15)
    # row 12: the chair scrape at the cut (mid-sit), then her thumbs on the phone
    bus.add(norm_peak(chair_scrape(), -20), SIT_CUT - 2, pan=0.22)
    rng = np.random.default_rng(5)
    t = t_(TAPS[0])
    k = 0
    while t < t_(TAPS[1]):
        bus.add(norm_peak(phone_tap(200 + k), -33 - 3 * rng.random()), 0, pan=0.25, at_s=t)
        t += (1.2 + 1.1 * rng.random()) / FPS
        k += 1
    # row 13: one soft tap as the arrow lands
    bus.add(norm_peak(soft_tap(), -21), ARROW)
    return bus.x


# ── mixing, mastering, measuring ──
def load_mono(name):
    """A mono stem (int16 from place.py, float from huss_clip.py) in the centre: the same signal in both channels."""
    sr, x = wavfile.read(A / f'{name}.wav')
    assert sr == SR and x.ndim == 1, (name, sr, x.shape)
    x = x.astype(np.float64) / (32768 if x.dtype == np.int16 else 1)
    assert len(x) == N, (name, len(x), N)
    return np.stack([x, x], axis=1)


def measure(x):
    """Integrated loudness (LUFS) and true peak (dBTP) with ffmpeg's ebur128 (4× oversampled peak)."""
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        wavfile.write(f.name, SR, x.astype(np.float32))
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', f.name, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                           capture_output=True, text=True)
    s = r.stderr[r.stderr.rfind('Summary:'):]
    lufs = float(s.split('I:')[1].split('LUFS')[0])
    tp = float(s.split('Peak:')[1].split('dBFS')[0])
    return lufs, tp


def limit(x, ceiling_db=-1.5, look=0.003, release=0.08):
    """A look-ahead peak limiter whose detector reads a 4× oversampled copy, so the ceiling holds for true peak."""
    up = resample_poly(x, 4, 1, axis=0)
    pk = np.max(np.abs(up), axis=1)
    pk = pk[: len(pk) // 4 * 4].reshape(-1, 4).max(axis=1)  # the highest inter-sample peak per 48 kHz sample
    need = np.minimum(1.0, 10 ** (ceiling_db / 20) / np.maximum(pk, 1e-12))
    L = max(1, int(look * SR))
    g = minimum_filter1d(need, size=2 * L + 1)  # the dip opens L samples before each peak
    g = np.minimum(np.convolve(g, np.ones(L) / L, mode='same'), need)  # a smooth attack ramp, never above the need
    a = np.exp(-1 / (release * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        v = g[i]
        cur = v if v < cur else a * cur + (1 - a) * v
        out[i] = cur
    gu = np.repeat(out, 4)
    gu = np.pad(gu, (0, len(up) - len(gu)), constant_values=1.0)
    return resample_poly(up * gu[:, None], 1, 4, axis=0)[: len(x)]


def master(x, target=-14.0, tp_max=-1.0):
    """Gain to the target, limit for true peak, re-measure and correct (two passes)."""
    gain = 0.0
    for _ in range(3):
        y = limit(x * 10 ** (gain / 20))
        lufs, tp = measure(y)
        if abs(lufs - target) < 0.15 and tp <= tp_max:
            break
        gain += target - lufs
    return y, gain, lufs, tp


def write(name, x):
    wavfile.write(A / f'{name}.wav', SR, x.astype(np.float32))


def main():
    fol = foley()
    room = room_tone()
    write(f'foley{SFX}', fol)
    write(f'room{SFX}', room)
    runs = load_mono('huss_runs')
    replies = load_mono('huss_replies')
    lines = load_mono(f'lines{SFX}')
    # row 9 carries only the room tone: make sure nothing else rings into it
    i0, i1 = int(t_(ROW9[0]) * SR), int(t_(ROW9[1]) * SR)
    for s in (fol, runs, replies, lines):
        # (the frenzy's first «huss» leads its frame by 8 ms: the ad's silence ahead of its attack)
        assert np.max(np.abs(s[i0 + int(0.12 * SR):i1 - int(0.01 * SR)])) < 10 ** (-60 / 20), 'something plays in row 9'
    orig = runs + replies + lines + fol + room
    trend = replies + lines + fol + room
    m_orig, gain, lufs_o, tp_o = master(orig)
    # the trend mix: the gain delivered on 7 Dec (that orig mix's gain, 3 dB down). The «huss» runs now set the orig
    # gain, and the trend mix has none of them, so its gain stays put: its files change only in the two replies.
    m_trend = limit(trend * 10 ** (TREND_GAIN / 20))
    lufs_t, tp_t = measure(m_trend)
    write(f'master{SFX}-orig', m_orig)
    write(f'master{SFX}-trend', m_trend)
    rep = {
        'orig': {'integrated_lufs': lufs_o, 'true_peak_dbtp': tp_o, 'gain_db': round(gain, 2)},
        'trend': {'integrated_lufs': lufs_t, 'true_peak_dbtp': tp_t, 'gain_db': TREND_GAIN},
        'samples': N, 'seconds': N / SR,
        'events': {'apply': APPLY, 'softApply': SOFT_APPLY, 'frenzy': FRENZY, 'chips': CHIPS, 'show': SHOW, 'door': DOOR,
                   'steps': STEPS, 'glass': GLASS, 'sitCut': SIT_CUT, 'taps': list(TAPS), 'arrow': ARROW, 'row9': list(ROW9)},
    }
    (A / f'levels{SFX}.json').write_text(json.dumps(rep, indent=2) + '\n')
    print(json.dumps(rep, indent=2))


if __name__ == '__main__':
    main()
