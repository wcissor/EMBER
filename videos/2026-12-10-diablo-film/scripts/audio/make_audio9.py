#!/usr/bin/env python3
"""Score and sound for the v9 Diablo film (1920 x 1080, 49 s), synthesised in code: no samples, no third-party audio,
nothing from the reference film. The instruments, the effects, the loudness measures and the limiter are v8's
(make_audio8.py), copied here so that the two films' sound can change apart.

Reads the film's cues (build/cues9.<lang>.json, written by remotion/scripts/cues9.mjs from the same code the picture
runs) and writes, at 48 kHz, into build/audio9/<lang>/:
  music.wav    the score: 120 BPM in F major, a chord a bar. Under the opening only a soft, dark V chord: the first
               ask and Diablo's answer are the interface sound over it, and a reversed swell draws in the name. The
               groove comes in on the first downbeat as the send button becomes the bull's tile (frame 180): a soft kick, a sixteenth-note
               pulse, a round bass, a warm chord, and bells as the bull draws itself, the wordmark writes in and the
               line comes. Claps, offbeat bass and glass keys join for the shop's inbox; at night the kick is muffled,
               the chord darkens and the clock ticks the hours on the eighths. A breath (no pulse) as the morning card
               lands; the question waits on V over a light pulse, a reversed cymbal and a beat of snare; the tap
               answers on I and the work drops in, a bell for each step done, higher each time. A rest while the phone
               goes and the second ask is typed; the groove back as the reminder's card opens; softer in the evening,
               Mom's answer and the heart on I. A breath before the end, a riser, and the end chord on the bull with
               the bells of the name again, ringing out.
  sfx.wav      the interface sound: dry, quiet, one designed sound per reveal; Diablo's clicks, taps and typing
  mix.wav      the master: -14 LUFS integrated, true peak at most -1 dBTP; the music sits 2 dB under the interface
               sound and dips 3 dB more under each interface cue
  nomusic.wav  the sound effects alone at the master's gain, so music laid under them sits the same
  report.json  loudness, true peak, limiter work and each cue's level against the music
Music and nomusic stems are written at the master's gain, so music.wav + nomusic.wav is the mix before limiting.

No whole-frame hits: the strongest moments are the music's entry under the name and the tap on the refund. The
languages differ only in the typing and the positions.

Usage (from the project folder): python3 scripts/audio/make_audio9.py [en|az]
Every random choice is seeded, so a run always gives the same sound.
"""
import json
import math
import os
import sys

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.abspath(os.path.join(HERE, '..', '..'))
LANG = sys.argv[1] if len(sys.argv) > 1 else 'en'
OUT = os.path.join(PROJECT, 'build', 'audio9', LANG)
with open(os.path.join(PROJECT, 'build', f'cues9.{LANG}.json')) as fh:
    CUES = json.load(fh)

FPS = CUES['fps']
TL = CUES['tl']
LAY = CUES['layout']
WIDTH = LAY['width']  # 1920
BEAT = CUES['beat']  # 15 frames = 0.5 s at 120 BPM
BAR = 4 * BEAT  # 60 frames = 2 s
DOWN = CUES['downbeat']  # the grid starts on frame 0: bar k starts on frame 60(k - 1); the music starts on bar 4
S16 = BEAT / 4  # a sixteenth: 3.75 frames
END = CUES['duration']  # 1470 frames
N = END * SR // FPS  # 2,352,000 samples
TAIL = 4 * SR  # room for tails past the end; the final fade trims them

TARGET_LUFS = -14.0
MUSIC_DB = -2.0  # the music against the interface sound, after the cues are placed (so the cues read clearly)
UI_DUCK_DB = -3.0  # the music dips this much under each interface cue and is back within about half a second
CEILING_DBTP = -1.8  # the limiter's true-peak ceiling: 0.8 dB of room under -1 dBTP for the AAC encode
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
    return float(np.clip((x - WIDTH / 2) / (WIDTH / 2) * width, -1.0, 1.0))


def stereo(y, pan=0.0):
    """Mono to stereo, constant power; centre keeps the mono level in both channels."""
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


def whoosh(dur, f0, f1, rng, peak=0.4, width=0.8, up=2.0, down=1.6):
    n = int(dur * SR)
    return moving_band(n, f0, f1, rng, width) * arch(n, peak, up, down)


def press_click(rng):
    """A glass button pressed: a tiny click with a short low body."""
    return mix_down((1.0, tock(2400, 0.006, rng, glide=0.0, glass=0.1, breath=0.8)),
                    (0.6, thump(320, 180, 0.012, rng, length=0.08)))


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
        self.duck = []  # frames of the cues the music ducks under (where each one is loudest)

    def put(self, sig, frame, over, pan=0.0, label=None, ref='local', own=None, duck=False):
        """`own`, if given, is the clip's level to set against the bed instead of its measured loudest window (typing
        is levelled by the keystroke, not by the burst). `duck`: the music dips under this cue (see UI_DUCK_DB)."""
        st = sig if sig.ndim == 2 else stereo(sig, pan)
        win = 0.1 if len(st) < 0.15 * SR else 0.4
        measured, k, w = loudest(kpow(st), len(st), win)
        own = measured if own is None else own
        at = smp(frame)
        base = self.ref if ref == 'global' else max(window_lufs(self.c, at + k, at + k + w), self.ref - 25)
        g = base + over - own
        s0, k0 = max(0, at), max(0, -at)
        k1 = min(len(st), len(self.x) - at)
        self.x[s0:at + k1] += gain(g) * st[k0:k1]
        if duck:
            self.duck.append(frame + k * FPS / SR)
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
# More interface sounds for this film


def blip(f, rng, rise=0.3, tau=0.05):
    """A chat bubble or a circle popping in: a soft sine that rises into its pitch, with a glassy octave."""
    n = int(max(0.08, tau * 6) * SR)
    t = taxis(n)
    fr = f * (1 - rise * np.exp(-t / 0.012))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    y = np.sin(ph) * np.exp(-t / tau) + 0.18 * np.sin(2 * ph) * np.exp(-t / (tau * 0.5))
    nb = int(0.002 * SR)
    y[:nb] += 0.2 * filt(rng.standard_normal(nb), 'bandpass', [min(2 * f, 9000), min(8 * f, 18000)]) * np.linspace(1, 0, nb)
    return fade(peak1(y), a=0.0015, r=0.01)


def whoomp(f1, rng, f0=140.0, tau=0.2, length=0.8, air=0.25, band=(1600, 500), band_db=0.3):
    """A send or a landing: a low whoomp settling on f1, with a breath of air sweeping down."""
    n = int(0.5 * SR)
    return mix_down((1.0, thump(f0, f1, tau, rng, length=length, air=air)),
                    (band_db, moving_band(n, band[0], band[1], rng, 0.9) * arch(n, 0.06, 1.0, 2.2)))


def mouse_click(rng, variant=0):
    """Diablo's click: a short dry tick over a small body, like a trackpad's (two variants, to alternate)."""
    return mix_down((1.0, tock(3100 if variant == 0 else 2700, 0.004, rng, glide=0.0, glass=0.08, breath=0.7)),
                    (0.45, thump(520 if variant == 0 else 460, 300, 0.007, rng, length=0.05)))


# ---------------------------------------------------------------------------------------------------------------
# The score: 120 BPM in F major, a chord a bar (bar k starts on frame 60(k - 1)); nothing in bars 1-3, the opening.
# The name is I then IV; the shop's inbox vi, IV, I, V; the breath as the morning card lands IV; the question waits on
# V; the tap answers on I (660, a downbeat) and the three steps run I, vi, IV, V, I; the phone goes and the second ask
# is typed over vi and IV (a rest); the reminder's card on V; the evening vi, IV, V while the reminder goes and Mom
# reads it and types, her answer and the heart on I (1260, a downbeat); the breath before the end on V; the bull on I.

SEGMENTS = [(180, 'F'), (240, 'Bb'),  # the name
            (300, 'Dm'), (360, 'Bb'), (420, 'F'), (480, 'C'),  # the shop's inbox; the night and its clock
            (540, 'Bb'),  # the breath: the morning card lands
            (600, 'C'),  # the question waits for the tap
            (660, 'F'), (720, 'Dm'), (780, 'Bb'), (840, 'C'), (900, 'F'),  # the three steps
            (960, 'Dm'), (1020, 'Bb'),  # the phone goes; the second ask
            (1080, 'C'),  # the reminder's card
            (1140, 'Dm'), (1200, 'Bb'), (1230, 'C'),  # the evening: the reminder goes; Mom reads it and types
            (1260, 'F'),  # her answer and the heart
            (1290, 'C'),  # the breath before the end
            (1350, 'F')]  # the bull and the end card
PAD = {'F': [53, 60, 64, 67, 69], 'Dm': [50, 53, 60, 64, 69], 'Bb': [46, 53, 60, 62, 69], 'C': [48, 55, 58, 62, 65],
       'Gm': [55, 58, 62, 65, 69]}
ARP = {'F': [65, 69, 72, 76, 79], 'Dm': [62, 65, 69, 72, 76], 'Bb': [58, 62, 65, 69, 72], 'C': [60, 65, 67, 70, 74],
       'Gm': [62, 65, 67, 70, 74]}
ROOT = {'F': 41, 'Dm': 38, 'Bb': 34, 'C': 36, 'Gm': 31}
ARP8 = [0, 2, 4, 2, 1, 3, 4, 3]  # chord-tone index per eighth
ACC8 = [1.0, 0.5, 0.68, 0.92, 0.5, 0.68, 0.9, 0.58]  # a 3-3-2 lilt
ARP16 = [0, 2, 4, 2, 1, 3, 4, 3, 0, 2, 4, 3, 1, 4, 3, 2]
ACC16 = [1.0, 0.42, 0.62, 0.45, 0.8, 0.42, 0.62, 0.45, 0.92, 0.42, 0.62, 0.45, 0.8, 0.42, 0.7, 0.5]
BASS16 = [(2, 0, 1.7, 1.0), (6, 0, 1.7, 0.88), (10, 12, 1.5, 0.84), (14, 0, 1.4, 0.9), (15, 7, 0.7, 0.55)]  # offbeats


def beat_after(fr):
    """The first beat at or after frame fr."""
    return DOWN + math.ceil((fr - DOWN) / BEAT - 1e-9) * BEAT


def beat_before(fr):
    """The last beat at or before frame fr."""
    return DOWN + math.floor((fr - DOWN) / BEAT + 1e-9) * BEAT


def eighth(fr):
    """The eighth note nearest frame fr."""
    return DOWN + round((fr - DOWN) / (BEAT / 2)) * (BEAT / 2)


NAME = TL['tile'] + 2  # 180: the send button becomes the bull's tile on the first downbeat; the music comes in
INBOX = 300  # bar 6: the statement and the shop's inbox; claps, offbeat bass and the keys join
NIGHT = 420  # bar 8: the night falls (428): the kick muffled, the chord darker; the clock ticks the hours (450-503)
BREATH = 540  # bar 10: a breath, no pulse; the morning card lands (576)
WAIT = 600  # bar 11: the question waits for the tap on V, over a light pulse
TAP = TL['tap']  # 660 (bar 12): the refund, one tap; the work drops in on I
REST = 960  # bar 17: the third step is done (954); the phone goes and the second ask is typed: no claps or open hats
AGENT = 1080  # bar 19: the reminder's card opens (1078); the groove is back
EVENING = 1140  # bar 20: WhatsApp at 20:00; softer: a muffled kick, eighths, no claps
REPLY = 1260  # bar 22: the heart lands on Diablo's message (Mom answered at 1248) on I
BREATH2 = 1290  # the browser goes: a breath before the end, no pulse, a riser
HIT = 1350  # the button becomes the bull: the end chord
assert NAME == 180 and all(f % BAR == DOWN % BAR for f in (NAME, INBOX, NIGHT, BREATH, WAIT, TAP, REST, AGENT, EVENING, REPLY)), \
    'the sections start on downbeats'
assert BREATH2 % BEAT == 0 and HIT % BEAT == 0


def chord_at(fr):
    c = SEGMENTS[0][1]
    for a, name in SEGMENTS:
        if fr >= a - 1e-6:
            c = name
    return c


def tone(fr, k):
    """Note k (0-4, low to high) of the keys' chord under frame fr: the interface's tones stay in the music's key."""
    return ARP[chord_at(fr)][k]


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


def backbeats(a, b):
    return [fr for fr in beat_frames(a, b) if int(round((fr - DOWN) / BEAT)) % 2 == 1]


def bar_at(bar):
    return DOWN + (bar - 1) * BAR


KICKS = [(NAME, NIGHT), (TAP, REST), (AGENT, EVENING)]  # the kick on every beat
KICKS_LP = [(NIGHT, BREATH), (REST, AGENT), (EVENING, BREATH2)]  # muffled: the night, the rest, the evening
CLAPS = [(INBOX, NIGHT), (TAP, REST), (AGENT, EVENING)]  # on 2 and 4
OPEN_HATS = [(TAP, REST), (AGENT, EVENING)]  # an open hat on every offbeat
HATS16 = [(NAME, INBOX, -2.0), (INBOX, NIGHT, 0.0), (NIGHT, BREATH, -3.0), (TAP, REST, 0.0), (REST, AGENT, -4.0),
          (AGENT, EVENING, 0.0)]  # the sixteenth-note pulse, (from, to, dB)
HATS8 = [(EVENING, BREATH2)]  # closed hats on the offbeats in the evening
SHAKE = [(WAIT, TAP)]  # soft sixteenths while the question waits
BASS_LONG = [(NAME, INBOX), (BREATH, TAP), (REST, AGENT), (EVENING, HIT)]  # long round notes, a chord each
BASS_GROOVE = [(INBOX, BREATH), (TAP, REST), (AGENT, EVENING)]  # offbeat eighths
ARP_SPANS = [(INBOX, NIGHT, 16, 0.62), (NIGHT, BREATH, 8, 0.5), (TAP, TAP + BAR, 8, 0.7), (TAP + BAR, REST, 16, 0.72),
             (REST, AGENT, 8, 0.38), (AGENT, EVENING, 16, 0.7), (EVENING, BREATH2, 8, 0.45)]  # (from, to, grid, velocity)

# Balance where everything plays (bar 13, the refund typed in the bank), against the kick; the moments around it are
# set against that groove.
STEM_LU = {'kick': 0.0, 'bass': -1.5, 'clap': -8.0, 'hats': -11.0, 'pad': -6.0, 'arp': -8.5}
KICK_LP_LU = -8.0  # the muffled kick (the night, the rest, the evening), against the reference kick
PERC_LU = -17.0  # the shaker while the question waits, against the reference groove
EVENT_LU = {'roll': -3.0, 'crash': -5.0, 'riser': -7.0, 'swell': -6.0}  # loudest 0.4 s, against the reference groove
END_LU = -3.0  # the end chord, against the reference groove
OPEN_LU = -14.0  # the soft V chord under the opening, against the reference groove
SENDS = {'pad': -10.0, 'arp': -9.0, 'bells': -4.0, 'end': -7.0, 'clap': -14.0, 'roll': -12.0}  # to the reverbs, dB
REF_A, REF_B = TAP + BAR, TAP + 2 * BAR  # bar 13 (720-780): the reference groove


def score():
    rng = np.random.default_rng(1)
    names = ('pad', 'arp', 'bass', 'kick', 'kicklp', 'clap', 'hats', 'perc', 'roll', 'crash', 'riser', 'swell', 'end',
             'open')
    B = {n: Bus(n) for n in names}

    # ---- Drums. The kick from the name (a little softer under it), muffled through the night, gone for the breath
    # and the question, full from the tap; muffled while the phone goes and the second ask is typed; full under the
    # reminder's card; muffled in the evening; none in the breath before the end.
    kick_s = kick_drum(rng)
    kicks = [fr for a, b in KICKS for fr in beat_frames(a, b)]
    for fr in kicks:
        B['kick'].add(kick_s, fr, db=-2.0 if fr < INBOX else 0.0)
    kicks_lp = [fr for a, b in KICKS_LP for fr in beat_frames(a, b)]
    for fr in kicks_lp:
        B['kicklp'].add(kick_s, fr)
    B['kicklp'].x = filt(B['kicklp'].x, 'lowpass', 260, order=4)
    claps = [fr for a, b in CLAPS for fr in backbeats(a, b)]
    clap_s = [clap_drum(rng) for _ in range(2)]
    for k, fr in enumerate(claps):
        B['clap'].add(clap_s[k % 2], fr, db=-0.6 * (k % 2) - (2.0 if fr < NIGHT else 0.0))
    pk = np.abs(B['clap'].x).max()  # a gentle saturator on the clap, as on a desk
    B['clap'].x = np.tanh(B['clap'].x / pk) * pk
    closed = [hat(rng) for _ in range(4)]
    opened = [hat(rng, open_=True) for _ in range(3)]
    for k, fr in enumerate(f for a, b in OPEN_HATS for f in beat_frames(a, b, offset=BEAT / 2)):
        B['hats'].add(opened[k % 3], fr, db=-2.5 - 0.8 * (k % 2), pan=0.12)
    n16 = 0
    for a, b, db in HATS16:
        for fr in beat_frames(a, b, step=S16):
            step = int(round((fr - DOWN) / S16)) % 4
            if step == 2 and in_any(fr, OPEN_HATS):
                continue
            B['hats'].add(closed[n16 % 4], fr + 0.12 * (step == 1), db=db + {0: -5.0, 1: -10.0, 2: -7.0, 3: -8.0}[step], pan=-0.15)
            n16 += 1
    for k, fr in enumerate(f for a, b in HATS8 for f in beat_frames(a, b, offset=BEAT / 2)):
        B['hats'].add(closed[k % 4], fr, db=-8 - 1.5 * (k % 2), pan=0.2)
    shk = [shaker(rng) for _ in range(2)]
    for k, fr in enumerate(f for a, b in SHAKE for f in beat_frames(a, b, step=S16)):
        B['perc'].add(shk[k % 2], fr + 0.15 * (k % 2), db=-3.0 if k % 2 else 0.0, pan=0.3)

    # Rolls: a beat of snare into the tap (sixteenths, then thirty-seconds, rising); a soft one into the bull.
    def roll(frames, tune0, tune1, label, db=0.0):
        for k, fr in enumerate(frames):
            u = k / max(1, len(frames) - 1)
            s = snare_drum(rng, tune=tune0 + (tune1 - tune0) * u)
            s = filt(s, 'highpass', 180 + 900 * u ** 2)
            B['roll'].add(s, fr, db=db - 16 * (1 - u) ** 1.4, label=label if k == 0 else None)
    roll(beat_frames(TAP - BEAT, TAP - BEAT / 2, step=S16) + beat_frames(TAP - BEAT / 2, TAP, step=S16 / 2), 1.05, 1.45,
         'roll into the tap', db=-1.0)
    roll(beat_frames(HIT - BEAT, HIT - BEAT / 2, step=S16) + beat_frames(HIT - BEAT / 2, HIT, step=S16 / 2), 1.0, 1.4,
         'roll into the bull', db=-9.0)

    # Cymbals: a soft one as the music comes in under the name, the tap, the reminder's card, the bull; a reversed one
    # draws in the tap.
    cym = [cymbal(rng), cymbal(rng)]
    B['crash'].add(cym[1], NAME, db=-7.0, label='crash: the name (the music comes in)')
    B['crash'].add(cym[0], TAP, db=-1.0, label='crash: the tap (the work drops in)')
    B['crash'].add(cym[1], AGENT, db=-9.0, label="crash: the reminder's card")
    B['crash'].add(cym[0], HIT, db=-5.0, label='crash: the bull')
    rv = cym[1][:int(0.96 * SR)][::-1].copy()  # two beats long, from the question into the tap
    rv = fade(rv * np.linspace(0.1, 1.0, len(rv)) ** 2.5, a=0.08, r=0.004)
    B['crash'].add(rv, TAP - len(rv) * FPS / SR, db=-3.0, label='reversed cymbal into the tap')

    # A riser through the breath before the end; swells into the name and into the bull: the chord they land on,
    # reverberated and reversed, so each moment is drawn in by its own tail.
    B['riser'].add(build_riser((HIT - BREATH2 - 1) / FPS, rng), BREATH2, label='riser: into the bull')
    for at, cut, chord, db, label in ((NAME - 40, NAME, 'F', -5.0, 'swell into the name'),
                                      (BREATH2, HIT, 'F', 0.0, 'swell into the bull')):
        burst = pad_chord(PAD[chord] + [72, 76], 0.06, rng, attack=0.005, release=0.08, cutoff=4200)
        wet = reverb(np.pad(burst, ((0, 3 * SR), (0, 0))), HALL)
        rev = fade(wet[:smp(cut - at)][::-1], a=0.25, r=0.006)
        B['swell'].add(rev / (np.abs(rev).max() + 1e-12), at, db=db, label=label)

    # ---- Bass: long round notes under the name, the breath and the question, the rest and from the evening to the
    # bull; offbeat eighths in the grooves.
    for a, b in BASS_LONG:
        for i, (s0, ch) in enumerate(SEGMENTS):
            s1 = SEGMENTS[i + 1][0] if i + 1 < len(SEGMENTS) else END
            x0, x1 = max(s0, a), min(s1, b)
            if x1 - x0 >= BEAT:
                B['bass'].add(bass_note(ROOT[ch], (x1 - x0) / FPS - 0.05, 0.75 if x0 < INBOX else 0.55, decay=1.6), x0)
    for bar in range(1, END // BAR + 2):
        for step, iv, length, v in BASS16:
            fr = bar_at(bar) + step * S16
            if in_any(fr, BASS_GROOVE):
                B['bass'].add(bass_note(ROOT[chord_at(fr)] + iv, length * S16 / FPS, v, decay=0.35), fr)

    # ---- Pad: a chord a segment from the name to the bull, the last (V, the breath) ending clean on the bull.
    for i, (a, ch) in enumerate(SEGMENTS[:-1]):
        b = SEGMENTS[i + 1][0]
        B['pad'].add(pad_chord(PAD[ch], (b - a) / FPS, rng, attack=0.35 if a == NAME else 0.12,
                               release=0.05 if b == HIT else 1.2, cutoff=9000), a)

    # ---- The opening: a soft, dark V (C9sus4) under the first ask and Diablo's answer, the question waiting for its
    # answer; it fades as the swell draws in the name, which lands on I. Its own seed, so the rest keeps its sound.
    B['open'].add(pad_chord(PAD['C'], (NAME - 30 - TL['tileIn']) / FPS, np.random.default_rng(14), attack=1.5,
                            release=1.0, cutoff=1000), TL['tileIn'])

    # ---- Arpeggio: eighths or sixteenths by section (ARP_SPANS); none under the name, the breaths and the question.
    for a, b, grid, vel0 in ARP_SPANS:
        for fr in beat_frames(a, b, step=S16 if grid == 16 else BEAT / 2):
            ch = chord_at(fr)
            step16 = int(round((fr - DOWN) / S16)) % 16
            if grid == 16:
                m, acc, length = ARP[ch][ARP16[step16]], ACC16[step16], 0.9
            else:
                k = step16 // 2
                m, acc, length = ARP[ch][ARP8[k]], ACC8[k], 1.6
            B['arp'].add(keys(m, acc * vel0, rng, length=length), fr + 0.1 * (step16 % 2), pan=0.18 if step16 % 4 >= 2 else -0.18)

    # ---- The pumping: pad, bass and arpeggio dip on every kick (lightly under the muffled ones).
    kick_list = [(fr, 0.3) for fr in kicks_lp] + [(fr, 1.0) for fr in kicks]
    B['pad'].x *= duck(kick_list, 0.5, 0.11)[:, None]
    B['bass'].x *= duck([(fr, 1.0) for fr in kicks], 0.55, 0.07)[:, None]
    B['arp'].x *= duck(kick_list, 0.25, 0.08)[:, None]
    # The pad: open under the name, darker through the night and opening with the dawn, close while the question waits
    # and wide open into the tap; darker in the rest; open under the reminder's card; dark and close in the evening
    # until Mom answers; wide open into the bull. A little louder in the breaths, where it plays alone.
    sun = TL['sunrise']
    B['pad'].x = tv_lowpass(B['pad'].x, [(0, 2400), (NAME, 2400), (NAME + 30, 3000), (INBOX, 2400), (NIGHT, 2400),
                                         (NIGHT + 20, 1300), (sun - 6, 1300), (sun + 24, 2400), (BREATH, 2200), (WAIT, 1700),
                                         (TAP - 1, 4200), (TAP + 1, 2800), (REST, 2800), (REST + 6, 1900), (AGENT - 1, 1900),
                                         (AGENT + 1, 2800), (EVENING, 2800), (EVENING + 10, 1500), (REPLY - 12, 1500),
                                         (REPLY + 10, 3200), (BREATH2, 2600), (HIT - 1, 6000), (END + 120, 6000)])
    B['pad'].x *= automation([(0, 0), (BREATH, 0), (BREATH + 6, 1.5), (WAIT, 1.0), (TAP, 0), (EVENING, 0),
                              (EVENING + 10, 1.0), (BREATH2, 1.0), (BREATH2 + 6, 2.0), (HIT, 2.0), (END + 120, 2.0)])[:, None]

    # ---- End card: Fmaj9 (with C5 and E5) blooms on the bull and rings to the end, over a low F.
    hold = (END - HIT) / FPS
    B['end'].add(pad_chord(PAD['F'] + [72, 76], hold, rng, attack=0.05, release=1.2, cutoff=3400), HIT)
    low = bass_note(ROOT['F'], hold, 0.55, decay=3.0)
    nl = int(0.4 * SR)
    low[:nl] *= 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, nl))
    B['end'].add(low, HIT)

    # ---- Balance: measured in bar 13 against the kick.
    a9, b9 = smp(REF_A), smp(REF_B)
    lv = {k: window_lufs(kpow(B[k].x), a9, b9) for k in STEM_LU}
    g = {k: lv['kick'] + v - lv[k] for k, v in STEM_LU.items()}
    g['kicklp'] = lv['kick'] + KICK_LP_LU - window_lufs(kpow(B['kicklp'].x), smp(NIGHT), smp(BREATH))
    groove = sum(gain(g[k]) * B[k].x for k in STEM_LU)
    level = window_lufs(kpow(groove), a9, b9)
    g['perc'] = level + PERC_LU - window_lufs(kpow(B['perc'].x), smp(SHAKE[0][0]), smp(SHAKE[0][1]))
    for k, v in EVENT_LU.items():
        g[k] = level + v - loudest(kpow(B[k].x), len(B[k].x), 0.4)[0]
    g['end'] = level + END_LU - window_lufs(kpow(B['end'].x), smp(HIT), smp(HIT + BAR))
    g['open'] = level + OPEN_LU - window_lufs(kpow(B['open'].x), smp(40), smp(NAME - 30))

    bed = sum(gain(g[k]) * B[k].x for k in names)
    sent_bed = (gain(g['pad'] + SENDS['pad']) * B['pad'].x + gain(g['arp'] + SENDS['arp']) * B['arp'].x
                + gain(g['open'] + SENDS['pad']) * B['open'].x)
    room_bed = gain(g['clap'] + SENDS['clap']) * B['clap'].x + gain(g['roll'] + SENDS['roll']) * B['roll'].x
    bed = bed + reverb(sent_bed, HALL) + reverb(room_bed, ROOM)

    # Bells, each a set number of LU over the bed at that moment. The name: the bull draws itself (F5), the wordmark
    # writes in (A5), the line comes (C6), over I. The three steps, rising F5, G5, C6 over their chords; the reminder is
    # ready (C6); Mom answers (A5). The end card says the name with the same notes: the bull, the wordmark, the line.
    bells = Placer(bed, level)
    for fr, m, over, x, what in ((TL['draw'], 77, -1.0, LAY['lockTile'], 'the bull draws itself (F5)'),
                                 (TL['word'], 81, -1.0, LAY['lockWord'], 'the wordmark (A5)'),
                                 (TL['tagline'], 84, -2.0, 960, 'the line (C6)')):
        bells.put(bell(m, rng, tau=2.2), fr, over, pan_x(x), f'bell: {what}')
    for i, (fr, m) in enumerate(zip(TL['stepDone'], (77, 79, 84))):
        bells.put(bell(m, rng, tau=1.4), fr + 1, -4 - 0.5 * i, pan_x(LAY['steps']), f'bell: step {i + 1} is done')
    bells.put(bell(84, rng, tau=1.6), TL['agentIn'] + 14, -4, pan_x(LAY['agent']), 'bell: the reminder is ready (C6)')
    bells.put(bell(81, rng, tau=2.2), TL['wa']['replyAt'] + 1, -3, pan_x(LAY['mom']), "bell: Mom's answer (A5)")
    for fr, m, over, x, what in ((HIT + 2, 77, 0.0, LAY['endTile'], 'the bull (F5)'),
                                 (TL['wordE'], 81, 0.0, LAY['endWord'], 'the wordmark (A5)'),
                                 (TL['taglineE'], 84, -1.0, 960, 'the line (C6)')):
        bells.put(bell(m, rng, tau=2.4), fr, over, pan_x(x), f'bell: the end, {what}')

    sent = (gain(SENDS['bells']) * bells.x + gain(g['end'] + SENDS['end']) * B['end'].x
            + gain(g['crash'] - 12.0) * B['crash'].x)
    music = bed + bells.x + reverb(sent, HALL)
    stems = {k: gain(g[k]) * B[k].x for k in names}
    stems['bells'] = bells.x
    return music, stems, bells.log, {k: round(float(v), 1) for k, v in g.items()}


# ---------------------------------------------------------------------------------------------------------------
# The interface sound, cue by cue: frames from the film's own timeline, levels against the music under each one. The
# opening has no music: its cues are set against the music's overall level (ref='global'). Pieces that land on a kick
# keep out of its low end. The cues the music ducks under (UI_DUCK_DB) are marked duck=True.


def clock_tick(rng, variant=0):
    """A clock's tick: a tiny bright click over a small knock (two variants, tick and tock, to alternate)."""
    return mix_down((1.0, tock(3300 if variant == 0 else 2700, 0.004, rng, glide=0.0, glass=0.15, breath=0.8)),
                    (0.45, thump(900 if variant == 0 else 760, 600, 0.008, rng, length=0.05)))


def touch_tap(rng, variant=0):
    """Diablo's tap on the phone's glass: a soft dull tick over a small low body, rounder than its click on the
    computer (two variants, to alternate)."""
    return mix_down((1.0, tock(1800 if variant == 0 else 1550, 0.006, rng, glide=0.0, glass=0.05, breath=0.6)),
                    (0.7, thump(300 if variant == 0 else 260, 170, 0.012, rng, length=0.06)))


def heart_pop(rng):
    """A reaction landing on a message: a round pop rising into its pitch (F5), a glassy sparkle on top (F6)."""
    return mix_down((1.0, blip(hz(77), rng, rise=0.5, tau=0.08)),
                    (0.3, tock(hz(89), 0.06, rng, glide=0.0, glass=0.35, breath=0.15)))


def sound_effects(music):
    rng = np.random.default_rng(2)
    # The keys draw from their own stream: the two languages type different numbers of letters, and from one shared
    # stream every sound after the first word would come out differently in each.
    trng = np.random.default_rng(5)
    fx = Placer(music, integrated(music))
    G = {'ref': 'global'}

    def typing(cue, x0, step_px=15.0, every=1):
        """Keystrokes on the frames the typed characters appear (a character is drawn on the first whole frame at or
        after its time), every other one much softer and each nudged by a few milliseconds, so fast typing reads as
        typing and not a buzz. `every` thins a burst (one key per frame)."""
        frames = [math.ceil(fr - 1e-6) for fr in cue['frames']]
        f0 = frames[0]
        items, last = [], None
        for i, (fr, ch) in enumerate(zip(frames, cue['text'])):
            if every > 1 and fr == last:
                continue
            last = fr
            accent = 1.0 if i % 2 == 0 else 0.42
            db = 20 * np.log10(accent * trng.uniform(0.75, 1.0)) + (2.0 if ch == ' ' else 0.0)
            items.append((key_sound(ch, trng), max(0.0, fr - f0 + trng.uniform(-0.12, 0.12)), db, pan_x(x0 + step_px * (i % 52), 0.35)))
        return f0, clip(items)

    # Typing is levelled by the keystroke, not by the burst: `over` puts one letter's key (its whole 70 ms) that many LU
    # over the music, so a sentence with more spaces or fewer letters (the other language) types at the same level.
    key_rng = np.random.default_rng(9)
    key = float(np.median([loudest(kpow(stereo(key_sound('k', key_rng))), int(0.07 * SR), 0.1)[0] for _ in range(9)]))

    def light(sig):
        """Keep a sound that lands on a kick out of the kick's range."""
        return filt(sig, 'highpass', 160)

    def checks(frames, notes, x, over, label):
        """Something done: a short glassy tock as its dot fills and ticks, a step up the scale each time."""
        for i, (fr, m) in enumerate(zip(frames, notes)):
            fx.put(tock(hz(m), 0.03, rng, glide=0.0, glass=0.18, breath=0.3), fr, over - 0.3 * i, pan_x(x), f'{label} {i + 1}' if len(frames) > 1 else label, duck=True)

    def send(at, big, over, label, **kw):
        """The send button pressed: a click, then the message leaves with a whoomp (smaller for the second)."""
        w = (whoomp(hz(29), rng, f0=150, tau=0.14, length=0.6, air=0.3) if big else
             whoomp(hz(41), rng, f0=190, tau=0.07, length=0.35, air=0.2, band=(2000, 700), band_db=0.2))
        fx.put(clip([(press_click(rng), 0, -8, pan_x(LAY['send'])), (w, 2, 0, pan_x(LAY['send'], 0.25))]), at - 2, over,
               label=label, duck=True, **kw)

    def sent(at, m, x, over, label):
        """A message leaves in an app: its bubble pops in with a soft blip on a chord tone and a breath of air."""
        fx.put(clip([(light(blip(hz(m), rng, rise=0.3, tau=0.05)), 0, 0, pan_x(x)),
                     (whoosh(0.14, 900, 2600, rng, peak=0.25, width=0.7), 0, -10, pan_x(x))]), at, over, label=label, duck=True)

    def success(at, notes, x, over, label):
        """Something goes through in an app (the refund paid, the courier on the way): two quick rising blips."""
        fx.put(clip([(light(blip(hz(notes[0]), rng, rise=0.25, tau=0.06)), 0, 0, pan_x(x)),
                     (light(blip(hz(notes[1]), rng, rise=0.25, tau=0.09)), 3, -1.5, pan_x(x))]), at, over, label=label, duck=True)

    def opens(at, dur, f0, f1, x, over, label, **kw):
        """A window rises in or opens: air rising through it as it comes."""
        fx.put(whoosh(dur, f0, f1, rng, peak=0.7, width=0.85, up=2.2, down=1.0), at, over, pan_x(x, 0.3), label, **kw)

    def closes(at, dur, f0, x, over, label, **kw):
        """A window goes: air falling."""
        fx.put(whoosh(dur, f0, 650, rng, peak=0.3, width=0.8, up=1.6, down=1.8), at, over, pan_x(x, 0.3), label, **kw)

    # O: the bull's tile; the bar grows out of it; the ask types; it is sent and rises into its bubble as the bar steps
    # down; Diablo's dots and its answer; the bubbles go and the bar gathers into its button.
    fx.put(place(hz(77), 0.35, rng), TL['tileIn'], -14, 0, "the bull's tile appears", **G)
    opens(TL['barGrow'], 0.5, 400, 1800, (LAY['tile0'] + LAY['send']) / 2, -18, 'the bar grows out of the tile', **G)
    f0, keys_ = typing(CUES['text']['ask1'], LAY['typeX'], step_px=LAY['typeStep'], every=2)
    fx.put(keys_, f0, -11, label='typing: the ask', own=key, **G)
    send(TL['send1'], True, -5, 'send: press and whoomp', **G)
    fx.put(whoosh(0.3, 500, 1500, rng, peak=0.6, up=2.2, down=1.2), TL['lift1'], -15, pan_x(LAY['bubble']), 'the ask rises into its bubble', **G)
    fx.put(blip(hz(79), rng, rise=0.35), TL['dots1'], -13, pan_x(LAY['reply']), "Diablo's dots", **G)
    fx.put(clip([(blip(hz(77), rng, rise=0.2, tau=0.07), 0, 0, pan_x(LAY['reply'])),
                 (blip(hz(81), rng, rise=0.2, tau=0.1), 3, -1, pan_x(LAY['reply']))]), TL['reply1'], -9,
           label="Diablo's answer (F5, A5)", **G)
    closes(TL['outO'] + 3, 0.35, 1600, 960, -20, 'the bubbles go', **G)
    fx.put(clip([(whoosh(0.4, 600, 2400, rng, peak=0.85, width=0.8, up=2.4, down=0.7), 0, 0, pan_x(LAY['send'], 0.3)),
                 (press_click(rng), 11, -6, pan_x(LAY['send']))]), TL['outO'], -14, label='the bar gathers into its button', **G)

    # T: the button grows into the tile as the music comes in; a low bloom under it; the pill; the wordmark writes in;
    # the name lifts away.
    fx.put(whoosh(0.55, 350, 2200, rng, peak=0.5, width=0.85, up=2.0, down=1.2), TL['tile'], -13,
           pan_x((LAY['send'] + LAY['lockTile']) / 2, 0.3), 'the button grows into the tile')
    fx.put(thump(130, hz(29), 0.35, rng, length=1.4, air=0.2), NAME, -8, 0, 'the name: a low bloom')
    fx.put(light(blip(hz(84), rng, rise=0.2, tau=0.04)), TL['pill'], -14, 0, 'the pill comes in', duck=True)
    fx.put(whoosh(0.5, 900, 3000, rng, peak=0.35, width=0.7), TL['word'], -17, pan_x(LAY['lockWord'], 0.3), 'the wordmark writes in')
    closes(TL['outT'], 0.45, 1500, 960, -19, 'the name lifts away')

    # N: the browser rises in on the inbox; Diablo's cursor comes in and answers the messages, faster each time; the
    # night falls, the clock comes in and ticks the hours on the eighths, the sun comes up; the browser sinks away.
    opens(TL['browserN'], 0.6, 350, 1900, LAY['desk'], -14, 'the browser rises in (the inbox)')
    fx.put(light(blip(hz(tone(TL['curIn'], 4)), rng, rise=0.35)), TL['curIn'], -12, pan_x(LAY['desk']), "Diablo's cursor comes in", duck=True)
    for i, (t, cue) in enumerate(zip(TL['turns'], CUES['text']['inbox'])):
        f0, keys_ = typing(cue, LAY['inboxField'], step_px=9, every=2)
        fx.put(keys_, f0, -13 - 0.4 * i, label=f'typing: answer {i + 1}', own=key)
        sent(t['sent'] + 1, tone(t['sent'] + 1, (3, 4, 3, 4, 4)[i]), LAY['inboxSend'], -9 - 0.4 * i, f'answer {i + 1} is sent')
    fx.put(whoosh(0.8, 1400, 400, rng, peak=0.3, width=1.0), TL['nightIn'], -18, 0, 'the light turns to night')
    fx.put(light(blip(hz(72), rng, rise=0.2, tau=0.07)), TL['clockIn'], -14, pan_x(LAY['clock']), 'the clock comes in')
    for i, fr in enumerate(TL['hours']):  # each against the same level, so the bass under the offbeats does not lift them
        fx.put(clock_tick(rng, i % 2), eighth(fr), -14 - 1.0 * (i % 2), pan_x(LAY['clock']), f'the clock: {i + 1}', ref='global')
    fx.put(light(blip(hz(88), rng, rise=0.5, tau=0.09)), TL['sunrise'], -11, pan_x(LAY['clock']), 'the sun comes up')
    closes(TL['outN'], 0.5, 1800, LAY['desk'], -16, 'the browser sinks away')

    # M: Diablo's morning card rises in with its chime in the breath; the refund, one tap, on the downbeat; the card
    # opens on its steps; the phone rises in; each step done in its app, each switch of app; the step ticks.
    fx.put(whoosh(0.35, 500, 1600, rng, peak=0.5, up=2.0, down=1.4), TL['cardIn'], -15, pan_x(LAY['card']), 'the morning card rises in')
    fx.put(clip([(bell(77, rng, tau=0.9, index=0.7, length=2.0), 0, 0, 0.1), (bell(84, rng, tau=1.1, index=0.7, length=2.4), 3, -2, 0.15)]),
           TL['cardIn'] + 4, -6, label="chime: Diablo's morning message (F5, C6)", **G)
    fx.put(clip([(press_click(rng), 0, -9, pan_x(LAY['act'])), (tap_hit(rng), 1, 0, pan_x(LAY['act'], 0.25))]),
           TAP - 1, -3, label='the refund: the tap', duck=True)
    fx.put(light(place(hz(84), 0.2, rng)), TAP + 8, -14, pan_x(LAY['card']), 'the card opens on its steps', duck=True)
    opens(TL['phoneIn'], 0.7, 300, 1800, LAY['phone'], -12, 'the phone rises in')
    fx.put(whoosh(0.3, 1500, 700, rng, peak=0.3, width=0.7), TL['bank']['tileAt'] + 3, -18, pan_x(LAY['phone']), 'the transfer slides in')
    f0, keys_ = typing(CUES['text']['amount'], LAY['phone'] - 60, step_px=20)
    fx.put(keys_, f0, -12, label='typing: the amount', own=key)
    f0, keys_ = typing(CUES['text']['note'], LAY['phone'] - 40, step_px=12, every=2)
    fx.put(keys_, f0, -14, label='typing: the comment', own=key)
    success(TL['bank']['doneAt'], (81, 86), LAY['phone'], -7, 'the refund goes through (A5, D6)')
    fx.put(whoosh(0.35, 700, 2200, rng, peak=0.5, width=0.8, up=2.0, down=1.2), TL['toIgm'], -16, pan_x(LAY['phone']), 'the chat opens on the phone')
    f0, keys_ = typing(CUES['text']['igm'], LAY['phone'] - 120, step_px=9, every=2)
    fx.put(keys_, f0, -13, label='typing: the answer to the customer', own=key)
    sent(TL['igm']['sentAt'] + 1, tone(TL['igm']['sentAt'] + 1, 3), LAY['phone'], -9, 'the answer to the customer is sent')
    fx.put(whoosh(0.35, 650, 2100, rng, peak=0.5, width=0.8, up=2.0, down=1.2), TL['toWolt'], -16.5, pan_x(LAY['phone']), 'the courier app opens on the phone')
    fx.put(light(tock(hz(tone(TL['wolt']['fromAt'], 3)), 0.03, rng, glide=0.0, glass=0.2, breath=0.3)), TL['wolt']['fromAt'] + 1, -14, pan_x(LAY['phone']), 'the pick-up fills in')
    fx.put(light(tock(hz(tone(TL['wolt']['sizeAt'], 4)), 0.03, rng, glide=0.0, glass=0.2, breath=0.3)), TL['wolt']['sizeAt'] + 1, -14, pan_x(LAY['phone']), 'the size is chosen')
    fx.put(whoomp(hz(43), rng, f0=200, tau=0.06, length=0.3, air=0.15, band=(2200, 800), band_db=0.2), TL['wolt']['sendAt'] + 1, -9,
           pan_x(LAY['phone'], 0.25), 'the courier is called', duck=True)
    fx.put(whoosh(0.4, 500, 1800, rng, peak=0.6, up=2.0, down=1.2), TL['wolt']['doneAt'], -16, pan_x(LAY['phone']), 'the tracking comes up')
    success(TL['wolt']['doneAt'] + 8, (81, 84), LAY['phone'], -8, 'the courier is on the way (A5, C6)')
    checks(TL['stepDone'], [77, 79, 81], LAY['steps'], -9, 'a step is done')  # under its bell
    closes(TL['outM'], 0.5, 1800, LAY['phone'], -15, 'the phone and the card go')

    # Diablo's clicks on the computer and its taps on the phone, where they land.
    mc = [mouse_click(rng, 0), mouse_click(rng, 1)]
    for k, c in enumerate(CUES['clicks']):
        fx.put(light(mc[k % 2]), c['at'], -9 - 0.8 * (k % 2), pan_x(c['x']), f"a click at {c['at']}")
    tt = [touch_tap(rng, 0), touch_tap(rng, 1)]
    for k, c in enumerate(CUES['taps']):
        fx.put(light(tt[k % 2]), c['at'], -10 - 0.8 * (k % 2), pan_x(c['x']), f"a tap at {c['at']}")

    # P: the bar comes back; the second ask; the reminder's card opens and is ready; the bar and the bubbles go; the
    # browser rises in on WhatsApp; the reminder is typed and sent; Mom reads it, types, answers; the heart lands.
    fx.put(whoosh(0.35, 500, 1400, rng, peak=0.6, up=2.0, down=1.2), TL['barP'], -19, pan_x(960), 'the bar comes back')
    f0, keys_ = typing(CUES['text']['ask2'], LAY['typeX'], step_px=LAY['typeStep'], every=2)
    fx.put(keys_, f0, -12, label='typing: the second ask', own=key)
    send(TL['send2'], False, -6, 'send 2: press and smaller whoomp')
    fx.put(whoosh(0.3, 500, 1500, rng, peak=0.6, up=2.2, down=1.2), TL['lift2'], -14, pan_x(LAY['bubble2']), 'the second ask rises into its bubble')
    fx.put(light(blip(hz(tone(TL['dots2'], 3)), rng, rise=0.35)), TL['dots2'], -12, pan_x(LAY['reply']), "Diablo's dots", duck=True)
    fx.put(whoosh(0.45, 600, 2000, rng, peak=0.45), TL['agentIn'], -14, pan_x(LAY['agent']), "the reminder's card opens")
    checks([TL['agentIn'] + 14], [84], LAY['agent'], -10, 'the reminder is ready')  # under its bell
    closes(TL['outP1'], 0.45, 1800, 960, -18, 'the bar and the bubbles go')
    opens(TL['browserP'], 0.6, 350, 1900, LAY['desk'], -14, 'the browser rises in (WhatsApp)')
    fx.put(light(blip(hz(tone(TL['browserP'] + 16, 4)), rng, rise=0.35)), TL['browserP'] + 16, -12, pan_x(LAY['desk']), "Diablo's cursor comes in", duck=True)
    f0, keys_ = typing(CUES['text']['wa'], LAY['waField'] - 200, step_px=9, every=2)
    fx.put(keys_, f0, -13, label='typing: the reminder', own=key)
    sent(TL['wa']['sentAt'] + 1, tone(TL['wa']['sentAt'] + 1, 3), LAY['waSend'], -8, 'the reminder is sent')
    fx.put(clip([(tock(hz(91), 0.012, rng, glide=0.0, glass=0.15, breath=0.4), 0, 0, pan_x(LAY['waSend'])),
                 (tock(hz(91), 0.012, rng, glide=0.0, glass=0.15, breath=0.4), 2, -2, pan_x(LAY['waSend']))]),
           TL['wa']['readAt'], -15, label='read: the two ticks turn blue')
    fx.put(light(blip(hz(84), rng, rise=0.2, tau=0.04)), TL['wa']['typing'][0], -13, pan_x(LAY['mom']), 'Mom is typing', duck=True)
    fx.put(clip([(light(blip(hz(77), rng, rise=0.2, tau=0.07)), 0, 0, pan_x(LAY['mom'])),
                 (light(blip(hz(81), rng, rise=0.2, tau=0.1)), 3, -1, pan_x(LAY['mom']))]), TL['wa']['replyAt'], -5,
           label="Mom's answer arrives (F5, A5, as Diablo's)", duck=True)
    fx.put(light(heart_pop(rng)), TL['wa']['heartAt'], -7, pan_x(1650), 'the heart lands on the reminder', duck=True)
    closes(TL['outP'], 0.5, 1800, LAY['desk'], -16, 'the browser sinks away')

    # E: the bar alone; it gathers into its button, which grows into the bull's tile; a low bloom under the end chord;
    # the button to get it; the bull blinks.
    fx.put(whoosh(0.35, 500, 1400, rng, peak=0.6, up=2.0, down=1.2), TL['barE'], -19, 0, 'the bar comes in alone')
    fx.put(clip([(whoosh(0.4, 600, 2400, rng, peak=0.85, width=0.8, up=2.4, down=0.7), 0, 0, pan_x(LAY['send'], 0.3)),
                 (press_click(rng), 11, -6, pan_x(LAY['send']))]), TL['gatherE'], -12, label='the bar gathers into its button', duck=True)
    fx.put(whoosh(0.55, 350, 2200, rng, peak=0.5, width=0.85, up=2.0, down=1.2), TL['tileE'], -13,
           pan_x((LAY['send'] + LAY['endTile']) / 2, 0.3), 'the button grows into the tile')
    fx.put(thump(130, hz(29), 0.4, rng, length=1.6, air=0.2), HIT, -7, 0, 'the bull: a low bloom')
    fx.put(light(place(hz(84), 0.2, rng)), TL['ctaE'], -10, 0, 'the button to get it', duck=True)
    fx.put(light(blip(hz(96), rng, rise=0.2, tau=0.025)), 1436, -16, pan_x(LAY['endTile']), 'the bull blinks')
    return fx.x + gain(-16.0) * reverb(fx.x, ROOM), fx.log, fx.duck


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
    sfx, fx_log, duck_frames = sound_effects(music)
    sfx = finish(sfx)
    # The music steps back for the interface: 2 dB under it throughout, and 3 dB more under each cue, as a sidechain.
    music *= gain(MUSIC_DB) * duck([(fr, 1.0) for fr in duck_frames], 1.0 - float(gain(UI_DUCK_DB)), 0.12)[:N, None]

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

    # Report: overall numbers, each scene's loudest 3 s, the stems in the reference bar, and every cue against what
    # is under it.
    st, st_mix = loudness_blocks(mix, 3.0, 0.1)
    _, st_music = loudness_blocks(m_lvl, 3.0, 0.1)
    _, st_sfx = loudness_blocks(s_lvl, 3.0, 0.1)
    centre = (st + 1.5 * SR) / SR * FPS
    scenes = []
    for s in CUES['scenes']:
        sel = (centre >= s['from']) & (centre < s['to'])
        nearest = not sel.any()  # a scene shorter than the windows' first centre: the window nearest its middle
        if nearest:
            sel = np.zeros_like(sel)
            sel[int(np.argmin(np.abs(centre - (s['from'] + s['to']) / 2)))] = True
        scenes.append({'scene': f"{s['id']} {s['name']}", 'mix': round(float(np.max(st_mix[sel])), 1),
                       'music': round(float(np.max(st_music[sel])), 1), 'sfx': round(float(np.max(st_sfx[sel])), 1),
                       'window': 'nearest 3 s' if nearest else 'loudest 3 s'})
    a9, b9 = smp(REF_A), smp(REF_B)
    stems_ref = {k: round(window_lufs(kpow(v[:N] * gain(g_db + MUSIC_DB)), a9, b9), 1) for k, v in stems.items() if k in STEM_LU}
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
        'stems_ref_bar_lufs': stems_ref,
        'scenes_loudest_3s_lufs': scenes,
        'cues': sorted(bell_log + fx_log, key=lambda c: c['frame']),
        'samples': int(N),
        'seconds': N / SR,
    }
    print(json.dumps({k: v for k, v in report.items() if k not in ('cues', 'scenes_loudest_3s_lufs', 'limiter_frames_over_0_1_db')}))
    fr = report['limiter_frames_over_0_1_db']
    runs = []
    for f in fr:
        if runs and f == runs[-1][1] + 1:
            runs[-1][1] = f
        else:
            runs.append([f, f])
    print('master limiter works (frames, max dB):', ', '.join(
        f"{a}-{b} ({20 * np.log10(g_curve[smp(a):smp(b + 1)].min()):.1f})" for a, b in runs) or 'nowhere')
    fx_runs = []
    for f in sorted({int(f) for f in np.flatnonzero(fx_curve < gain(-1.0)) / (SR / FPS)}):
        if fx_runs and f == fx_runs[-1][1] + 1:
            fx_runs[-1][1] = f
        else:
            fx_runs.append([f, f])
    print('effects limiter works over 1 dB (frames, max dB):', ', '.join(
        f"{a}-{b} ({20 * np.log10(fx_curve[smp(a):smp(b + 1)].min()):.1f})" for a, b in fx_runs) or 'nowhere')
    for s in scenes:
        print(f"  {s['scene']:<18} mix {s['mix']:6.1f}  music {s['music']:6.1f}  sfx {s['sfx']:6.1f}  ({s['window']}, LUFS)")
    for c in report['cues']:
        a = smp(c['frame'])
        c['fx_limiter_db'] = round(float(20 * np.log10(fx_curve[a:a + SR // 2].min())), 1)
        c['master_limiter_db'] = round(float(20 * np.log10(g_curve[a:a + SR // 2].min())), 1)
        print(f"  {c['frame']:7.1f}  {c['cue']:<46} target {c['target_lu']:+5.1f} LU over {c['under_lufs']:6.1f}  gain {c['gain_db']:6.1f} dB  limiters fx {c['fx_limiter_db']:5.1f} master {c['master_limiter_db']:5.1f}")
    with open(os.path.join(OUT, 'report.json'), 'w') as fh:
        json.dump(report, fh, indent=1)


if __name__ == '__main__':
    main()
