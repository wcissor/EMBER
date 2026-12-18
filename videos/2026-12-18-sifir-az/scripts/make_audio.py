#!/usr/bin/env python3
"""«Sıfır»: the whole soundtrack of the skit, made in code.

Reads build/cues-<hook>.json (the beats with their voice lines and the frames where something on screen makes a
sound, written by remotion/scripts/cues.mjs from the same timing the shots draw) and the voice takes in build/voice/.
Writes build/audio/<hook>/:
  mix.wav      voices, the office, foley and a small score; -14 LUFS integrated, true peak under -1 dBTP
  nomusic.wav  the same without the score, at the same gains (for adding a sound in the app)
  report.json  loudness, true peak, limiter work, each beat's level and every placed cue
Nothing comes from outside: the room, the clock, the foley and the instruments are synthesised here. The basic
tools (filters, the synthetic reverb, the BS.1770 meter, the limiter) are the ones written for the earlier films in
this repository. A take missing from build/voice/ is left out with a warning, so the sound can be drafted before
the voices exist.

Usage: python3 scripts/make_audio.py [A]
"""
import json
import os
import sys

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..'))
HOOK = (sys.argv[1] if len(sys.argv) > 1 else 'A').upper()
with open(os.path.join(ROOT, 'build', f'cues-{HOOK}.json')) as fh:
    CUES = json.load(fh)
with open(os.path.join(ROOT, 'remotion', 'src', 'timeline.json')) as fh:
    LINES = json.load(fh)['lines']
OUT = os.path.join(ROOT, 'build', 'audio', HOOK)

FPS = CUES['fps']
END = CUES['frames']
N = END * SR // FPS
TAIL = 3 * SR
BEATS = {b['shot']: b for b in CUES['beats']}

TARGET_LUFS = -14.0
CEILING_DBTP = -1.8  # 0.8 dB under -1 dBTP, room for the AAC encode
VOICE_LUFS = -20.0  # every line is set to this before the master lifts the whole mix to -14
VOICE_PEAK_OVER = 10.5  # dB a line's true peak may sit over its loudness
FX_PEAK_DBTP = -15.5  # foley bus peak ceiling before the master gain
TEMPO_FR = 18.0  # one beat of the score: 100 BPM at 30 fps
ROLL_R = 0.031  # radius of the paper zero, as in remotion/src/shots/times.ts


def rng(seed):
    return np.random.default_rng(seed)


# ---------------------------------------------------------------------------------------------------------------
# Basics


def smp(frame):
    return int(round(frame * SR / FPS))


def gain(db):
    return 10.0 ** (np.asarray(db, dtype=float) / 20.0)


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def taxis(n):
    return np.arange(n) / SR


def stereo(y, pan=0.0):
    th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(th), y * np.sin(th)], axis=1) * np.sqrt(2)


def fade(y, a=0.002, r=0.01):
    n = len(y)
    e = np.ones(n)
    na, nr = min(int(a * SR), n // 2), min(int(r * SR), n // 2)
    if na:
        e[:na] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, na))
    if nr:
        e[n - nr:] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, nr))
    return y * (e if y.ndim == 1 else e[:, None])


def peak1(y):
    return y / (np.max(np.abs(y)) + 1e-12)


def filt(x, kind, f, order=2):
    return signal.sosfilt(signal.butter(order, f, btype=kind, fs=SR, output='sos'), x, axis=0)


def arch(n, peak=0.3, up=2.0, down=1.6):
    t = np.linspace(0, 1, n)
    return np.where(t < peak, (t / peak) ** up, ((1 - t) / (1 - peak)) ** down)


def band_glide(n, centres, r, width_oct=0.7):
    """Noise through a band-pass whose centre follows `centres` (Hz, spread over the length), shaped in the STFT."""
    x = r.standard_normal(n + 2048)
    f, t, z = signal.stft(x, SR, nperseg=1024, noverlap=768)
    fc = np.interp(np.clip(t / (n / SR), 0, 1), np.linspace(0, 1, len(centres)), np.log2(centres))
    lf = np.log2(np.maximum(f, 20.0))[:, None]
    g = np.exp(-0.5 * ((lf - fc[None, :]) / (width_oct / 2)) ** 2)
    _, y = signal.istft(z * g, SR, nperseg=1024, noverlap=768)
    return peak1(y[:n])


def whoosh(dur, f0, f1, r, peak=0.4, width=0.8, up=2.0, down=1.6):
    n = int(dur * SR)
    return band_glide(n, [f0, f1], r, width) * arch(n, peak, up, down)


def smooth_noise(n, rate, r):
    """Slow random wobble (about `rate` Hz), -1…1."""
    k = max(4, int(n / SR * rate) + 4)
    pts = r.uniform(-1, 1, k)
    return np.interp(np.linspace(0, k - 3, n), np.arange(k), pts)


def mix_down(*parts):
    n = max(len(p) for _, p in parts)
    y = np.zeros(n)
    for a, p in parts:
        y[:len(p)] += a * p
    return peak1(y)


# ---------------------------------------------------------------------------------------------------------------
# Rooms: a synthetic stereo reverb (decaying band-limited noise; the highs die first)


def make_ir(rt60, length, predelay, seed):
    r = rng(seed)
    n = int(length * SR)
    t = taxis(n)
    ir = np.zeros((n, 2))
    for ch in range(2):
        w = r.standard_normal(n)
        for lo, hi, k in ((150, 600, 1.1), (600, 2500, 1.0), (2500, 7000, 0.62), (7000, 16000, 0.32)):
            ir[:, ch] += filt(w, 'bandpass', [lo, hi]) * np.exp(-6.91 * t / (rt60 * k))
    na = int(0.004 * SR)
    ir[:na] *= np.linspace(0, 1, na)[:, None]
    ir = np.concatenate([np.zeros((int(predelay * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum(axis=0).mean())


def reverb(x, ir):
    mid = x.mean(axis=1) if x.ndim == 2 else x
    return np.stack([signal.fftconvolve(mid, ir[:, ch])[:len(mid) + len(ir)] for ch in range(2)], axis=1)


# ---------------------------------------------------------------------------------------------------------------
# Measuring (ITU-R BS.1770 / EBU R128)


def k_weight(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)


def lufs(power):
    return float(-0.691 + 10 * np.log10(power + 1e-15))


def kpow(x):
    return np.concatenate([[0.0], np.cumsum((k_weight(x) ** 2).sum(axis=1))])


def loudest(st, win):
    c = kpow(st)
    n = len(st)
    w = min(int(win * SR), n)
    starts = np.arange(0, max(1, n - w + 1), SR // 200)
    vals = (c[starts + w] - c[starts]) / w
    return lufs(vals.max())


def integrated(x):
    c = kpow(x)
    w, h = int(0.4 * SR), int(0.1 * SR)
    st = np.arange(0, len(x) - w + 1, h)
    lb = -0.691 + 10 * np.log10((c[st + w] - c[st]) / w + 1e-15)
    ms = 10 ** ((lb + 0.691) / 10)
    g = lb > -70
    if not g.any():
        return -70.0
    g &= lb > -0.691 + 10 * np.log10(ms[g].mean()) - 10
    return float(-0.691 + 10 * np.log10(ms[g].mean()))


def short_term_max(x, win=3.0):
    c = kpow(x)
    w, h = int(win * SR), int(0.1 * SR)
    st = np.arange(0, max(1, len(x) - w + 1), h)
    return lufs(((c[st + w] - c[st]) / w).max()) if len(x) > w else integrated(x)


def true_peak(x):
    return float(20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-15))


class Bus:
    """A stereo track the length of the film (plus room for tails). `put` places a sound by its level: its loudest
    0.1 s (clicks, knocks) or 0.4 s (anything longer) is set to `lu` LUFS on the pre-master scale, where every
    voice line sits at VOICE_LUFS."""

    def __init__(self, name):
        self.name = name
        self.x = np.zeros((N + TAIL, 2))
        self.log = []

    def put(self, sig, frame, lu, pan=0.0, label=None):
        st = sig if sig.ndim == 2 else stereo(sig, pan)
        win = 0.1 if len(st) < 0.15 * SR else 0.4
        g = lu - loudest(st, win)
        self.add(st * gain(g), frame)
        if label:
            self.log.append({'frame': round(float(frame), 1), 'cue': label, 'lu': lu})

    def add(self, st, frame):
        at = smp(frame)
        if st.ndim == 1:
            st = stereo(st)
        s0, k0 = max(0, at), max(0, -at)
        k1 = min(len(st), len(self.x) - at)
        if k1 > k0:
            self.x[s0:at + k1] += st[k0:k1]


def duck_curve(v, depth_db, attack=0.03, release=0.35):
    """Gain curve that dips by `depth_db` while anyone speaks (from the voice bus's envelope)."""
    e = np.sqrt(np.maximum(0.0, uniform_filter1d((v ** 2).sum(axis=1), int(0.04 * SR))))
    on = np.clip(e / (gain(VOICE_LUFS - 14) + 1e-9), 0, 1)
    # one-pole follower with separate attack and release, run on a decimated envelope for speed
    dec = 48
    o = on[::dec]
    a_up, a_dn = np.exp(-dec / (attack * SR)), np.exp(-dec / (release * SR))
    s = np.zeros_like(o)
    prev = 0.0
    for i, val in enumerate(o):
        prev = val + (prev - val) * (a_up if val > prev else a_dn)
        s[i] = prev
    s = np.interp(np.arange(len(v)), np.arange(len(s)) * dec, s)
    return gain(-depth_db * s)


def brown(n, r):
    y = np.cumsum(r.standard_normal(n))
    return peak1(filt(y, 'highpass', 25))


def clock_tick(r, hi):
    """A wall clock: a dry escapement tick, the tock a little lower and rounder."""
    n = int(0.05 * SR)
    t = taxis(n)
    f = 3300 if hi else 2650
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.0028)
    y += 0.5 * np.sin(2 * np.pi * f * 1.62 * t) * np.exp(-t / 0.0015)
    nc = int(0.0015 * SR)
    y[:nc] += 0.6 * filt(r.standard_normal(nc), 'highpass', 4000) * np.linspace(1, 0, nc)
    y += 0.35 * np.sin(2 * np.pi * (900 if hi else 760) * t) * np.exp(-t / 0.006)
    return fade(peak1(y), a=0.0002, r=0.01)


OFFICE = make_ir(rt60=0.5, length=0.8, predelay=0.006, seed=41)  # a small office: parquet, plaster, a window
CORRIDOR = make_ir(rt60=1.3, length=2.0, predelay=0.02, seed=42)  # the bare corridor outside the door
SCORE_ROOM = make_ir(rt60=1.1, length=1.8, predelay=0.012, seed=32)


def cues(kind):
    return [c for c in CUES['cues'] if c['kind'] == kind]


def t_of(kind):
    return [c['t'] for c in cues(kind)]


def start(shot):
    return BEATS[shot]['start']


def stop(shot):
    return BEATS[shot]['start'] + BEATS[shot]['dur']


END_START = start('end')
MUSIC_STOP = t_of('musicStop')[0]
RESULT = t_of('result')[0]
CUT_BOSS = t_of('cutBoss')[0]


# ---------------------------------------------------------------------------------------------------------------
# Voices


def voice_bus():
    """Each line where the film places it, all at one loudness, with a little of the office round the two in the
    room. The closing line over the end card stays dry. A take not made yet is skipped (noted in the report)."""
    dry = np.zeros((N + TAIL, 2))
    room = np.zeros((N + TAIL, 2))
    placed, missing = [], []
    for b in CUES['beats']:
        for ln in b['lines']:
            lid = ln['id']
            path = os.path.join(ROOT, 'build', 'voice', f'{lid}.wav')
            if not os.path.exists(path):
                missing.append(lid)
                continue
            sr, x = wavfile.read(path)
            assert sr == SR
            y = phase_rotate(filt(x.astype(np.float64) / 32768.0, 'highpass', 85))
            st = stereo(y)
            target = VOICE_LUFS
            st = compressor(st, ratio=3.0, over_db=2.0, knee_db=6.0, attack_ms=2.0, release_ms=60.0)
            st *= gain(target - integrated(st))
            for _ in range(8):  # limit, make the loudness back up, again, until the loudness stops moving
                lim, _ = limiter(st, target + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
                lost = integrated(st) - integrated(lim)
                st = lim * gain(target - integrated(lim))
                if lost < 0.05:
                    break
            st, _ = limiter(st, target + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
            frame = b['start'] + ln['at']
            at = smp(frame)
            k = min(len(st), len(dry) - at)
            dry[at:at + k] += st[:k]
            if LINES[lid]['speaker'] != 'nar':
                room[at:at + k] += st[:k]
            placed.append({'id': lid, 'frame': frame, 'speaker': LINES[lid]['speaker'], 'seconds': round(len(y) / SR, 2)})
    if missing:
        print('warning: no take yet for', ', '.join(missing), file=sys.stderr)
    wet = reverb(room, OFFICE)[:len(dry)] * gain(-16)
    bus, _ = limiter(dry + wet, VOICE_LUFS + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
    return bus, placed, missing


# ---------------------------------------------------------------------------------------------------------------
# The office: room tone, the wall clock, the city behind the window


def ambience():
    """Under every interview shot: the office's air and the faint city behind the window, and the wall clock, which
    comes forward in the silence after "Mütləqdir?" and while the page loads. Under the end card the air stays, 8 dB
    lower, so the no-music file never drops to digital silence; it fades out on the last frame."""
    amb = Bus('ambience')
    r = rng(5)
    n = smp(END)
    t = taxis(n)
    air = filt(r.standard_normal(n), 'bandpass', [180, 2600]) * (0.85 + 0.15 * smooth_noise(n, 0.4, r))
    hum = 0.12 * np.sin(2 * np.pi * 100 * t) + 0.05 * np.sin(2 * np.pi * 200 * t)  # the ceiling lights, barely
    city = filt(brown(n, r), 'lowpass', 420) * (0.8 + 0.2 * smooth_noise(n, 0.15, r))
    tone = np.stack([air * 0.9 + city + hum * 0.4, air + city * 0.9 + hum * 0.4], axis=1)
    card = np.interp(np.arange(n), [smp(END_START) + int(0.3 * SR), smp(END_START) + int(0.7 * SR)], [1.0, gain(-8.0)])
    tone *= card[:, None]
    nf = int(0.5 * SR)
    tone[-nf:] *= np.linspace(1, 0, nf)[:, None]
    g = loudest(tone, 0.4)
    amb.add(tone * gain(-47.0 - g), 0)
    amb.log.append({'frame': 0, 'cue': 'room tone', 'lu': -47.0})
    # the clock on the wall: one tick a second, tick and tock; louder where nobody speaks and nothing moves
    quiet = [(start('sweat'), start('check') + 20), (RESULT + 2, start('excuse') + 2)]
    f, k = 12.0, 0
    while f < END_START - 4:
        lu = -36.0 if any(a <= f < b for a, b in quiet) else -43.0
        amb.put(clock_tick(rng(300 + k), k % 2 == 0), f, lu, pan=0.35)
        f += FPS
        k += 1
    return amb


# ---------------------------------------------------------------------------------------------------------------
# Foley


def creak(dur, r):
    """A door hinge: stick-slip pulses at a wandering rate (60-170 per second) ringing the door's wooden body."""
    n = int(dur * SR)
    rate = 95 + 55 * smooth_noise(n, 6, r) + 20 * np.linspace(-1, 1, n)
    ph = np.cumsum(rate / SR)
    pulses = np.zeros(n)
    idx = np.flatnonzero(np.diff(np.floor(ph)) > 0)
    pulses[idx] = r.uniform(0.6, 1.0, len(idx))
    y = np.zeros(n)
    for f, q, a in ((640, 9, 1.0), (1180, 10, 0.8), (2350, 12, 0.45), (3900, 14, 0.2)):
        b, aa = signal.iirpeak(f, q, fs=SR)
        y += a * signal.lfilter(b, aa, pulses)
    y *= arch(n, 0.35, 1.2, 1.0)
    return fade(peak1(y), a=0.01, r=0.03)


def cloth(dur, r, lo=700, hi=5000, flaps=1):
    """Fabric moving: a rustle with one or more small flaps in it."""
    n = int(dur * SR)
    y = filt(r.standard_normal(n), 'bandpass', [lo, hi])
    env = np.zeros(n)
    for k in range(flaps):
        c = (k + 0.6) / (flaps + 0.2)
        env += np.exp(-0.5 * ((np.linspace(0, 1, n) - c) / (0.16 / flaps)) ** 2)
    env *= 0.75 + 0.25 * smooth_noise(n, 30, r)
    return fade(peak1(y * env), a=0.01, r=0.03)


def plastic_click(r, f=4300):
    """Sunglasses arms or a cap: two quick hard plastic ticks."""
    n = int(0.06 * SR)
    t = taxis(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.0016)
    d = int(0.006 * SR)
    y[d:] += 0.8 * np.sin(2 * np.pi * f * 0.72 * t[:-d]) * np.exp(-t[:-d] / 0.0018)
    nc = int(0.001 * SR)
    y[:nc] += 0.5 * r.standard_normal(nc)
    return fade(peak1(y), a=0.0002, r=0.01)


def thump(f0, f1, tau, r, length=None, air=0.0):
    n = int((length or tau * 6) * SR)
    t = taxis(n)
    f = f1 + (f0 - f1) * np.exp(-t / (tau * 0.3))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)
    if air:
        y += air * peak1(filt(r.standard_normal(n), 'lowpass', 900)) * np.exp(-t / (tau * 0.5))
    return fade(peak1(y), a=0.002, r=0.02)


def crinkle(dur, r, density=900, lo=1800, hi=9000, decay=0.5):
    """Thin plastic (a bottle, a bin bag): a shower of tiny crackles, thinning out as it settles."""
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    rate = density * np.exp(-t / decay)
    hits = r.random(n) < rate / SR
    imp = np.zeros(n)
    imp[hits] = r.uniform(0.2, 1.0, hits.sum()) * np.sign(r.standard_normal(hits.sum()))
    y = filt(signal.lfilter([1.0], [1.0, -0.6], imp), 'bandpass', [lo, hi])
    y += 0.15 * filt(r.standard_normal(n), 'bandpass', [lo, hi]) * np.exp(-t / decay)
    return fade(peak1(y), a=0.002, r=0.03)


def pop_open(r):
    """A screen opening out of the phone: a small airy rise that ends in a soft round pop."""
    sw = whoosh(0.36, 600, 2400, r, peak=0.75, width=0.9, up=1.6, down=3.0)
    n = len(sw)
    t = taxis(int(0.08 * SR))
    f = 520 + 380 * (1 - np.exp(-t / 0.01))
    blip = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.018)
    out = 0.7 * sw
    a = int(0.3 * SR)
    out[a:a + len(blip)] += 0.55 * blip[:n - a]
    return fade(peak1(out), a=0.003, r=0.02)


def tok(f, r, tau=0.03):
    """A light wooden tick, for cards landing on the screen."""
    n = int(max(0.06, tau * 6) * SR)
    t = taxis(n)
    fr = f * (1 + 0.05 * np.exp(-t / 0.006))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / tau)
    y += 0.2 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (tau * 0.4))
    nb = int(0.002 * SR)
    y[:nb] += 0.3 * filt(r.standard_normal(nb), 'highpass', 3000) * np.linspace(1, 0, nb)
    return fade(peak1(y), a=0.0005, r=0.008)


def paper_rustle(dur, r):
    """A sheet of paper handled: a crisp crackle under a soft swish."""
    sw = whoosh(dur, 1200, 3200, r, peak=0.4, width=1.1)
    cr = crinkle(dur, r, density=500, lo=1800, hi=8000, decay=dur * 0.8)
    return fade(peak1(0.7 * sw + 0.5 * cr[:len(sw)]), a=0.004, r=0.03)


def paper_slap(r):
    """A sheet dropped flat on a wooden desk: a padded knock and the slap of the paper's air."""
    n = int(0.16 * SR)
    t = taxis(n)
    knock = thump(160, 95, 0.022, r, length=0.16)
    slap = filt(r.standard_normal(n), 'bandpass', [700, 5000]) * np.exp(-t / 0.012)
    return fade(peak1(0.8 * knock + 0.7 * peak1(slap)), a=0.0005, r=0.02)


def chair_creak(r):
    """A wooden office chair taking a weight that leans back: a short, high stick-slip creak."""
    n = int(0.42 * SR)
    rate = 150 + 70 * smooth_noise(n, 9, r) + 60 * np.linspace(-1, 1, n)
    ph = np.cumsum(rate / SR)
    pulses = np.zeros(n)
    idx = np.flatnonzero(np.diff(np.floor(ph)) > 0)
    pulses[idx] = r.uniform(0.6, 1.0, len(idx))
    y = np.zeros(n)
    for f, q, a in ((880, 10, 1.0), (1560, 12, 0.7), (2900, 14, 0.35)):
        b, aa = signal.iirpeak(f, q, fs=SR)
        y += a * signal.lfilter(b, aa, pulses)
    y *= arch(n, 0.3, 1.2, 1.3)
    return fade(peak1(y), a=0.008, r=0.03)


def plip(r):
    """The cartoon sweat drop: a small bright blip that bends up."""
    n = int(0.09 * SR)
    t = taxis(n)
    f = 1100 + 1500 * (1 - np.exp(-t / 0.02))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.025)
    return fade(peak1(y), a=0.001, r=0.02)


def gulp(r):
    """A dry swallow: a soft click in the throat, then a low, closed 'glk' that falls."""
    n = int(0.24 * SR)
    t = taxis(n)
    click = filt(r.standard_normal(n), 'bandpass', [1500, 4500]) * np.exp(-t / 0.004)
    d = int(0.05 * SR)
    f = 210 * np.exp(-t[:n - d] / 0.12) + 95
    body = np.zeros(n)
    body[d:] = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t[:n - d] / 0.05) * np.minimum(1, t[:n - d] / 0.008)
    body = filt(body + 0.3 * filt(r.standard_normal(n), 'lowpass', 500) * (body != 0), 'lowpass', 900)
    return fade(peak1(0.35 * peak1(click) + peak1(body)), a=0.001, r=0.03)


def glass_tap(r, f=2300, tau=0.007):
    """A fingertip on a phone screen: a tiny dull tick."""
    n = int(0.05 * SR)
    t = taxis(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / tau) + 0.5 * filt(r.standard_normal(n), 'bandpass', [1200, 5000]) * np.exp(-t / 0.003)
    return fade(peak1(y), a=0.0003, r=0.008)


def scratch(r):
    """Fingernails through short hair: a dry, quick scrub."""
    n = int(0.16 * SR)
    y = filt(r.standard_normal(n), 'bandpass', [2200, 9000]) * arch(n, 0.45, 1.4, 1.2)
    y *= 0.7 + 0.3 * np.abs(np.sin(2 * np.pi * 38 * taxis(n)))
    return fade(peak1(y), a=0.004, r=0.02)


def tape_peel(dur, r):
    """Clear tape pulled off paper: a dense crackle whose pitch climbs as it comes away faster."""
    n = int(dur * SR)
    tt = np.linspace(0, 1, n)
    rate = 1200 + 3200 * tt ** 1.5
    hits = r.random(n) < rate / SR
    imp = np.zeros(n)
    imp[hits] = r.uniform(0.3, 1.0, hits.sum()) * np.sign(r.standard_normal(hits.sum()))
    y = band_glide(n, [2200, 5200], r, 1.0) * 0.25 + filt(signal.lfilter([1.0], [1.0, -0.4], imp), 'bandpass', [1800, 9500])
    y *= np.minimum(1, tt / 0.15) * (0.7 + 0.3 * tt)
    return fade(peak1(y), a=0.003, r=0.012)


def flick(r):
    """The paper zero letting go: a light snap and a breath of air."""
    sn = tok(2900, r, tau=0.006)
    sw = whoosh(0.14, 1500, 3800, r, peak=0.2, width=0.9)
    out = np.zeros(max(len(sn), len(sw)))
    out[:len(sn)] += sn
    out[:len(sw)] += 0.45 * sw
    return fade(peak1(out), a=0.0005, r=0.02)


def ring_tick(r, f=1650, tau=0.01):
    """The stiff paper ring touching the parquet."""
    n = int(0.06 * SR)
    t = taxis(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / tau) + 0.6 * filt(r.standard_normal(n), 'bandpass', [900, 6000]) * np.exp(-t / 0.004)
    return fade(peak1(y), a=0.0003, r=0.01)


def roll_track():
    """The zero rolling away: a soft scuff that follows its speed, a tick each turn (the tape strip meeting the floor),
    and, past the door, the corridor's echo as it dwindles. Cut dead on the cut back to the officer."""
    rc = cues('roll')
    r = rng(77)
    f0 = rc[0]['t']
    door = t_of('doorPass')[0]
    n = smp(CUT_BOSS - f0) + int(0.02 * SR)
    fr = np.array([c['t'] for c in rc]) - f0
    v = np.array([c['v'] for c in rc])  # metres per frame
    tf = taxis(n) * FPS
    speed = np.interp(tf, fr, v)
    scuff = filt(r.standard_normal(n), 'bandpass', [700, 3800]) * (speed / v.max()) ** 1.2
    scuff *= 0.8 + 0.2 * smooth_noise(n, 20, r)
    ticks = np.zeros(n)
    turns = np.cumsum(speed) * FPS / SR / (2 * np.pi * ROLL_R)  # metres travelled / circumference
    idx = np.flatnonzero(np.diff(np.floor(turns)) > 0)
    tk = ring_tick(r, 1500, 0.008)
    for i in idx:
        k = min(len(tk), n - i)
        ticks[i:i + k] += tk[:k] * r.uniform(0.7, 1.0)
    y = 0.55 * peak1(scuff) + peak1(ticks)
    # distance: it starts about 1.3 m from the lens and ends 1.6 m off, then goes through the door
    dist = np.interp(tf, [0, door - f0, door - f0 + 12], [1.0, 0.75, 0.25])
    y = y * dist
    st = stereo(y, 0.0)
    pan_l = np.interp(tf, [0, door - f0], [0.15, -0.35])
    st[:, 0] *= np.sqrt(np.clip(1 - pan_l, 0, 2) / 2) * np.sqrt(2)
    st[:, 1] *= np.sqrt(np.clip(1 + pan_l, 0, 2) / 2) * np.sqrt(2)
    out_door = np.clip((tf - (door - f0)) / 6, 0, 1)[:, None]
    wet = reverb(st * out_door, CORRIDOR)[:n] * gain(-6)
    st = st + wet
    nr = int(0.012 * SR)
    st[-nr:] *= np.linspace(1, 0, nr)[:, None]
    return st, f0


def foley():
    fx = Bus('foley')
    r = rng(23)
    for t in t_of('cvHold'):
        fx.put(paper_rustle(0.32, r), t, -35.0, 0.0, 'cv held up')
    for t in t_of('look'):
        fx.put(cloth(0.22, r, lo=500, hi=3500), t, -44.0, 0.0, 'looks up')
    for t in t_of('leanBack'):
        fx.put(chair_creak(r), t + 1, -31.0, -0.1, 'chair creaks')
        fx.put(cloth(0.35, r, flaps=2), t, -40.0, 0.1, 'arms up')
    for t in t_of('cvLower'):
        fx.put(paper_rustle(0.26, r), t, -40.0, 0.0, 'cv lowered')
    for t in t_of('cvDesk'):
        fx.put(paper_slap(r), t, -29.0, 0.0, 'cv on the desk')
    for t in t_of('gulp'):
        fx.put(gulp(r), t, -30.0, 0.0, 'gulp')
    for t in t_of('sweatDrop'):
        fx.put(plip(r), t, -35.0, 0.25, 'sweat drop')
    for t in t_of('phoneUp'):
        fx.put(cloth(0.3, r, lo=600, hi=4200), t, -41.0, 0.2, 'phone up')
        fx.put(plastic_click(r, 3100), t + 8, -42.0, 0.2, 'phone in hand')
    for t in t_of('pageOpen'):
        fx.put(pop_open(r), t, -33.0, 0.0, 'page opens')
    for i, t in enumerate(t_of('tap')):
        fx.put(glass_tap(r), t, -37.0, 0.1, 'tap field' if i == 0 else 'tap Yoxla')
    for c in cues('key'):
        k = int(c['v'])
        fx.put(glass_tap(rng(900 + k), f=2600 if k % 2 else 2350, tau=0.005), c['t'], -38.0 + (1.5 if k % 3 == 0 else 0), 0.1)
    fx.log.append({'frame': t_of('key')[0], 'cue': 'typing, 25 taps', 'lu': -38.0})
    for t in t_of('result'):
        fx.put(whoosh(0.3, 500, 1700, r, peak=0.45, width=0.9), t - 3, -38.0, 0.0, 'result sheet up')
        fx.put(tok(310, r, tau=0.07), t + 4, -34.0, 0.0, 'result lands')
    for c in cues('scratch'):
        fx.put(scratch(rng(500 + int(c['v']))), c['t'], -39.0, 0.3 if int(c['v']) % 2 else 0.2)
    fx.log.append({'frame': t_of('scratch')[0], 'cue': 'head scratch, 6 strokes', 'lu': -39.0})
    for c in cues('peel'):
        fx.put(tape_peel(c['v'] / FPS + 0.03, r), c['t'], -31.0, 0.0, 'tape peels')
    for t in t_of('flick'):
        fx.put(flick(r), t, -32.0, 0.0, 'zero lets go')
    for c in cues('land'):
        fx.put(ring_tick(r, 1750 if c['v'] > 0.7 else 1900), c['t'], -30.0 if c['v'] > 0.7 else -36.0, 0.1, 'lands' if c['v'] > 0.7 else 'bounces')
    st, f0 = roll_track()
    g = loudest(st, 0.4)
    fx.add(st * gain(-33.0 - g), f0)
    fx.log.append({'frame': f0, 'cue': 'rolls away and out of the door', 'lu': -33.0})
    return fx


# ---------------------------------------------------------------------------------------------------------------
# Score: a cheeky little bass-and-pizzicato walk for the bluff that stops dead when the CV goes down; a low pulse
# while the page checks; a sheepish slide down under the excuse; a scurry for the escape, cut on the cut back; and a
# bright tag for the end card. Everything sits well under the voices.


def ks(f, dur, r, damp=0.996, bright=0.5):
    """Plucked string (Karplus-Strong), run a period at a time so it stays fast."""
    p = max(2, int(round(SR / f)))
    n = int(dur * SR)
    buf = r.uniform(-1, 1, p)
    buf = filt(buf, 'lowpass', min(0.45 * SR, 400 + 9000 * bright))
    out = np.empty(((n + p - 1) // p + 1) * p)
    for k in range(len(out) // p):
        out[k * p:(k + 1) * p] = buf
        buf = damp * 0.5 * (buf + np.roll(buf, -1))
    return out[:n]


def pizz(m, r, vel=1.0, dur=0.45):
    f = hz(m)
    y = ks(f, dur, r, damp=0.982 + 0.004 * min(1, 200 / f), bright=0.35)
    t = taxis(len(y))
    y += 0.25 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.08)
    nc = int(0.003 * SR)
    y[:nc] += 0.4 * filt(r.standard_normal(nc), 'bandpass', [1500, 6000]) * np.linspace(1, 0, nc)
    y = filt(y, 'lowpass', 5200)
    return fade(peak1(y) * vel, a=0.0008, r=0.04)


def upright(m, r, vel=1.0, dur=0.5):
    f = hz(m)
    y = ks(f, dur + 0.15, r, damp=0.9975, bright=0.2)
    t = taxis(len(y))
    y = 0.7 * peak1(y) + 0.6 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.25 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.2)
    y = filt(y, 'lowpass', 1100)
    e = np.ones(len(y))
    ns = int(dur * SR)
    e[ns:] = np.linspace(1, 0, len(y) - ns) ** 2
    return fade(peak1(y * e) * vel, a=0.002, r=0.02)


def brush(r, vel=1.0):
    n = int(0.22 * SR)
    t = taxis(n)
    e = np.minimum(1, t / 0.012) * np.exp(-t / 0.07)
    y = filt(r.standard_normal(n), 'bandpass', [1500, 7500]) * e
    return fade(peak1(y) * vel, a=0.001, r=0.03)


def keys(m, r, vel=1.0, length=1.6):
    """Felt-and-glass keys: a few partials, the upper ones die first."""
    f0 = hz(m)
    n = int(length * SR)
    t = taxis(n)
    y = np.zeros(n)
    for k, a, tau in ((1.0, 1.0, 0.8), (2.0, 0.3, 0.32), (3.0, 0.11, 0.16), (4.0, 0.045, 0.09), (5.03, 0.02, 0.05)):
        y += a * vel ** (0.6 * (k - 1)) * np.sin(2 * np.pi * f0 * k * t + 2 * np.pi * r.random()) * np.exp(-t / tau)
    return fade(y * vel, a=0.003, r=0.08)


def bell(m, r, tau=1.6, index=1.0, length=3.5):
    f0 = hz(m)
    n = int(length * SR)
    t = taxis(n)
    idx = index * np.exp(-t / 0.16)
    y = np.sin(2 * np.pi * f0 * t + idx * np.sin(2 * np.pi * 2 * f0 * t)) * np.exp(-t / tau)
    y += 0.22 * np.sin(2 * np.pi * 2 * f0 * t + 1.0) * np.exp(-t / (tau * 0.45))
    return fade(peak1(y), a=0.002, r=0.3)


def pad(notes, dur, r, attack=0.6, release=1.2, cutoff=1800.0):
    n = int((dur + release) * SR)
    t = taxis(n)
    out = np.zeros((n, 2))
    for m in notes:
        f0 = hz(m)
        for cents, pan in ((-6.0, -0.5), (0.0, 0.0), (6.0, 0.5)):
            f = f0 * 2 ** (cents / 1200)
            ph = 2 * np.pi * f * t + 2 * np.pi * r.random()
            y = sum(np.sin(k * ph) / k ** 1.8 for k in range(1, 12) if k * f < 7000)
            out += stereo(y, pan)
    out = filt(out, 'lowpass', cutoff) / (len(notes) * 3)
    e = np.ones(n)
    na, ns = int(attack * SR), int(dur * SR)
    e[:na] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, na))
    e[ns:] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n - ns))
    return out * e[:, None]


class Section:
    """One stretch of the score, written on its own beat grid; everything is levelled after it is played."""

    def __init__(self, name, start, stop, lu):
        self.name, self.start, self.stop, self.lu = name, start, stop, lu
        self.x = np.zeros((N + TAIL, 2))

    def note(self, sig, frame, db=0.0, pan=0.0):
        if frame >= self.stop or frame < 0:
            return
        st = sig if sig.ndim == 2 else stereo(sig, pan)
        at = smp(frame)
        k = min(len(st), len(self.x) - at)
        self.x[at:at + k] += gain(db) * st[:k]

    def beat(self, k):
        return self.start + k * TEMPO_FR

    def levelled(self, cut_at=None):
        """Set the section's loudness (measured over its own span), cutting everything at `cut_at` if given."""
        a, b = smp(max(0, self.start)), smp(min(self.stop, END))
        lvl = integrated(self.x[a:b]) if b - a > 0.5 * SR else loudest(self.x[a:max(b, a + int(0.5 * SR))], 0.4)
        y = self.x * gain(self.lu - lvl)
        if cut_at is not None:
            c = smp(cut_at)
            nr = int(0.03 * SR)
            y[c:c + nr] *= np.linspace(1, 0, nr)[:, None]
            y[c + nr:] = 0.0
        return y


def score():
    r = rng(11)
    parts = {}

    # 1. The bluff (G major): from the first frame until the officer lowers the CV. Bass walk, off-beat pizzicato.
    bluff = Section('bluff', 0, MUSIC_STOP, -32.0)
    bass = [43, 47, 50, 52, 50, 47, 45, 43]
    pz = [[67, 71, 74], [67, 71, 74], [69, 72, 76], [67, 71, 74], [71, 74, 79], [69, 72, 76], [67, 71, 74], [66, 69, 74]]
    for k in range(int(MUSIC_STOP / TEMPO_FR) + 2):
        f = bluff.beat(k)
        bluff.note(upright(bass[k % 8], r, 1.0 if k % 4 == 0 else 0.82, 0.4), f, 0.0, -0.05)
        for j, m in enumerate(pz[k % 8]):
            bluff.note(pizz(m, r, 0.7), f + TEMPO_FR / 2 + j * 0.6, -8.0 - 2 * j, [-0.3, 0.05, 0.3][j])
        if k % 2:
            bluff.note(brush(r, 0.8), f, -15.0, 0.15)
    parts['bluff'] = bluff.levelled(cut_at=MUSIC_STOP)

    # 2. The check: a low pulse on every beat from the moment the phone comes up until the result lands.
    check0 = t_of('phoneUp')[0]
    pulse = Section('pulse', check0, RESULT, -37.0)
    for k in range(int((RESULT - check0) / TEMPO_FR) + 1):
        f = pulse.beat(k)
        pulse.note(upright(43 if k % 4 != 3 else 44, r, 0.7 + 0.03 * k, 0.3), f, 0.0)
        pulse.note(pizz(55, r, 0.4, 0.2), f + TEMPO_FR / 2, -14.0, 0.2)
    pulse.note(pad([55, 56, 62], (RESULT - check0) / FPS, r, attack=1.2, release=0.1, cutoff=1200), check0, -9.0)
    parts['pulse'] = pulse.levelled(cut_at=RESULT)

    # 3. The excuse: a sheepish chromatic slide down, four soft plucks over a held low note.
    ex0 = start('excuse') + 6
    sheep = Section('sheepish', ex0, start('fall') + 2, -37.0)
    for i, m in enumerate((58, 57, 56, 55)):
        sheep.note(pizz(m, r, 0.8, 0.6), ex0 + i * 9, -2.0 - i, -0.1 + 0.07 * i)
    sheep.note(upright(43, r, 0.8, 1.3), ex0 + 27, -4.0)
    parts['sheepish'] = sheep.levelled(cut_at=start('fall') + 2)

    # 4. The escape: plucks climbing with the peel, a pop on the let-go, then a scurrying run with the roll,
    #    cut dead on the cut back to the officer.
    pe = cues('peel')[0]
    run = Section('escape', pe['t'], CUT_BOSS, -33.0)
    for i, m in enumerate((67, 69, 71, 72, 74, 76)):
        run.note(pizz(m, r, 0.55 + 0.07 * i, 0.25), pe['t'] + i * pe['v'] / 6, -6.0, 0.1)
    run.note(pizz(83, r, 1.0, 0.3), t_of('flick')[0], -2.0, 0.0)
    roll0 = cues('roll')[0]['t']
    fig = [79, 76, 74, 76, 79, 81, 79, 76]
    f, k = roll0, 0
    while f < CUT_BOSS:
        run.note(pizz(fig[k % 8], r, 0.75, 0.16), f, -5.0, 0.25 if k % 2 else -0.25)
        if k % 4 == 0:
            run.note(upright([43, 45, 47, 48][(k // 4) % 4], r, 0.9, 0.3), f, 0.0)
        f += TEMPO_FR / 4
        k += 1
    parts['escape'] = run.levelled(cut_at=CUT_BOSS)

    # 5. A two-note button after "Tapanda zəng edərsən.", then the tag: a bell chord over a held G that dies away.
    b5 = [b for b in CUES['beats'] if b['shot'] == 'callme'][0]
    line_end = b5['start'] + [ln['at'] for ln in b5['lines'] if ln['id'] == 'b5'][0] + LINES['b5']['dur']
    tag = Section('tag', line_end + 4, END, -29.0)
    tag.note(pizz(50, r, 0.9, 0.3), line_end + 4, -4.0, -0.1)
    tag.note(pizz(43, r, 1.0, 0.5), line_end + 4 + TEMPO_FR / 2, -2.0, 0.1)
    for m, db in ((83, -3.0), (79, -6.0), (74, -8.0)):
        tag.note(bell(m, r, tau=1.4, length=3.0), END_START, db, 0.15)
    tag.note(pad([43, 50, 55, 59, 62], (END - END_START) / FPS - 0.5, r, attack=0.25, release=1.0), END_START, -6.0)
    tag.note(upright(43, r, 0.9, 1.6), END_START, -2.0)
    parts['tag'] = tag.levelled()

    music = sum(parts.values())
    music = music + reverb(music, SCORE_ROOM)[:len(music)] * gain(-14)
    return music, {k: round(integrated(v[:N]) if np.abs(v).max() > 0 else -70.0, 1) for k, v in parts.items()}


# ---------------------------------------------------------------------------------------------------------------
# Master


def allpass(f0, q):
    w0 = 2 * np.pi * f0 / SR
    al, c = np.sin(w0) / (2 * q), np.cos(w0)
    b, a = np.array([1 - al, -2 * c, 1 + al]), np.array([1 + al, -2 * c, 1 - al])
    return np.concatenate([b / a[0], a / a[0]])


def phase_rotate(y):
    """The synthetic takes have peaky, one-sided waveforms. A chain of low all-pass filters turns the phase of the
    low harmonics without changing what is heard, which can take several dB off the peaks. Each take keeps the
    chain (or none) that leaves its peaks lowest over its loudness."""
    best, best_plr = y, None
    for c in (None, (150, 0.7, 2), (200, 0.7, 4), (300, 0.7, 4), (150, 0.7, 6), (250, 1.0, 4), (400, 0.7, 4)):
        z = y if c is None else signal.sosfilt(np.array([allpass(c[0], c[1])] * c[2]), y)
        st = stereo(z)
        plr = true_peak(st) - integrated(st)
        if best_plr is None or plr < best_plr - 1e-9:
            best, best_plr = z, plr
    return best


def compressor(x, ratio, over_db, knee_db, attack_ms, release_ms):
    """Feed-forward compressor with a soft knee. The threshold sits `over_db` above the take's own speech level
    (its mean power where it is within 30 dB of its loudest), so it works the same on every line."""
    p = uniform_filter1d((x ** 2).mean(axis=1), int(0.01 * SR))
    active = p > p.max() * 1e-3
    lvl = 10 * np.log10(np.maximum(p, 1e-12))
    thr = 10 * np.log10(p[active].mean()) + over_db
    o = lvl - thr
    gr = np.where(2 * o < -knee_db, 0.0,
                  np.where(2 * np.abs(o) <= knee_db, (1 / ratio - 1) * (o + knee_db / 2) ** 2 / (2 * knee_db),
                           (1 / ratio - 1) * o))
    dec = 8
    g = gr[::dec]
    a_at, a_rl = np.exp(-dec / (attack_ms * 1e-3 * SR)), np.exp(-dec / (release_ms * 1e-3 * SR))
    s = np.zeros_like(g)
    prev = 0.0
    for i, v in enumerate(g):  # gain reduction is negative: more negative = attack
        prev = v + (prev - v) * (a_at if v < prev else a_rl)
        s[i] = prev
    s = np.interp(np.arange(len(x)), np.arange(len(s)) * dec, s)
    return x * (10 ** (s / 20))[:, None]


def limiter(x, ceiling_db, look_ms=5.0, release_ms=150.0):
    c = float(gain(ceiling_db))
    up = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(axis=1)[:len(x) * 4].reshape(len(x), 4).max(axis=1)
    need = np.minimum(1.0, c / np.maximum(up, 1e-12))
    look = max(1, int(look_ms * 1e-3 * SR))
    g = uniform_filter1d(minimum_filter1d(need, 2 * look + 1, mode='nearest'), look, mode='nearest')
    a = np.exp(-1.0 / (release_ms * 1e-3 * SR))
    out = np.ones_like(g)
    prev, last = 1.0, -1
    for i in np.flatnonzero(g < 1.0):
        if last >= 0 and i > last + 1:
            out[last + 1:i] = 1.0 - (1.0 - prev) * a ** np.arange(1, i - last)
            prev = out[i - 1]
        v = g[i]
        prev = v if v < prev else v + (prev - v) * a
        out[i] = prev
        last = i
    if last >= 0:
        out[last + 1:] = 1.0 - (1.0 - prev) * a ** np.arange(1, len(g) - last)
    return x * out[:, None], float(20 * np.log10(out.min()))


def finish(x):
    """The film's length exactly: rumble out, a clean first sample, the last half second fading to silence (so the
    loop back to the hook starts from quiet)."""
    x = filt(x, 'highpass', 30)[:N].copy()
    x[:48] *= np.linspace(0, 1, 48)[:, None]
    nf = int(0.5 * SR)
    x[N - nf:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, nf)))[:, None]
    return x


def write(name, x):
    tmp = os.path.join(OUT, name + '.part.wav')
    wavfile.write(tmp, SR, x.astype(np.float32))
    os.replace(tmp, os.path.join(OUT, name))


def main():
    os.makedirs(OUT, exist_ok=True)
    voice, placed, missing = voice_bus()
    amb = ambience()
    fx = foley()
    music, music_levels = score()
    # the score and the room step back while anyone speaks
    music = music * duck_curve(voice, 6.0)[:, None]
    amb_x = amb.x * duck_curve(voice, 3.0)[:, None]
    voice, amb_x, fx_x, music = (finish(v) for v in (voice, amb_x, fx.x, music))
    fx_x, _ = limiter(fx_x, FX_PEAK_DBTP, look_ms=1.0, release_ms=40.0)
    dry = voice + amb_x + fx_x
    assert np.isfinite(dry).all() and np.isfinite(music).all(), 'NaN in a bus'

    if missing:
        # a draft without (some of) the voices: lift everything by what the voices would need, so the room, the
        # foley and the score sit where they will sit under the real takes (the draft is quieter than -14)
        g_db = TARGET_LUFS - VOICE_LUFS
        mix, gr = limiter((dry + music) * gain(g_db), CEILING_DBTP)
    else:
        g_db = TARGET_LUFS - integrated(dry + music)
        for _ in range(5):
            mix, gr = limiter((dry + music) * gain(g_db), CEILING_DBTP)
            err = TARGET_LUFS - integrated(mix)
            if abs(err) < 0.03:
                break
            g_db += err
    nomusic, gr_nm = limiter(dry * gain(g_db), CEILING_DBTP)
    write('mix.wav', mix)
    write('nomusic.wav', nomusic)

    def section(a, b, x):
        sa, sb = smp(a), smp(b)
        return round(integrated(x[sa:sb]), 1) if sb - sa > 0.5 * SR else None

    report = {
        'hook': HOOK,
        'frames': END,
        'seconds': round(END / FPS, 3),
        'voices_missing': missing,
        'integrated_lufs': round(integrated(mix), 2),
        'true_peak_dbtp': round(true_peak(mix), 2),
        'short_term_max_lufs': round(short_term_max(mix), 2),
        'limiter_max_reduction_db': round(gr, 2),
        'nomusic_integrated_lufs': round(integrated(nomusic), 2),
        'nomusic_true_peak_dbtp': round(true_peak(nomusic), 2),
        'nomusic_limiter_max_reduction_db': round(gr_nm, 2),
        'master_gain_db': round(float(g_db), 2),
        'music_sections_lufs_premaster': music_levels,
        'beats_lufs': {b['shot']: section(b['start'], b['start'] + b['dur'], mix) for b in CUES['beats']},
        'voice_lines': placed,
        'cues': amb.log + fx.log,
    }
    with open(os.path.join(OUT, 'report.json'), 'w') as fh:
        json.dump(report, fh, indent=1)
    print(json.dumps({k: v for k, v in report.items() if k not in ('voice_lines', 'cues')}, indent=1))


if __name__ == '__main__':
    main()
