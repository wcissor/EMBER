#!/usr/bin/env python3
"""The Saturday secret: the whole soundtrack of one hook (A, B or C), made in code.

Reads build/cues-<hook>.json (the beats with their voice lines and the frames where things move on screen, written
by remotion/scripts/cues.mjs from the same timing the shots draw) and the chosen voice takes in build/voice/.
Writes build/audio/<hook>/:
  mix.wav      voices, foley, the flat and the seaside, and a small score; -14 LUFS integrated, true peak < -1 dBTP
  nomusic.wav  the same without the score, at the same gains (for adding a sound in the app)
  report.json  loudness, true peak, limiter work, each section's level and every placed cue
Nothing comes from outside: the rooms, the sea, the wind, the foley and the instruments are synthesised here.
The basic tools (filters, the synthetic reverb, the BS.1770 meter, the true-peak limiter) follow the ones written
for the earlier films in this repository.

Usage: python3 scripts/make_audio.py A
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
HOOK_SHOT = CUES['beats'][0]['shot']

TARGET_LUFS = -14.0
CEILING_DBTP = -1.8  # 0.8 dB under -1 dBTP, room for the AAC encode
VOICE_LUFS = -20.0  # every line is set to this before the master lifts the whole mix to -14
VOICE_PEAK_OVER = 10.5  # dB a line's true peak may sit over its loudness
FX_PEAK_DBTP = -15.5  # foley bus peak ceiling before the master gain
TEMPO_FR = 18.0  # one beat of the score: 100 BPM at 30 fps

RNG = np.random.default_rng(20261214)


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


FLAT = make_ir(rt60=0.42, length=0.7, predelay=0.005, seed=31)  # a furnished living room
SCORE_ROOM = make_ir(rt60=1.1, length=1.8, predelay=0.012, seed=32)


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


def cues(kind):
    return [c['t'] for c in CUES['cues'] if c['kind'] == kind]


def frames_of(shot):
    b = BEATS[shot]
    return b['start'], b['start'] + b['dur']


APT_END = BEATS['boulevard']['start']  # the cut from the flat to the seaside
END_START = BEATS['end']['start']
TURN = cues('turn')[0]  # he turns and sees her: the music stops dead
GRIN = cues('grin')[0]


# ---------------------------------------------------------------------------------------------------------------
# Voices


def voice_bus():
    """Each line where the film places it, all at one loudness; in the flat a little of the room comes with them.
    The whisper of hook B stays dry and a touch under the others, as a whisper would."""
    dry = np.zeros((N + TAIL, 2))
    room = np.zeros((N + TAIL, 2))
    placed = []
    for b in CUES['beats']:
        for ln in b['lines']:
            lid = ln['id']
            sr, x = wavfile.read(os.path.join(ROOT, 'build', 'voice', f'{lid}.wav'))
            assert sr == SR
            y = phase_rotate(filt(x.astype(np.float64) / 32768.0, 'highpass', 85))
            st = stereo(y)
            target = VOICE_LUFS - (2.0 if lid == 'hB' else 0.0)
            # dialogue dynamics: the takes have sharp peaks, up to 18 dB over their loudness. A gentle compressor
            # evens the loud syllables, then a fast limiter takes the consonant spikes to 10.5 dB over; the master
            # limiter is then left almost nothing to do
            st = compressor(st, ratio=3.0, over_db=2.0, knee_db=6.0, attack_ms=2.0, release_ms=60.0)
            st *= gain(target - integrated(st))
            for _ in range(8):  # limit, make the loudness back up, again, until the loudness stops moving
                lim, _ = limiter(st, target + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
                lost = integrated(st) - integrated(lim)
                st = lim * gain(target - integrated(lim))
                if lost < 0.05:
                    break
            st, _ = limiter(st, target + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)  # the ceiling holds exactly
            frame = b['start'] + ln['at']
            at = smp(frame)
            k = min(len(st), len(dry) - at)
            dry[at:at + k] += st[:k]
            indoors = b['start'] < APT_END and lid != 'hB'
            if indoors:
                room[at:at + k] += st[:k]
            placed.append({'id': lid, 'frame': frame, 'speaker': LINES[lid]['speaker'], 'seconds': round(len(y) / SR, 2)})
    wet = reverb(room, FLAT)[:len(dry)] * gain(-15)
    # the room's echo can stack on a peak; the same ceiling again, over the lines and their room together
    bus, _ = limiter(dry + wet, VOICE_LUFS + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
    return bus, placed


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


# ---------------------------------------------------------------------------------------------------------------
# The flat and the seaside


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


def wave_wash(dur, r):
    """One wave on a shallow beach: the low swell rises, the crest fizzes, the foam hisses back down the sand."""
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    crest = r.uniform(0.3, 0.42)
    swell = np.where(t < crest, (t / crest) ** 1.8, ((1 - t) / (1 - crest)) ** 1.25)
    fizz = np.where(t < crest, (t / crest) ** 4.0, ((1 - t) / (1 - crest)) ** 2.2)
    w = r.standard_normal(n)
    low = filt(w, 'lowpass', 520) * swell
    mid = filt(r.standard_normal(n), 'bandpass', [700, 2600]) * swell ** 1.4
    foam = filt(r.standard_normal(n), 'bandpass', [2200, 9000]) * fizz
    foam *= 0.7 + 0.3 * np.clip(smooth_noise(n, 40, r) * 2.2, -1, 1)  # bubbles
    return fade(0.9 * peak1(low) + 0.55 * peak1(mid) + 0.42 * peak1(foam), a=0.05, r=0.2)


def seaside(n, r):
    """The sea (a distant surf bed and waves every 5-7 s) and a light December wind."""
    bed = filt(brown(n, r), 'lowpass', 420) * gain(-12)
    sea = np.zeros((n, 2))
    sea += stereo(bed, -0.1)
    t0 = r.uniform(0.0, 1.5)
    while t0 * SR < n:
        d = r.uniform(4.2, 6.2)
        y = wave_wash(d, r)
        a = int(t0 * SR)
        k = min(len(y), n - a)
        sea[a:a + k] += stereo(y[:k] * gain(r.uniform(-3, 0)), r.uniform(-0.35, 0.35))
        t0 += r.uniform(4.8, 6.8)
    wind = filt(r.standard_normal(n), 'bandpass', [260, 1300]) * (0.55 + 0.45 * smooth_noise(n, 0.35, r))
    wind = stereo(peak1(wind), 0.25) * gain(-9)
    return sea, wind


def gust(r):
    """A cold gust coming in off the sea and passing (for "In December")."""
    n = int(2.4 * SR)
    y = band_glide(n, [380, 900, 1500, 1100, 600], r, 0.9) * arch(n, 0.32, 1.6, 1.3)
    y += 0.35 * band_glide(n, [1800, 3200, 2400], r, 0.35) * arch(n, 0.36, 2.5, 2.0)  # the whistle of it
    return fade(peak1(y), a=0.08, r=0.3)


def ambience():
    """The flat until the cut to the beach, then the seaside, which steps back under the end card."""
    r = rng(5)
    amb = Bus('ambience')
    tone = filt(brown(N + TAIL, r), 'lowpass', 900)
    tone = stereo(peak1(tone)) * gain(-60)
    a = smp(APT_END)
    xf = smp(3)
    env = np.ones(N + TAIL)
    env[a:] = 0.0
    env[a - xf:a] = np.linspace(1, 0, xf)
    amb.x += tone * env[:, None]
    # the clock: a tick a second, louder in its close-up, quieter out in the hall of hook B
    s0, s1 = frames_of('sneak')
    cut = cues('cutWide')[0]
    k = 0
    fr = s0 % 30.0
    while fr < APT_END:
        if fr >= 0:
            if s0 <= fr < cut:
                lu = -33.0
            elif HOOK_SHOT == 'hookB' and fr < s0:
                lu = -47.0
            else:
                lu = -42.0
            amb.put(clock_tick(r, k % 2 == 0), fr, lu, pan=-0.2)
        k += 1
        fr += 30.0
    sea, wind = seaside(N + TAIL, r)
    sea_env = np.zeros(N + TAIL)
    sea_env[a:] = 1.0
    sea_env[a:a + xf] = np.linspace(0, 1, xf)
    e0, e1 = smp(END_START), smp(END_START + 24)
    sea_env[e0:e1] *= np.linspace(1, 0.25, e1 - e0)
    sea_env[e1:] *= 0.25
    sea_st = (sea + wind)
    sea_st *= gain(-33.0 - integrated(sea_st[a:smp(END_START)]))
    amb.x += sea_st * sea_env[:, None]
    for g in cues('gust'):
        amb.put(gust(r), g - 10, -27.0, pan=0.3, label='gust')
    return amb


# ---------------------------------------------------------------------------------------------------------------
# Foley


def tiptoe_step(r, variant):
    """A sock on a wooden floor: a soft muffled pad with a faint creak of the board."""
    n = int(0.09 * SR)
    t = taxis(n)
    y = filt(r.standard_normal(n), 'bandpass', [250, 1600]) * np.exp(-t / 0.011)
    y += 0.6 * np.sin(2 * np.pi * (115 + 20 * variant) * t) * np.exp(-t / 0.018)
    if variant == 1:
        y += 0.12 * np.sin(2 * np.pi * 620 * t * (1 + 0.04 * t)) * np.exp(-t / 0.03)
    return fade(peak1(y), a=0.003, r=0.02)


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


def latch(r):
    """A door pulled to: the latch's small metal click and the soft thud of the door in its frame."""
    n = int(0.35 * SR)
    t = taxis(n)
    click = np.sin(2 * np.pi * 3600 * t) * np.exp(-t / 0.0022) + 0.6 * np.sin(2 * np.pi * 5200 * t) * np.exp(-t / 0.0012)
    d = int(0.012 * SR)
    click[d:] += 0.7 * (np.sin(2 * np.pi * 2900 * t[:-d]) * np.exp(-t[:-d] / 0.0025))
    f = 72 + 60 * np.exp(-t / 0.01)
    thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.05)
    thud += 0.4 * filt(r.standard_normal(n), 'lowpass', 700) * np.exp(-t / 0.02)
    return fade(peak1(0.5 * peak1(click) + peak1(thud)), a=0.0005, r=0.05)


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


def newspaper(r):
    """A broadsheet folded down: a crisp crackle, the big paper swish, a soft settle."""
    sw = whoosh(0.42, 900, 2600, r, peak=0.35, width=1.2)
    cr = crinkle(0.42, r, density=700, lo=1500, hi=7000, decay=0.4)
    n = len(sw)
    return fade(peak1(0.8 * sw + 0.6 * cr[:n]), a=0.004, r=0.05)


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


def card_close(r):
    return fade(peak1(whoosh(0.28, 2200, 600, r, peak=0.3, width=0.9)), a=0.003, r=0.02)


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


def stamp(r):
    """A rubber stamp on paper: a padded knock and the slap of the paper."""
    return mix_down((1.0, thump(150, 85, 0.03, r, length=0.16)),
                    (0.55, peak1(filt(r.standard_normal(int(0.04 * SR)), 'bandpass', [900, 4500]) * np.exp(-taxis(int(0.04 * SR)) / 0.008))))


def pen_strike(dur, r):
    """A marker drawn through a word: a squeaky felt-tip stroke."""
    n = int(dur * SR)
    t = taxis(n)
    y = filt(r.standard_normal(n), 'bandpass', [1400, 4200]) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    y += 0.25 * np.sin(2 * np.pi * (1900 + 300 * np.linspace(0, 1, n)) * t)
    return fade(peak1(y * arch(n, 0.15, 1.0, 0.6)), a=0.005, r=0.03)


def foley():
    fx = Bus('foley')
    r = rng(7)
    k = 0
    for t in cues('tiptoe'):
        fx.put(tiptoe_step(r, k % 2), t, -35.0 - 1.5 * (k % 2), pan=0.15 if k % 2 else -0.05, label='tiptoe')
        k += 1
    for t in cues('doorOpen'):
        fx.put(creak(0.42, r), t, -30.0, pan=0.25, label='door creak')
    for t in cues('doorSwing'):
        fx.put(whoosh(0.3, 300, 700, r, peak=0.5, width=1.0), t, -40.0, pan=0.25, label='door swing')
    for t in cues('doorShut'):
        fx.put(latch(r), t - 1, -28.0, pan=0.25, label='door shut')
    for t in cues('coat'):
        fx.put(cloth(0.32, r, 500, 4200, flaps=2), t, -33.0, label='coat')
    for t in cues('glassesDown'):
        fx.put(whoosh(0.27, 1200, 3600, r, peak=0.8, width=0.8, up=1.5, down=2.5), t, -32.0, label='glasses swish')
    for t in cues('glassesClick'):
        fx.put(mix_down((1.0, plastic_click(r)), (0.6, thump(170, 95, 0.035, r, length=0.18))), t - 0.5, -25.0, label='glasses on (hit 1)')
    for t in cues('bend'):
        fx.put(cloth(0.35, r, 400, 3000), t, -38.0, label='bend')
    for t in cues('bottleGrab'):
        fx.put(crinkle(0.32, r, density=1100, decay=0.35), t, -31.0, pan=-0.1, label='bottle')
    for t in cues('bottleLift'):
        fx.put(whoosh(0.3, 500, 1400, r, peak=0.5), t, -38.0, label='bottle lift')
        fx.put(crinkle(0.2, r, density=600, decay=0.3), t + 9, -36.0, label='bottle shake')
    for t in cues('turn'):
        fx.put(cloth(0.25, r, 300, 2500) * 0.9, t, -38.0, label='turn')
    for t in cues('paperDown'):
        fx.put(newspaper(r), t, -29.0, label='newspaper down')
    for t in cues('shrug'):
        fx.put(cloth(0.3, r, 500, 3500, flaps=2), t, -40.0, label='shrug')
    for t in cues('glassesSlide'):
        fx.put(whoosh(0.14, 2600, 1300, r, peak=0.3, width=0.5), t, -37.0, label='glasses slip')
        fx.put(thump(120, 70, 0.07, r, length=0.35, air=0.15), t + 2, -30.0, label='"Nothing?" (hit 2)')
    for t in cues('phoneUp'):
        fx.put(cloth(0.22, r, 600, 4000), t, -40.0, label='phone up')
    for t in cues('cardOpen'):
        fx.put(pop_open(r), t - 1, -31.0, label='screen opens')
    for i, t in enumerate(cues('cardIn')):
        fx.put(tok(1650 + 180 * (i % 3), r), t + 3, -35.0 - (i % 3), label='card lands')
    for i, t in enumerate(cues('stamp')):
        fx.put(stamp(r), t + 2, -28.0 - 1.5 * i, label='stamp')
    for t in cues('cardClose'):
        fx.put(card_close(r), t, -37.0, label='screen closes')
    for t in cues('bagUp'):
        fx.put(crinkle(0.5, r, density=500, lo=700, hi=7000, decay=0.45), t, -33.0, pan=-0.2, label='bag up')
    for t in cues('strike'):
        fx.put(pen_strike(0.26, r), t, -35.0, label='strike-through')
    for t in cues('reach'):
        fx.put(cloth(0.25, r, 600, 4200), t, -40.0, label='reach')
    for t in cues('glassesUp'):
        fx.put(whoosh(0.18, 1500, 3800, r, peak=0.6, width=0.7), t, -36.0, label='glasses up')
        fx.put(plastic_click(r, 3800), t + 6, -34.0, label='glasses up click')
    for t in cues('listRise'):
        for i in range(4):
            fx.put(tok(1500 + 140 * i, r, tau=0.025), t + i * 4 + 4, -37.0 - 0.8 * i, label='role card' if i == 0 else None)
    for t in cues('scroll'):
        fx.put(whoosh(0.4, 900, 2000, r, peak=0.4, width=0.8), t, -40.0, label='scroll')
    for t in cues('pill'):
        fx.put(tok(1900, r, tau=0.04), t + 6, -36.0, label='end pill')
    return fx


# ---------------------------------------------------------------------------------------------------------------
# Score: a small sneaking combo (pizzicato, upright bass, brushes) that stops dead when he sees her, then a warm
# keys theme for his answer, a lift for VolunTrack, a hush for Mum's question and a tag for the grin.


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


def shaker(r, vel=1.0):
    n = int(0.1 * SR)
    t = taxis(n)
    e = np.exp(-t / 0.022)
    na = int(0.007 * SR)
    e[:na] *= np.linspace(0, 1, na)
    return peak1(filt(r.standard_normal(n), 'bandpass', [5000, 12000]) * e) * vel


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
    h0, h1 = 0, BEATS[HOOK_SHOT]['dur']
    jobs0 = BEATS['jobs']['start']
    vt0 = BEATS['vt']['start']
    mums0 = BEATS['mums']['start']

    # 1. Sneaking (D minor): from the first frame to the moment he turns round. The hook has bass and pizzicato only.
    spy = Section('sneaking', 0, TURN, -33.0)
    bass_bars = [[38, 41, 43, 44], [45, 48, 45, 44], [38, 41, 43, 44], [45, 43, 41, 40]]
    pizz_bars = [[62, 65, 69, 65], [69, 72, 69, 68], [62, 65, 69, 65], [61, 64, 67, 64]]
    for k in range(int((TURN - 0) / TEMPO_FR) + 2):
        bar, b = (k // 4) % 4, k % 4
        f = spy.beat(k)
        spy.note(upright(bass_bars[bar][b], r, 1.0 if b == 0 else 0.8, 0.42), f, 0.0, -0.05)
        spy.note(pizz(pizz_bars[bar][b], r, 0.75 if b % 2 else 0.9), f + TEMPO_FR / 2, -6.0, 0.3 if b % 2 else -0.3)
        if f >= h1:
            if b in (1, 3):
                spy.note(brush(r, 0.8), f, -14.0, 0.15)
            spy.note(shaker(r, 0.6), f, -24.0, 0.35)
            spy.note(shaker(r, 0.4), f + TEMPO_FR / 2, -26.0, 0.35)
    # the last note: a low pluck right on the turn, then nothing
    stop_note = Section('stop', TURN - 1, TURN + 60, -29.0)
    stop_note.note(upright(38, r, 1.0, 0.5), TURN - 1, 0.0)
    stop_note.note(pizz(50, r, 1.0, 0.5), TURN - 1, -4.0)
    parts['sneaking'] = spy.levelled(cut_at=TURN - 1)
    parts['stop'] = stop_note.levelled()

    # 2. His answer (D major, keys over a soft bass): jobs → the start of the VolunTrack beat.
    warm = Section('answer', jobs0, vt0, -35.0)
    chords = [(38, [74, 78, 81, 78]), (35, [71, 74, 78, 74]), (31, [67, 71, 74, 71]), (33, [69, 73, 76, 73])]
    for k in range(int((vt0 - jobs0) / TEMPO_FR) + 1):
        bar, b = (k // 4) % 4, k % 4
        f = warm.beat(k)
        root, arp = chords[bar]
        if b == 0:
            warm.note(upright(root + 12 if root < 36 else root, r, 0.8, 4 * TEMPO_FR / FPS * 0.9), f, -2.0)
        warm.note(keys(arp[b], r, 0.55 if b == 0 else 0.42), f, -3.0, [-0.3, 0.1, 0.3, -0.1][b])
    parts['answer'] = warm.levelled(cut_at=vt0)

    # 3. VolunTrack: the sneaking figure turned bright (D major), up to Mum's question.
    lift = Section('lift', vt0, mums0, -32.0)
    lb = [[38, 42, 45, 47], [43, 45, 47, 49], [38, 42, 45, 47], [45, 47, 49, 45]]
    lp = [[74, 78, 81, 78], [79, 83, 79, 76], [74, 78, 81, 78], [76, 81, 73, 76]]
    for k in range(int((mums0 - vt0) / TEMPO_FR) + 1):
        bar, b = (k // 4) % 4, k % 4
        f = lift.beat(k)
        lift.note(upright(lb[bar][b], r, 0.9 if b == 0 else 0.75, 0.42), f, 0.0)
        lift.note(pizz(lp[bar][b], r, 0.8), f + TEMPO_FR / 2, -6.0, 0.3 if b % 2 else -0.3)
        if b in (1, 3):
            lift.note(brush(r, 0.7), f, -15.0, 0.15)
        lift.note(shaker(r, 0.55), f, -24.0, 0.35)
        lift.note(shaker(r, 0.35), f + TEMPO_FR / 2, -26.0, 0.35)
        if b == 0 and bar % 2 == 0:
            lift.note(bell(86 if bar == 0 else 81, r, tau=0.9, length=1.6), f, -12.0, 0.2)
    parts['lift'] = lift.levelled(cut_at=mums0)

    # 4. Mum's question: a held chord, almost nothing.
    hush = Section('hush', mums0, GRIN, -42.0)
    hush.note(pad([50, 57, 62, 66], (GRIN - mums0) / FPS, r, attack=0.4, release=0.5), mums0)
    parts['hush'] = hush.levelled(cut_at=GRIN + 2)

    # 5. The grin and the end card: a pizzicato run up into a bell chord, then a soft held chord that dies away.
    tag = Section('tag', GRIN, END, -28.0)
    for i, m in enumerate((62, 66, 69, 74)):
        tag.note(pizz(m, r, 0.9), GRIN + i * TEMPO_FR / 4, -3.0, -0.2 + 0.13 * i)
    tag.note(upright(38, r, 1.0, 0.9), GRIN + 3 * TEMPO_FR / 4, 0.0)
    for m, db in ((86, -2.0), (81, -5.0), (78, -7.0)):
        tag.note(bell(m, r, tau=1.4, length=3.0), END_START, db, 0.15)
    tag.note(pad([50, 57, 62, 66, 69], (END - END_START) / FPS - 0.5, r, attack=0.25, release=1.0), END_START, -6.0)
    tag.note(upright(38, r, 0.9, 1.6), END_START, -2.0)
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
    voice, placed = voice_bus()
    amb = ambience()
    fx = foley()
    music, music_levels = score()
    # the score and the sea step back while anyone speaks
    music = music * duck_curve(voice, 6.0)[:, None]
    amb_x = amb.x * duck_curve(voice, 3.0)[:, None]
    voice, amb_x, fx_x, music = (finish(v) for v in (voice, amb_x, fx.x, music))
    # the door's creak and the stamps carry sharp transients; shaving their very tips keeps them off the master limiter
    fx_x, _ = limiter(fx_x, FX_PEAK_DBTP, look_ms=1.0, release_ms=40.0)
    dry = voice + amb_x + fx_x
    assert np.isfinite(dry).all() and np.isfinite(music).all(), 'NaN in a bus'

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
