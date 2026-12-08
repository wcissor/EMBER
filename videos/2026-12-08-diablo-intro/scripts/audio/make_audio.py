#!/usr/bin/env python3
"""Score and sound for "Introducing Diablo", synthesised in code: no samples, no third-party audio.

Reads the film's cues (build/cues.json, written by remotion/scripts/cues.mjs from the same config the picture
reads) and writes, at 48 kHz:
  build/audio/music.wav    the score: 120 BPM house in F major, one chord a bar (Fmaj9, Dm9, Bbmaj9, C9sus4, and a
                           Gm9 - C9sus4 - Fmaj9 cadence into the end card); the drums drop in on the send
  build/audio/sfx.wav      the interface sound: dry, quiet, one designed sound per reveal
  build/audio/mix.wav      the master: -14 LUFS integrated, true peak at most -1 dBTP
  build/audio/nomusic.wav  the sound effects alone at the master's gain, so music laid under them sits the same
  build/audio/report.json  loudness, true peak, limiter work and each cue's level against the music
Music and nomusic stems are written at the master's gain, so music.wav + nomusic.wav is the mix before limiting.

The three whole-frame hits each get their own way in: the send drops the beat in after one empty beat and a
reversed cymbal; the Go live tap after a two-beat snare roll; the end card after a six-beat build (roll, riser, the
pad's filter opening) that cuts to a tenth of a second of silence while the camera dives into the Live pill.

Usage (from the project folder): python3 scripts/audio/make_audio.py
Every random choice is seeded, so a run always gives the same sound.
"""
import json
import os

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(PROJECT, 'build', 'audio')
with open(os.path.join(PROJECT, 'build', 'cues.json')) as fh:
    CUES = json.load(fh)

FPS = CUES['fps']
TL = CUES['tl']
LAY = CUES['layout']
BEAT = CUES['beat']  # 15 frames = 0.5 s at 120 BPM
BAR = 4 * BEAT  # 60 frames = 2 s
DOWN = CUES['downbeat']  # bar 1 starts on frame 30; the first second is a pickup
S16 = BEAT / 4  # a sixteenth: 3.75 frames
END = CUES['duration']  # 1215 frames
N = END * SR // FPS  # 1,944,000 samples
TAIL = 4 * SR  # room for tails past the end; the final fade trims them

TARGET_LUFS = -14.0
CEILING_DBTP = -1.3  # the limiter's true-peak ceiling: 0.3 dB of room under -1 dBTP for the AAC encode
FX_CEILING_DBTP = -4.0  # the effects bus on its own


# ---------------------------------------------------------------------------------------------------------------
# Basics


def smp(frame):
    """Frame (may be fractional) to sample index."""
    return int(round(frame * SR / FPS))


def gain(db):
    return 10.0 ** (np.asarray(db, dtype=float) / 20.0)


def hz(m):
    return 440.0 * 2.0 ** ((m - 69) / 12.0)


def taxis(n):
    return np.arange(n) / SR


def pan_x(x, width=0.5):
    """Screen x (px) to a pan position in [-1, 1]. Subtle: sounds sit where they happen without pulling the ear."""
    return float(np.clip((x - 960.0) / 960.0 * width, -1.0, 1.0))


def cam_x(x):
    """Screen x of a point of the system once the camera has moved left (shots 5-7)."""
    c = LAY['camLeft']
    return (x - c['x']) * c['z'] + 960.0


def stereo(y, pan=0.0):
    """Mono to stereo, constant power; centre keeps the mono level in both channels."""
    th = (np.clip(pan, -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(th), y * np.sin(th)], axis=1) * np.sqrt(2)


def moving_pan(y, p0, p1):
    th = (np.clip(np.linspace(p0, p1, len(y)), -1, 1) + 1) * np.pi / 4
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
    """Envelope rising to 1 at `peak` (fraction of the length), falling back to 0 at the end."""
    t = np.linspace(0, 1, n)
    return np.where(t < peak, (t / peak) ** up, ((1 - t) / (1 - peak)) ** down)


def moving_band(n, f0, f1, rng, width_oct=0.7, curve=1.0):
    """Noise through a band-pass whose centre glides from f0 to f1 (log scale), shaped in the STFT domain."""
    x = rng.standard_normal(n + 2048)
    f, t, z = signal.stft(x, SR, nperseg=1024, noverlap=768)
    frac = np.clip(t / (n / SR), 0, 1) ** curve
    fc = f0 * (f1 / f0) ** frac
    lf = np.log2(np.maximum(f, 20.0))[:, None]
    g = np.exp(-0.5 * ((lf - np.log2(fc)[None, :]) / (width_oct / 2)) ** 2)
    _, y = signal.istft(z * g, SR, nperseg=1024, noverlap=768)
    return peak1(y[:n])


def automation(points):
    """Piecewise-linear gain curve given as (frame, dB) points, one value per sample of the timeline."""
    fr = np.array([p[0] for p in points], float)
    dbs = np.array([p[1] for p in points], float)
    return gain(np.interp(np.arange(N + TAIL) * FPS / SR, fr, dbs))


class Bus:
    def __init__(self, name):
        self.name = name
        self.x = np.zeros((N + TAIL, 2))
        self.cues = []  # (label, frame) of what was placed, for the report

    def add(self, sig, frame, db=0.0, pan=0.0, label=None):
        at = smp(frame)
        if sig.ndim == 1:
            sig = stereo(sig, pan)
        s0 = max(0, at)
        k0, k1 = s0 - at, min(len(sig), len(self.x) - at)
        if k1 > k0:
            self.x[s0:at + k1] += gain(db) * sig[k0:k1]
        if label:
            self.cues.append((label, frame))


# ---------------------------------------------------------------------------------------------------------------
# Room: a synthetic stereo reverb (decaying band-limited noise; highs die faster), no impulse responses from outside.
# Nothing below about 150 Hz rings in it, as with a high-passed reverb return: long low tails only make mud.


def make_ir(rt60, length, predelay, seed):
    rng = np.random.default_rng(seed)
    n = int(length * SR)
    t = taxis(n)
    ir = np.zeros((n, 2))
    for ch in range(2):
        w = rng.standard_normal(n)
        for lo, hi, k in ((150, 600, 1.1), (600, 2500, 1.0), (2500, 7000, 0.62), (7000, 16000, 0.32)):
            ir[:, ch] += filt(w, 'bandpass', [lo, hi]) * np.exp(-6.91 * t / (rt60 * k))
    na = int(0.006 * SR)
    ir[:na] *= np.linspace(0, 1, na)[:, None]
    ir = np.concatenate([np.zeros((int(predelay * SR), 2)), ir])
    return ir / np.sqrt((ir ** 2).sum(axis=0).mean())


def reverb(x, ir):
    mid = x.mean(axis=1)
    return np.stack([signal.fftconvolve(mid, ir[:, ch])[:len(x)] for ch in range(2)], axis=1)


HALL = make_ir(rt60=2.3, length=3.6, predelay=0.024, seed=11)
ROOM = make_ir(rt60=0.35, length=0.6, predelay=0.006, seed=12)


# ---------------------------------------------------------------------------------------------------------------
# Instruments (the score)


def pad_chord(notes, dur, rng, attack=0.9, release=1.6, cutoff=2300.0):
    """Warm pad: every note is three slightly detuned soft-saw voices spread across the stereo field."""
    n = int((dur + release) * SR)
    t = taxis(n)
    out = np.zeros((n, 2))
    for m in notes:
        f0 = hz(m)
        for cents, pan in ((-7.0, -0.55), (0.0, 0.0), (7.0, 0.55)):
            f = f0 * 2 ** (cents / 1200)
            vib = 1 + 0.0011 * np.sin(2 * np.pi * (0.13 + 0.08 * rng.random()) * t + 2 * np.pi * rng.random())
            ph = 2 * np.pi * f * np.cumsum(vib) / SR + 2 * np.pi * rng.random()
            y = np.zeros(n)
            k = 1
            while k <= 20 and k * f < 9000:
                y += np.sin(k * ph) / k ** 1.65
                k += 1
            out += stereo(y, pan)
    out = filt(out, 'lowpass', cutoff) / (len(notes) * 3)
    e = np.ones(n)
    na, ns = int(attack * SR), int(dur * SR)
    e[:na] = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, na))
    e[ns:] = 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, n - ns))
    return out * e[:, None]


def keys(m, vel, rng, length=1.8):
    """Felt-and-glass keys for the arpeggio: a few partials, the upper ones die first; softer notes are darker."""
    f0 = hz(m)
    n = int(length * SR)
    t = taxis(n)
    y = np.zeros(n)
    for r, a, tau in ((1.0, 1.0, 0.85), (2.0, 0.30, 0.34), (3.0, 0.11, 0.17), (4.0, 0.045, 0.09), (5.03, 0.02, 0.05)):
        y += a * vel ** (0.6 * (r - 1)) * np.sin(2 * np.pi * f0 * r * t + 2 * np.pi * rng.random()) * np.exp(-t / tau)
    nf = int(0.005 * SR)
    y[:nf] += 0.05 * filt(rng.standard_normal(nf), 'lowpass', 2000) * np.linspace(1, 0, nf)
    return fade(y * vel, a=0.003, r=0.08)


def bass_note(m, dur, vel, decay=2.4):
    """Round bass: a sine with its second, third and fourth harmonics, so it is heard on laptop speakers too."""
    f0 = hz(m)
    n = int((dur + 0.06) * SR)
    t = taxis(n)
    y = (np.sin(2 * np.pi * f0 * t) + 0.3 * np.sin(4 * np.pi * f0 * t + 0.4) + 0.12 * np.sin(6 * np.pi * f0 * t + 1.1)
         + 0.05 * np.sin(8 * np.pi * f0 * t + 2.0))
    y = np.tanh(1.35 * y) / np.tanh(1.35)
    e = np.exp(-t / decay)
    na, ns = int(0.004 * SR), int(dur * SR)
    e[:na] *= np.linspace(0, 1, na)
    e[ns:] *= np.linspace(1, 0, n - ns) ** 2
    return y * e * vel


def kick_drum(rng):
    """House kick: a sine that drops from about 260 Hz to 47 Hz, a little saturation, a short bright click."""
    n = int(0.42 * SR)
    t = taxis(n)
    f = 47 + 95 * np.exp(-t / 0.028) + 120 * np.exp(-t / 0.0035)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    y = np.tanh(1.8 * y) / np.tanh(1.8)
    nc = int(0.004 * SR)
    y[:nc] += 0.16 * filt(rng.standard_normal(nc), 'bandpass', [1800, 7000]) * np.linspace(1, 0, nc)
    return fade(y, a=0.0003, r=0.03)


def clap_drum(rng):
    """Hand clap: three quick noise bursts and a fourth that rings a little, in the 1-3 kHz band."""
    n = int(0.36 * SR)
    t = taxis(n)
    e = np.zeros(n)
    for k, d in enumerate((0.0, 0.0105, 0.0215, 0.031)):
        a = int(d * SR)
        e[a:] += (0.85 if k < 3 else 1.0) * np.exp(-t[:n - a] / (0.0055 if k < 3 else 0.07))
    w = rng.standard_normal(n) * e
    y = filt(w, 'bandpass', [850, 3200]) + 0.25 * filt(w, 'bandpass', [3200, 9000])
    return fade(peak1(y), a=0.0003, r=0.05)


def snare_drum(rng, tune=1.0):
    """Snare for the rolls: a short tuned body (a slight pitch drop) under bright noise."""
    n = int(0.2 * SR)
    t = taxis(n)
    f = 190 * tune * (1 + 0.25 * np.exp(-t / 0.01))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.045)
    body += 0.45 * np.sin(2 * np.pi * 335 * tune * t) * np.exp(-t / 0.028)
    nz = filt(rng.standard_normal(n), 'bandpass', [1800, 9500]) * np.exp(-t / 0.055)
    return fade(peak1(0.55 * body + nz), a=0.0003, r=0.03)


def bl_square(f, t, fmax=18000.0):
    """Band-limited square (odd harmonics up to fmax), so the hats do not alias."""
    y = np.zeros_like(t)
    k = 1
    while k * f < fmax:
        y += np.sin(2 * np.pi * k * f * t) / k
        k += 2
    return y


HAT_F = (205.3, 304.4, 369.6, 522.7, 540.0, 800.0)  # six detuned squares, as in the classic analogue hat circuit


def hat(rng, open_=False):
    """Hi-hat: the six squares through a high band, with a little noise; closed is a tick, open rings for 0.3 s."""
    n = int((0.34 if open_ else 0.07) * SR)
    t = taxis(n)
    metal = sum(bl_square(f, t + rng.random() / f) for f in HAT_F)
    y = filt(metal, 'bandpass', [7200, 15000]) + 0.35 * filt(rng.standard_normal(n), 'highpass', 9000)
    e = np.exp(-t / (0.085 if open_ else 0.013))
    na = int(0.0008 * SR)
    e[:na] *= np.linspace(0, 1, na)
    return fade(peak1(y * e), a=0.0003, r=0.01)


def shaker(rng):
    n = int(0.1 * SR)
    t = taxis(n)
    e = np.exp(-t / 0.022)
    na = int(0.007 * SR)
    e[:na] *= np.linspace(0, 1, na)
    return peak1(filt(rng.standard_normal(n), 'bandpass', [5000, 12000]) * e)


def cymbal(rng, length=2.8):
    """Soft crash: a cloud of high inharmonic partials over high noise, each partial with its own decay."""
    n = int(length * SR)
    t = taxis(n)
    y = np.zeros(n)
    for f in rng.uniform(2800, 12500, 70):
        y += np.sin(2 * np.pi * f * t + 2 * np.pi * rng.random()) * np.exp(-t / rng.uniform(0.35, 1.3))
    y = y / 12 + filt(rng.standard_normal(n), 'highpass', 4500) * np.exp(-t / 0.75)
    y = filt(y, 'highpass', 2200)
    na = int(0.002 * SR)
    y[:na] *= np.linspace(0, 1, na)
    return fade(peak1(y), a=0.0005, r=0.5)


def bell(m, rng, tau=1.8, index=1.1, length=4.5):
    """Glass bell: gentle FM (modulator at 2x) that softens as it rings, with a faint inharmonic shimmer."""
    f0 = hz(m)
    n = int(length * SR)
    t = taxis(n)
    idx = index * np.exp(-t / 0.16)
    y = np.sin(2 * np.pi * f0 * t + idx * np.sin(2 * np.pi * 2 * f0 * t)) * np.exp(-t / tau)
    y += 0.22 * np.sin(2 * np.pi * 2 * f0 * t + 1.0) * np.exp(-t / (tau * 0.45))
    y += 0.07 * np.sin(2 * np.pi * 3.01 * f0 * t) * np.exp(-t / (tau * 0.2))
    return fade(peak1(y), a=0.002, r=0.3)


def tv_lowpass(x, points):
    """Low-pass whose cutoff follows (frame, Hz) points, applied in the STFT domain (a gentle 12 dB/oct slope)."""
    out = np.zeros_like(x)
    for ch in range(x.shape[1]):
        f, t, z = signal.stft(x[:, ch], SR, nperseg=2048, noverlap=1536)
        fc = np.interp(t * FPS, [p[0] for p in points], [p[1] for p in points])
        g = 1.0 / np.sqrt(1.0 + (f[:, None] / fc[None, :]) ** 4)
        _, y = signal.istft(z * g, SR, nperseg=2048, noverlap=1536)
        out[:, ch] = y[:len(x)]
    return out


def duck(kicks, depth, tau):
    """Sidechain: the gain dips by `depth` on each kick and recovers with time constant `tau` (the pumping of house)."""
    g = np.ones(N + TAIL)
    n = int(tau * 7 * SR)
    tt = taxis(n)
    na = int(0.003 * SR)
    for fr, d in kicks:
        a = smp(fr)
        env = d * depth * np.exp(-tt / tau)
        env[:na] *= np.linspace(0, 1, na)
        k = min(n, len(g) - a)
        g[a:a + k] = np.minimum(g[a:a + k], 1.0 - env[:k])
    return g


def build_riser(dur, rng):
    """Air rising through the dive: a noise band climbing from 220 Hz to 6 kHz, faster and faster."""
    n = int(dur * SR)
    y = moving_band(n, 220, 6000, rng, 1.0, curve=2.2) * np.linspace(0, 1, n) ** 2.4
    return fade(peak1(y), a=0.05, r=0.008)


# ---------------------------------------------------------------------------------------------------------------
# Sound effects: dry and quiet; each one built for what moves on screen


def key_sound(ch, rng):
    """One keystroke: a short plastic click, a small resonant body, a soft low knock. Spaces are rounder."""
    big = ch in (' ', '\n')
    n = int(0.07 * SR)
    t = taxis(n)
    y = np.zeros(n)
    nc = int(0.0025 * SR)
    y[:nc] += (0.55 if big else 1.0) * filt(rng.standard_normal(nc), 'bandpass', [2200, 9000]) * np.linspace(1, 0, nc)
    exc = np.zeros(n)
    exc[:48] = rng.standard_normal(48)
    b, a = signal.iirpeak(rng.uniform(800, 1000) if big else rng.uniform(1300, 2000), 8, fs=SR)
    y += 0.6 * signal.lfilter(b, a, exc)
    kf = rng.uniform(135, 165) if big else rng.uniform(185, 245)
    y += (0.7 if big else 0.4) * np.sin(2 * np.pi * kf * t) * np.exp(-t / (0.016 if big else 0.010))
    return fade(peak1(y), a=0.0004, r=0.012)


def tock(f, tau, rng, glide=0.06, glass=0.25, breath=0.35):
    """Soft pitched knock: a damped sine with a slight downward glide, a glassy partial, a breath of noise."""
    n = int(max(0.06, tau * 7) * SR)
    t = taxis(n)
    fr = f * (1 + glide * np.exp(-t / 0.008))
    y = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t / tau)
    y += glass * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (tau * 0.4))
    nb = int(0.003 * SR)
    y[:nb] += breath * filt(rng.standard_normal(nb), 'bandpass', [min(f * 1.5, 12000), min(f * 7, 18000)]) * np.linspace(1, 0, nb)
    return fade(peak1(y), a=0.0006, r=0.006)


def thump(f0, f1, tau, rng, length=None, air=0.0):
    """Low knock or whoomp: a sine falling from f0 to f1, optionally with a breath of low noise."""
    n = int((length or tau * 6) * SR)
    t = taxis(n)
    f = f1 + (f0 - f1) * np.exp(-t / (tau * 0.3))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)
    if air:
        y += air * peak1(filt(rng.standard_normal(n), 'lowpass', 900)) * np.exp(-t / (tau * 0.5))
    return fade(peak1(y), a=0.002, r=0.02)


def mix_down(*parts):
    n = max(len(p) for _, p in parts)
    y = np.zeros(n)
    for a, p in parts:
        y[:len(p)] += a * p
    return peak1(y)


def place(f, weight, rng):
    """A piece landing in its slot: a glassy tock over a soft low thup; heavier pieces are lower, with more thup."""
    return mix_down((1 - 0.35 * weight, tock(f, 0.05 + 0.03 * weight, rng, glass=0.2)),
                    (0.35 + 0.5 * weight, thump(170 - 60 * weight, 90 - 30 * weight, 0.03 + 0.03 * weight, rng)))


def paper(rng, variant=0):
    """A card or a file set down: a short dry rustle with a small body (two variants to alternate)."""
    n = int(0.06 * SR)
    t = taxis(n)
    lo, hi = (2200, 7500) if variant == 0 else (1800, 6500)
    y = filt(rng.standard_normal(n), 'bandpass', [lo, hi]) * np.exp(-t / 0.012)
    y += 0.5 * np.sin(2 * np.pi * (520 if variant == 0 else 440) * t) * np.exp(-t / 0.012)
    return fade(peak1(y), a=0.0008, r=0.01)


def slab(rng, variant=0):
    """An infrastructure slab locking in: low, short, solid (two variants to alternate)."""
    f = 104 if variant == 0 else 92
    return mix_down((1.0, thump(f * 1.6, f, 0.05, rng, length=0.3, air=0.2)),
                    (0.35, tock(f * 6.5, 0.025, rng, glass=0.1, breath=0.5)))


def whoosh(dur, f0, f1, rng, peak=0.4, width=0.8, up=2.0, down=1.6):
    n = int(dur * SR)
    return moving_band(n, f0, f1, rng, width) * arch(n, peak, up, down)


def press_click(rng):
    """A glass button pressed: a tiny click with a short low body."""
    return mix_down((1.0, tock(2400, 0.006, rng, glide=0.0, glass=0.1, breath=0.8)),
                    (0.6, thump(320, 180, 0.012, rng, length=0.08)))


def send_hit(rng):
    """Whole-frame hit 1: the sentence leaves. A low whoomp with a breath of air, settling on F1 (the fifth of Bb)."""
    n = int(0.5 * SR)
    return mix_down((1.0, thump(140, hz(29), 0.2, rng, length=0.8, air=0.25)),
                    (0.3, moving_band(n, 1600, 500, rng, 0.9) * arch(n, 0.06, 1.0, 2.2)))


def tap_hit(rng):
    """Whole-frame hit 2: Go live. Warmer and longer than the send, on the same low F (the root of the chord here)."""
    n = int(0.6 * SR)
    return mix_down((1.0, thump(120, hz(29), 0.26, rng, length=0.9, air=0.2)),
                    (0.25, moving_band(n, 1200, 420, rng, 0.9) * arch(n, 0.05, 1.0, 2.4)))


def logo_hit(rng):
    """Whole-frame hit 3: the camera is inside the pill and the mark lands. A deep, round boom on F1 under the F chord
    (with its octave, for small speakers) and a low bloom."""
    n = int(2.6 * SR)
    t = taxis(n)
    f = hz(29) + 52 * np.exp(-t / 0.09)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    y += 0.35 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR) * np.exp(-t / 0.35)
    y += 0.18 * peak1(filt(rng.standard_normal(n), 'lowpass', 700)) * arch(n, 0.04, 1.0, 3.0)
    return fade(peak1(y), a=0.002, r=0.4)


# ---------------------------------------------------------------------------------------------------------------
# Measuring (ITU-R BS.1770 / EBU R128): levels below are set by these measurements, not by ear.


def k_weight(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    return signal.lfilter(b2, a2, signal.lfilter(b1, a1, x, axis=0), axis=0)


def lufs(power):
    return float(-0.691 + 10 * np.log10(power + 1e-15))


def kpow(x):
    """Running sum of K-weighted power (both channels), so any window's loudness is one subtraction."""
    return np.concatenate([[0.0], np.cumsum((k_weight(x) ** 2).sum(axis=1))])


def window_lufs(c, a, b):
    a, b = max(0, a), min(len(c) - 1, b)
    return lufs((c[b] - c[a]) / max(1, b - a))


def loudest(c, n, win):
    """Loudest window of a clip (length n) and where it starts."""
    w = min(int(win * SR), n)
    starts = np.arange(0, max(1, n - w + 1), SR // 200)
    vals = (c[starts + w] - c[starts]) / w
    k = int(np.argmax(vals))
    return lufs(vals[k]), int(starts[k]), w


def loudness_blocks(x, win=0.4, hop=0.1):
    c = kpow(x)
    w, h = int(win * SR), int(hop * SR)
    st = np.arange(0, len(x) - w + 1, h)
    return st, -0.691 + 10 * np.log10((c[st + w] - c[st]) / w + 1e-15)


def integrated(x):
    _, lb = loudness_blocks(x)
    ms = 10 ** ((lb + 0.691) / 10)
    g = lb > -70
    g &= lb > -0.691 + 10 * np.log10(ms[g].mean()) - 10
    return float(-0.691 + 10 * np.log10(ms[g].mean()))


def true_peak(x):
    return float(20 * np.log10(np.abs(signal.resample_poly(x, 4, 1, axis=0)).max() + 1e-15))


class Placer:
    """Places a sound by level: it sits `over` LU above (or under, if negative) the sound already there at that
    moment, measured over the clip's loudest window: 0.1 s for clicks and knocks, 0.4 s for anything longer.
    `ref='global'` measures against a fixed level instead (for moments when the music has dropped away)."""

    def __init__(self, bed, global_ref):
        self.c = kpow(bed)
        self.ref = global_ref
        self.x = np.zeros((N + TAIL, 2))
        self.log = []

    def put(self, sig, frame, over, pan=0.0, label=None, ref='local'):
        st = sig if sig.ndim == 2 else stereo(sig, pan)
        win = 0.1 if len(st) < 0.15 * SR else 0.4
        own, k, w = loudest(kpow(st), len(st), win)
        at = smp(frame)
        base = self.ref if ref == 'global' else max(window_lufs(self.c, at + k, at + k + w), self.ref - 25)
        g = base + over - own
        s0, k0 = max(0, at), max(0, -at)
        k1 = min(len(st), len(self.x) - at)
        self.x[s0:at + k1] += gain(g) * st[k0:k1]
        if label:
            self.log.append({'frame': round(float(frame), 1), 'cue': label, 'target_lu': over, 'window_s': win,
                             'under_lufs': round(base, 1), 'gain_db': round(float(g), 1)})


def clip(items):
    """Mix (signal, frame offset, dB, pan) items into one stereo clip that starts at offset 0."""
    n = max(smp(f) + len(s) for s, f, _, _ in items)
    out = np.zeros((n, 2))
    for s, f, db, pan in items:
        st = s if s.ndim == 2 else stereo(s, pan)
        a = smp(f)
        out[a:a + len(st)] += gain(db) * st
    return out


# ---------------------------------------------------------------------------------------------------------------
# The score: 120 BPM house in F major, one chord a bar. Bar 1 starts on frame 30 (the first second is a pickup);
# the send (bar 3), the Go live tap (bar 13) and the end card (bar 18) fall on downbeats.

CHORD = {1: 'F', 2: 'Dm', 3: 'Bb', 4: 'C', 5: 'F', 6: 'Dm', 7: 'Bb', 8: 'C', 9: 'F', 10: 'Dm', 11: 'Bb', 12: 'C',
         13: 'F', 14: 'Dm', 15: 'Bb', 16: 'Gm', 17: 'C', 18: 'F'}  # bars 16-18: ii - V - I into the end card
PAD = {'F': [53, 60, 64, 67, 69], 'Dm': [50, 53, 60, 64, 69], 'Bb': [46, 53, 60, 62, 69], 'C': [48, 55, 58, 62, 65],
       'Gm': [55, 58, 62, 65, 69]}
ARP = {'F': [65, 69, 72, 76, 79], 'Dm': [62, 65, 69, 72, 76], 'Bb': [58, 62, 65, 69, 72], 'C': [60, 65, 67, 70, 74],
       'Gm': [62, 65, 67, 70, 74]}
ROOT = {'F': 41, 'Dm': 38, 'Bb': 34, 'C': 36, 'Gm': 31}  # the bass climbs G1 - C2 - F2 into the end card
ARP8 = [0, 2, 4, 2, 1, 3, 4, 3]  # chord-tone index per eighth
ACC8 = [1.0, 0.5, 0.68, 0.92, 0.5, 0.68, 0.9, 0.58]  # a 3-3-2 lilt
ARP16 = [0, 2, 4, 2, 1, 3, 4, 3, 0, 2, 4, 3, 1, 4, 3, 2]
ACC16 = [1.0, 0.42, 0.62, 0.45, 0.8, 0.42, 0.62, 0.45, 0.92, 0.42, 0.62, 0.45, 0.8, 0.42, 0.7, 0.5]
BASS16 = [(2, 0, 1.7, 1.0), (6, 0, 1.7, 0.88), (10, 12, 1.5, 0.84), (14, 0, 1.4, 0.9), (15, 7, 0.7, 0.55)]  # offbeats

SEND, TAP, PUSH, HIT = TL['send'], TL['tap'], TL['push'], TL['hit']
TAP_ROLL = TAP - 2 * BEAT  # the two beats before the tap: a snare roll, no kick, no bass
LAST = HIT - 2 * BEAT  # the last two beats of the dive: the roll and the riser alone
CUT = HIT - 3  # a tenth of a second of silence before the end card
TYPING2 = (TL['prompt2'][0] - 2, TL['send2'])  # the change is typed: the clap and the open hats rest


def bar_at(bar):
    return DOWN + (bar - 1) * BAR


def bar_of(frame):
    return int((frame - DOWN) // BAR) + 1


def beat_frames(a, b, step=BEAT, offset=0.0):
    """Frames on the grid (every `step` from the downbeat, plus `offset`) in [a, b)."""
    k0 = int(np.ceil((a - DOWN - offset) / step - 1e-9))
    out = []
    k = k0
    while DOWN + offset + k * step < b - 1e-9:
        out.append(DOWN + offset + k * step)
        k += 1
    return out


def in_any(fr, spans):
    return any(a <= fr < b for a, b in spans)


# Balance where everything plays (bar 9), against the kick; the moments around it are set against that groove.
STEM_LU = {'kick': 0.0, 'bass': -1.5, 'clap': -7.5, 'hats': -10.5, 'pad': -6.0, 'arp': -8.5}
PERC_LU = -13.0  # shaker and rim in bar 13, against the kick there
KICK_LP_LU = -9.0  # the muffled kick under the typing (bars 1-2), against the kick in bar 9
EVENT_LU = {'roll': -2.5, 'crash': -5.0, 'riser': -4.0, 'swell': -6.0}  # loudest 0.4 s, against the bar-9 groove
END_LU = -3.0  # the end chord (bar 18), against the bar-9 groove
SENDS = {'pad': -10.0, 'arp': -9.0, 'bells': -4.0, 'end': -7.0, 'clap': -14.0, 'roll': -12.0}  # to the reverbs, dB


def score():
    rng = np.random.default_rng(1)
    names = ('pad', 'arp', 'bass', 'kick', 'kicklp', 'clap', 'hats', 'perc', 'roll', 'crash', 'riser', 'swell', 'end')
    B = {n: Bus(n) for n in names}

    # ---- Drums. Bars 1-2: a muffled four-on-the-floor under the typing, then one empty beat before the send.
    kick_s = kick_drum(rng)
    kicks_lp = beat_frames(DOWN, SEND - BEAT)
    for fr in kicks_lp:
        B['kicklp'].add(kick_s, fr)
    B['kicklp'].x = filt(B['kicklp'].x, 'lowpass', 260, order=4)
    # From the send: the full kick on every beat, except the two beats before the tap and the last two of the dive.
    kicks = [fr for fr in beat_frames(SEND, LAST) if not TAP_ROLL <= fr < TAP]
    for fr in kicks:
        B['kick'].add(kick_s, fr)
    claps = [fr for fr in beat_frames(SEND, bar_at(17), offset=BEAT) if (fr - DOWN) % (2 * BEAT) == BEAT
             and not TAP_ROLL <= fr < TAP and not TYPING2[0] <= fr < TYPING2[1]]
    clap_s = [clap_drum(rng) for _ in range(2)]
    for k, fr in enumerate(claps):
        B['clap'].add(clap_s[k % 2], fr, db=-0.6 * (k % 2))
    # A gentle saturator on the clap, as on a desk: its sharpest peaks come down about 2 dB and its loudness hardly
    # moves, so the master limiter has less to do where the clap and the kick land together.
    pk = np.abs(B['clap'].x).max()
    B['clap'].x = np.tanh(B['clap'].x / pk) * pk
    closed = [hat(rng) for _ in range(4)]
    opened = [hat(rng, open_=True) for _ in range(3)]
    for k, fr in enumerate(beat_frames(DOWN, SEND - BEAT, offset=BEAT / 2)):  # bars 1-2: quiet offbeat ticks
        B['hats'].add(closed[k % 4], fr, db=-9 - 1.5 * (k % 2), pan=0.2)
    for k, fr in enumerate(beat_frames(SEND, bar_at(17), offset=BEAT / 2)):  # the open hat on every offbeat
        if not TAP_ROLL <= fr < TAP and not TYPING2[0] <= fr < TYPING2[1]:
            B['hats'].add(opened[k % 3], fr, db=-2.5 - 0.8 * (k % 2), pan=0.12)
    for k, fr in enumerate(beat_frames(TL['slabs'][0], LAST, step=S16)):  # 16ths from the infrastructure layer
        step = int(round((fr - DOWN) / S16)) % 4
        if step == 2 or TAP_ROLL <= fr < TAP:
            continue
        B['hats'].add(closed[k % 4], fr + 0.12 * (step == 1), db={0: -5.0, 1: -10.0, 3: -8.0}[step], pan=-0.15)
    shk = [shaker(rng) for _ in range(2)]
    for k, fr in enumerate(beat_frames(TL['replay'], TL['landed'], step=S16) + beat_frames(TAP, bar_at(15), step=S16)):
        B['perc'].add(shk[k % 2], fr + 0.15 * (k % 2), db=-3.0 if k % 2 else 0.0, pan=0.3)
    for fr in beat_frames(TAP, bar_at(15), step=BAR / 2, offset=3 * S16):  # a rim on the 'a' of beats 1 and 3
        B['perc'].add(tock(hz(84), 0.018, rng, glide=0.0, glass=0.3, breath=0.6), fr, db=2.0, pan=-0.35)

    # Rolls: two beats into the tap (16ths, then 32nds); six beats into the end card (8ths, 16ths, 32nds), rising.
    def roll(frames, tune0, tune1, label):
        for k, fr in enumerate(frames):
            u = k / max(1, len(frames) - 1)
            s = snare_drum(rng, tune=tune0 + (tune1 - tune0) * u)
            s = filt(s, 'highpass', 180 + 900 * u ** 2)
            B['roll'].add(s, fr, db=-16 * (1 - u) ** 1.4, pan=0.0, label=label if k == 0 else None)
    roll(beat_frames(TAP_ROLL, TAP_ROLL + BEAT, step=S16) + beat_frames(TAP_ROLL + BEAT, TAP - 1, step=S16 / 2),
         1.0, 1.25, 'roll into the tap')
    roll(beat_frames(PUSH, bar_at(17), step=BEAT / 2) + beat_frames(bar_at(17), LAST, step=S16)
         + beat_frames(LAST, CUT, step=S16 / 2), 1.0, 1.6, 'roll into the end card')

    # Cymbals on the three hits; a reversed one draws the send in.
    cym = [cymbal(rng), cymbal(rng)]
    B['crash'].add(cym[0], SEND, db=-2.0, label='crash: send')
    B['crash'].add(cym[1], TAP, db=-3.0, label='crash: tap')  # under the bells and the returning groove
    B['crash'].add(cym[0], HIT, db=0.0, label='crash: end card')
    rv = cym[1][:int(0.95 * SR)][::-1].copy()
    rv = fade(rv * np.linspace(0.2, 1.0, len(rv)) ** 2, a=0.05, r=0.004)
    B['crash'].add(rv, SEND - len(rv) * FPS / SR, db=-3.0, label='reversed cymbal into the send')

    # The dive: air rising, and the end chord's reverb reversed, both cut a tenth of a second before the hit.
    B['riser'].add(build_riser((CUT - PUSH) / FPS, rng), PUSH, label='riser: the dive')
    burst = pad_chord(PAD['F'] + [72, 76], 0.06, rng, attack=0.005, release=0.08, cutoff=4200)
    wet = reverb(np.pad(burst, ((0, 3 * SR), (0, 0))), HALL)
    rev = fade(wet[:smp(CUT - LAST)][::-1], a=0.25, r=0.006)
    B['swell'].add(rev / (np.abs(rev).max() + 1e-12), LAST, label='swell into the end card')

    # ---- Bass: long soft notes under the typing, then offbeat eighths from the send; out for the tap's roll, a long
    # C for the dive's first half, then nothing until the end card.
    for bar in (1, 2):
        B['bass'].add(bass_note(ROOT[CHORD[bar]], 1.9 if bar == 1 else 1.35, 0.42, decay=1.6), bar_at(bar))
    for bar in range(3, 17):
        for step, iv, length, v in BASS16:
            fr = bar_at(bar) + step * S16
            if TAP_ROLL <= fr < TAP:
                continue
            B['bass'].add(bass_note(ROOT[CHORD[bar]] + iv, length * S16 / FPS, v, decay=0.35), fr)
    B['bass'].add(bass_note(ROOT['C'], 0.95, 0.9, decay=1.2), bar_at(17))

    # ---- Pad: a chord a bar from frame 0 (the first one carries the pickup) to the dive.
    for bar in range(1, 18):
        start = 0 if bar == 1 else bar_at(bar)
        dur = (bar_at(bar + 1) - start) / FPS if bar < 17 else (CUT - bar_at(17)) / FPS
        B['pad'].add(pad_chord(PAD[CHORD[bar]], dur, rng, attack=0.35 if bar == 1 else (0.8 if bar == 2 else 0.12),
                               release=1.2 if bar < 17 else 0.02, cutoff=9000), start)

    # ---- Arpeggio: eighths from the unfold, sixteenths from the code flips, out for the tap's roll, eighths again for
    # the change, gone for the dive's last two beats.
    def arp_at(fr, step16):
        bar = bar_of(fr)
        if fr < TL['flip1'] or fr >= bar_at(15):
            if step16 % 2:
                return None
            k = step16 // 2
            return ARP[CHORD[bar]][ARP8[k]], ACC8[k], 1.6
        return ARP[CHORD[bar]][ARP16[step16]], ACC16[step16], 0.9
    for fr in beat_frames(TL['unfold'], LAST, step=S16):
        if TAP_ROLL <= fr < TAP:
            continue
        step16 = int(round((fr - DOWN) / S16)) % 16
        note = arp_at(fr, step16)
        if note is None:
            continue
        m, acc, length = note
        vel = acc * (0.62 if fr < TL['agents'][0] else 0.82 if fr < bar_at(15) else 0.7)
        B['arp'].add(keys(m, vel, rng, length=length), fr + 0.1 * (step16 % 2), pan=0.18 if step16 % 4 >= 2 else -0.18)

    # ---- The pumping: pad, bass and arpeggio dip on every kick (lightly under the muffled one).
    kick_list = [(fr, 0.3) for fr in kicks_lp] + [(fr, 1.0) for fr in kicks]
    B['pad'].x *= duck(kick_list, 0.5, 0.11)[:, None]
    B['bass'].x *= duck([(fr, 1.0) for fr in kicks], 0.55, 0.07)[:, None]
    B['arp'].x *= duck(kick_list, 0.25, 0.08)[:, None]
    # The pad: dark under the typing, open from the send, opening right up through the dive.
    B['pad'].x = tv_lowpass(B['pad'].x, [(0, 1200), (SEND - 2, 1500), (SEND + 1, 2800), (PUSH, 2800), (CUT, 8000), (END + 120, 8000)])
    B['pad'].x *= automation([(0, -2), (SEND - 2, -2), (SEND, 0), (PUSH, 0), (CUT - 1, 2.5), (CUT, 2.5)])[:, None]
    B['arp'].x *= automation([(0, 0), (TAP, 0), (TAP + 2, 1), (bar_at(15) - 1, 1), (bar_at(15), -2.5), (PUSH, -2.5), (LAST, 0)])[:, None]

    # ---- End card: Fmaj9 (with C5 and E5) blooms on the hit and rings to the end, over a low F that takes over from
    # the boom.
    hold = (END - HIT) / FPS
    B['end'].add(pad_chord(PAD['F'] + [72, 76], hold, rng, attack=0.03, release=1.2, cutoff=3400), HIT)
    low = bass_note(ROOT['F'], hold, 0.55, decay=3.0)
    nl = int(0.6 * SR)  # the boom (on the same F) carries the attack; the low F takes over as the boom fades
    low[:nl] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, nl))
    B['end'].add(low, HIT)

    # ---- Balance: measured in bar 9 against the kick.
    a9, b9 = smp(bar_at(9)), smp(bar_at(10))
    lv = {k: window_lufs(kpow(B[k].x), a9, b9) for k in STEM_LU}
    g = {k: lv['kick'] + v - lv[k] for k, v in STEM_LU.items()}
    a13, b13 = smp(bar_at(13)), smp(bar_at(14))
    g['perc'] = window_lufs(kpow(B['kick'].x), a13, b13) + PERC_LU - window_lufs(kpow(B['perc'].x), a13, b13)
    g['kicklp'] = lv['kick'] + KICK_LP_LU - window_lufs(kpow(B['kicklp'].x), smp(bar_at(1)), smp(bar_at(3) - BEAT))
    groove = sum(gain(g[k]) * B[k].x for k in STEM_LU)
    level = window_lufs(kpow(groove), a9, b9)
    for k, v in EVENT_LU.items():
        g[k] = level + v - loudest(kpow(B[k].x), len(B[k].x), 0.4)[0]
    g['end'] = level + END_LU - window_lufs(kpow(B['end'].x), smp(HIT), smp(HIT + BAR))

    # The groove and everything before the end card stops a tenth of a second before the hit (reverbs included).
    pre = ('pad', 'arp', 'bass', 'kick', 'kicklp', 'clap', 'hats', 'perc', 'roll', 'riser', 'swell')
    gate = automation([(0, 0), (CUT - 0.6, 0), (CUT, -60), (HIT - 0.05, -60), (HIT, 0)])[:, None]
    gate[smp(HIT):] = 0.0  # nothing of the groove rings on into the end card
    bed_pre = sum(gain(g[k]) * B[k].x for k in pre)
    sent_pre = (gain(g['pad'] + SENDS['pad']) * B['pad'].x + gain(g['arp'] + SENDS['arp']) * B['arp'].x)
    room_pre = gain(g['clap'] + SENDS['clap']) * B['clap'].x + gain(g['roll'] + SENDS['roll']) * B['roll'].x
    pre_mix = gate * (bed_pre + reverb(sent_pre, HALL) + reverb(room_pre, ROOM))
    bed = pre_mix + gain(g['crash']) * B['crash'].x + gain(g['end']) * B['end'].x

    # Bells on the moments that matter, each a set number of LU over the bed at that moment. The end motif rises
    # C - F - A: the mark lands, the ring draws round it, the tagline; the name's letters sparkle in between.
    bells = Placer(bed, level)
    bells.put(bell(81, rng), 0, -8, 0, 'bell: first frame (A5)', ref='global')  # the pad is only starting
    bells.put(clip([(bell(84, rng), 0, 0, 0.2), (bell(89, rng), 2, -5, 0.25)]), TL['landed'], -0.5, label='bells: 40/40 (C6, F6)')
    bells.put(clip([(bell(77, rng), 0, 0, 0.15), (bell(84, rng), 1, -5, 0.2)]), TAP, -2, label='bells: Go live (F5, C6)')
    bells.put(bell(72, rng, tau=2.4), HIT, +1, 0, 'bell: the mark lands (C5)')
    bells.put(bell(77, rng, tau=2.4), TL['slide'], 0, 0, 'bell: the ring draws (F5)')
    letters = [(bell(m, rng, tau=0.7, index=0.6, length=1.6), 2 * i, -1.5 * i, pan_x(778 + 73 * i))  # "Diablo", centred
               for i, m in enumerate([81, 84, 88, 89, 91, 93])]
    bells.put(clip(letters), TL['wordIn'], -7, label='sparkle: the name rises (A5 - A6)')
    bells.put(bell(81, rng, tau=2.6), TL['taglineIn'], -1, 0, 'bell: the tagline (A5)')

    sent = (gain(SENDS['bells']) * bells.x + gain(g['end'] + SENDS['end']) * B['end'].x
            + gain(g['crash'] - 12.0) * B['crash'].x)
    music = bed + bells.x + reverb(sent, HALL)
    stems = {k: gain(g[k]) * B[k].x for k in names}
    stems['bells'] = bells.x
    return music, stems, bells.log, {k: round(float(v), 1) for k, v in g.items()}


# ---------------------------------------------------------------------------------------------------------------
# The interface sound, cue by cue: frames from the film's own timeline, levels against the music under each one.
# Pieces land on the beat with the kick under them, so their sounds keep out of the kick's low end.


def sound_effects(music):
    rng = np.random.default_rng(2)
    fx = Placer(music, integrated(music))

    def typing(frames, text, x0):
        """Keystrokes on the typed characters' frames. The film types 30 characters a second, so every other key
        is much softer and each is nudged by a few milliseconds: it reads as quick typing, not a buzz."""
        f0 = frames[0]
        items = []
        for i, (fr, ch) in enumerate(zip(frames, text)):
            accent = 1.0 if i % 2 == 0 else 0.42
            db = 20 * np.log10(accent * rng.uniform(0.75, 1.0)) + (2.0 if ch == ' ' else 0.0)
            items.append((key_sound(ch, rng), max(0.0, fr - f0 + rng.uniform(-0.12, 0.12)), db, pan_x(x0 + 17 * (i % 62), 0.35)))
        return items

    def light(sig):
        """Keep a sound that lands on a kick out of the kick's range."""
        return filt(sig, 'highpass', 160)

    # Shots 1-2: the sentence is typed and sent.
    keys1 = typing(TL['line1'], CUES['text']['prompt'][0], LAY['typeX'])
    keys1.append((key_sound('\n', rng), TL['newline'] - TL['line1'][0], 3, pan_x(LAY['typeX'] + 460, 0.35)))
    keys1 += [(s, f + TL['line2'][0] - TL['line1'][0], db, p) for s, f, db, p in typing(TL['line2'], CUES['text']['prompt'][1], LAY['typeX'])]
    fx.put(clip(keys1), TL['line1'][0], -1, label='typing: the sentence')
    fx.put(clip([(press_click(rng), 0, -9, pan_x(LAY['send'])), (send_hit(rng), 2, 0, pan_x(LAY['send'], 0.25))]),
           TL['send'] - 2, -1, label='send: press and whoomp (hit 1)')
    fx.put(whoosh(0.34, 500, 2200, rng, peak=0.35), TL['chip'] + 2, -9, 0.05, 'bar lifts into the chip')

    # Shot 3: the plan.
    fx.put(paper(rng, 0), TL['planIn'], -8, 0, 'plan card')
    for i, (fr, m) in enumerate(zip(TL['planRows'], [72, 74, 77, 79, 81])):
        fx.put(tock(hz(m), 0.045, rng, glide=0.0, glass=0.18, breath=0.2), fr, -7 - 0.5 * i, 0, f'plan row {i + 1}')
    fx.put(whoosh(0.5, 320, 1300, rng, peak=0.45, width=1.0), TL['unfold'] - 2, -8, 0, 'plan unfolds')

    # Shot 4: the build lands on the beats; repeats step down.
    for i, (fr, m) in enumerate(zip(TL['agents'], [65, 69, 72])):
        fx.put(light(place(hz(m), 0.3, rng)), fr, -4 - 0.5 * i, pan_x(LAY['agents'][i]), f'agent {i + 1} lands')
    fx.put(tock(hz(84), 0.03, rng, glide=0.0, glass=0.1, breath=0.25), TL['chain'], -12, 0, 'agents chain')
    t0 = TL['tools'][0]
    cascade = [(tock(hz(m), 0.04, rng, glide=0.02, glass=0.2), fr - t0, -0.5 * j, pan_x(x))
               for j, (fr, x, m) in enumerate(zip(TL['tools'], LAY['tools'], [74, 77, 81, 84]))]
    fx.put(clip(cascade), t0, -6, label='tools land (cascade)')
    fx.put(light(mix_down((1.0, thump(240, 150, 0.06, rng, length=0.35, air=0.3)), (0.3, whoosh(0.35, 700, 1800, rng, peak=0.2)))),
           TL['chamber'], -6, 0, 'knowledge chamber opens')
    for k, fr in enumerate(TL['files']):
        fx.put(paper(rng, k % 2), fr + 1, -7 - k, pan_x(LAY['files'][k]), f'file {k + 1}')
    for k, fr in enumerate(TL['slabs']):
        fx.put(light(slab(rng, k % 2)), fr, -5 - 0.5 * k, pan_x(LAY['slabs'][k]), f'slab {k + 1}')

    # Code flips: the card turns to its code and back (two different turns, so they do not repeat).
    for at, hold, x, k in ((TL['flip1'], 42, LAY['agents'][1], 0), (TL['flip2'], 32, LAY['db'], 1)):
        fx.put(whoosh(0.36, 900 + 150 * k, 2600 + 200 * k, rng, peak=0.55, width=0.9), at + 6, -7, pan_x(x), f'flip {k + 1}: to code')
        fx.put(paper(rng, k), at + 20, -9, pan_x(x), f'flip {k + 1}: settles')
        fx.put(whoosh(0.32, 2300 - 150 * k, 850, rng, peak=0.5, width=0.9), at + 18 + hold + 2, -9, pan_x(x), f'flip {k + 1}: back')

    # Shot 5: proof.
    fx.put(paper(rng, 1), TL['testsIn'], -8, pan_x(LAY['tests']), 'tests panel')
    sweep_n = int(34 / FPS * SR)
    sw = moving_band(sweep_n, 3800, 7200, rng, 0.8) * arch(sweep_n, 0.5, 1.6, 1.6)
    fx.put(moving_pan(sw, pan_x(cam_x(90)), pan_x(cam_x(1090))), TL['sweep'], -10, label='sweep across the system')
    for r, fr in enumerate(CUES['testRows']):
        fx.put(tock(hz(84 if r % 2 == 0 else 81), 0.03, rng, glide=0.0, glass=0.15, breath=0.3), fr, -7 - 0.3 * r,
               pan_x(LAY['tests']), f'test row {r + 1}')

    # Shot 6: live.
    fx.put(light(place(hz(60), 0.5, rng)), TL['goLiveIn'], -6, pan_x(LAY['goLive']), 'Go live appears')
    fx.put(clip([(press_click(rng), 0, -9, pan_x(LAY['goLive'])), (tap_hit(rng), 1, 0, pan_x(LAY['goLive'], 0.25))]),
           TL['tap'] - 1, -2.5, label='Go live: press and whoomp (hit 2)')
    dots_x = [cam_x(x) for x in LAY['agents'] + LAY['slabs']]
    lights = [(tock(hz(m), 0.035, rng, glide=0.0, glass=0.15, breath=0.15), fr - CUES['lights'][0], 0, pan_x(dots_x[n]))
              for n, (fr, m) in enumerate(zip(CUES['lights'], [77, 79, 81, 84, 86, 89, 91, 93]))]
    fx.put(clip(lights), CUES['lights'][0], -6, label='status lights (8)')
    fx.put(paper(rng, 0), TL['chatIn'], -8, pan_x(LAY['chat']), 'chat panel')
    fx.put(tock(hz(76), 0.05, rng, glide=0.15, glass=0.12, breath=0.2), TL['msgUser'], -4, pan_x(LAY['chat']), 'message in')
    fx.put(tock(hz(72), 0.05, rng, glide=0.15, glass=0.12, breath=0.2), TL['msgAgent'], -4, pan_x(LAY['chat']), 'reply')

    # Shot 7: the change.
    fx.put(whoosh(0.3, 600, 1800, rng, peak=0.4), TL['bar2In'], -9, pan_x(LAY['bar2']), 'second bar')
    fx.put(clip(typing(TL['prompt2'], CUES['text']['prompt2'], LAY['type2X'])), TL['prompt2'][0], -2, label='typing: the change')
    fx.put(clip([(press_click(rng), 0, -6, pan_x(LAY['bar2'])), (thump(150, hz(34), 0.12, rng, length=0.5, air=0.3), 2, 0, pan_x(LAY['bar2'], 0.25))]),
           TL['send2'] - 2, -2, label='send 2: press and small whoomp')
    rip_n = int(0.95 * SR)
    rip = moving_band(rip_n, 2600, 900, rng, 0.9) * arch(rip_n, 0.25, 1.5, 1.8)
    fx.put(moving_pan(rip, pan_x(1170), pan_x(cam_x(125))), TL['ripple'], -6, label='ripple through the system')
    fx.put(clip([(tock(hz(81), 0.04, rng, glide=0.0, glass=0.15, breath=0.2), 0, 0, pan_x(LAY['bar2'])),
                 (tock(hz(84), 0.05, rng, glide=0.0, glass=0.15, breath=0.1), 1.6, -2, pan_x(LAY['bar2']))]),
           TL['version'], -6, label='version chip')

    # Shot 8: the camera is inside the pill; the mark lands with the boom.
    fx.put(logo_hit(rng), TL['hit'], 0, 0, 'mark lands: boom (hit 3)')
    return fx.x + gain(-16.0) * reverb(fx.x, ROOM), fx.log


# ---------------------------------------------------------------------------------------------------------------
# Master


def limiter(x, ceiling_db, look_ms=5.0, release_ms=150.0):
    """True-peak limiter: 4x oversampled detection, look-ahead with a smooth attack, slow release."""
    c = float(gain(ceiling_db))
    up = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(axis=1)[:len(x) * 4].reshape(len(x), 4).max(axis=1)
    need = np.minimum(1.0, c / np.maximum(up, 1e-12))
    look = max(1, int(look_ms * 1e-3 * SR))
    g = uniform_filter1d(minimum_filter1d(need, 2 * look + 1, mode='nearest'), look, mode='nearest')
    # Release: the gain follows any drop at once and recovers towards g with the release time constant. It only
    # differs from 1 near peaks, so the recursion runs on those samples and the gaps recover in closed form.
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
    return x * out[:, None], float(20 * np.log10(out.min())), out


def finish(x):
    """Trim to the film's length: clean start, a one-second fade to silence at the end, rumble removed."""
    x = filt(x, 'highpass', 28)[:N].copy()
    x[:96] *= np.linspace(0, 1, 96)[:, None]
    nf = int(1.0 * SR)
    x[N - nf:] *= (0.5 + 0.5 * np.cos(np.linspace(0, np.pi, nf)))[:, None]
    return x


def write(name, x):
    wavfile.write(os.path.join(OUT, name), SR, x.astype(np.float32))


def main():
    os.makedirs(OUT, exist_ok=True)
    music, stems, bell_log, stem_gains = score()
    music = finish(music)
    # Room for hit 2: the music dips 3 dB under the Go live whoomp and is back within half a second, as a sidechain
    # would do; otherwise the kick, crash and bells landing with it make the master limiter pull the whole mix down.
    music *= duck([(TAP, 1.0)], 1.0 - float(gain(-3.0)), 0.12)[:N, None]
    sfx, fx_log = sound_effects(music)
    sfx = finish(sfx)

    # Master: gain to -14 LUFS, then the true-peak limiter; repeat so the limiter's work is made up. The effects
    # have their own limiter first (as on a mixing desk), so their transients do not duck the music.
    g_db = TARGET_LUFS - integrated(music + sfx)
    for _ in range(4):
        fx_lim, gr_fx, fx_curve = limiter(sfx * gain(g_db), FX_CEILING_DBTP, look_ms=2.0, release_ms=60.0)
        mix, gr, g_curve = limiter(music * gain(g_db) + fx_lim, CEILING_DBTP)
        err = TARGET_LUFS - integrated(mix)
        if abs(err) < 0.03:
            break
        g_db += err
    nomusic, gr_nm, _ = limiter(fx_lim, CEILING_DBTP)
    m_lvl, s_lvl = music * gain(g_db), fx_lim
    write('mix.wav', mix)
    write('nomusic.wav', nomusic)
    write('music.wav', m_lvl)
    write('sfx.wav', s_lvl)

    # Report: overall numbers, each shot's loudest 3 s, the stems in bar 9, and every cue against what is under it.
    st, st_mix = loudness_blocks(mix, 3.0, 0.1)
    _, st_music = loudness_blocks(m_lvl, 3.0, 0.1)
    _, st_sfx = loudness_blocks(s_lvl, 3.0, 0.1)
    centre = (st + 1.5 * SR) / SR * FPS
    shots = []
    for s in CUES['shots']:
        sel = (centre >= s['from']) & (centre < s['to'])
        nearest = not sel.any()  # a shot shorter than the windows' first centre (shot 1): the window nearest its middle
        if nearest:
            sel = np.zeros_like(sel)
            sel[int(np.argmin(np.abs(centre - (s['from'] + s['to']) / 2)))] = True
        shots.append({'shot': f"{s['id']} {s['name']}", 'mix': round(float(np.max(st_mix[sel])), 1),
                      'music': round(float(np.max(st_music[sel])), 1), 'sfx': round(float(np.max(st_sfx[sel])), 1),
                      'window': 'nearest 3 s' if nearest else 'loudest 3 s'})
    a9, b9 = smp(bar_at(9)), smp(bar_at(10))
    stems_bar9 = {k: round(window_lufs(kpow(v[:N] * gain(g_db)), a9, b9), 1) for k, v in stems.items() if k in STEM_LU}
    gr_frames = np.flatnonzero(g_curve < gain(-0.1)) / (SR / FPS)
    report = {
        'integrated_lufs': round(integrated(mix), 2),
        'true_peak_dbtp': round(true_peak(mix), 2),
        'master_gain_db': round(float(g_db), 2),
        'limiter_max_reduction_db': round(gr, 2),
        'fx_limiter_max_reduction_db': round(gr_fx, 2),
        'limiter_frames_over_0_1_db': sorted({int(f) for f in gr_frames}),
        'nomusic_integrated_lufs': round(integrated(nomusic), 2),
        'nomusic_true_peak_dbtp': round(true_peak(nomusic), 2),
        'nomusic_limiter_max_reduction_db': round(gr_nm, 2),
        'music_integrated_lufs': round(integrated(m_lvl), 2),
        'stem_gains_db': stem_gains,
        'stems_bar9_lufs': stems_bar9,
        'shots_loudest_3s_lufs': shots,
        'cues': sorted(bell_log + fx_log, key=lambda c: c['frame']),
        'samples': int(N),
        'seconds': N / SR,
    }
    print(json.dumps({k: v for k, v in report.items() if k not in ('cues', 'shots_loudest_3s_lufs', 'limiter_frames_over_0_1_db')}))
    fr = report['limiter_frames_over_0_1_db']
    runs = []
    for f in fr:
        if runs and f == runs[-1][1] + 1:
            runs[-1][1] = f
        else:
            runs.append([f, f])
    print('master limiter works (frames, max dB):', ', '.join(
        f"{a}-{b} ({20 * np.log10(g_curve[smp(a):smp(b + 1)].min()):.1f})" for a, b in runs) or 'nowhere')
    for s in shots:
        print(f"  {s['shot']:<12} mix {s['mix']:6.1f}  music {s['music']:6.1f}  sfx {s['sfx']:6.1f}  ({s['window']}, LUFS)")
    for c in report['cues']:
        a = smp(c['frame'])
        c['fx_limiter_db'] = round(float(20 * np.log10(fx_curve[a:a + SR // 2].min())), 1)
        c['master_limiter_db'] = round(float(20 * np.log10(g_curve[a:a + SR // 2].min())), 1)
        print(f"  {c['frame']:7.1f}  {c['cue']:<36} target {c['target_lu']:+5.1f} LU over {c['under_lufs']:6.1f}  gain {c['gain_db']:6.1f} dB  limiters fx {c['fx_limiter_db']:5.1f} master {c['master_limiter_db']:5.1f}")
    with open(os.path.join(OUT, 'report.json'), 'w') as fh:
        json.dump(report, fh, indent=1)


if __name__ == '__main__':
    main()
