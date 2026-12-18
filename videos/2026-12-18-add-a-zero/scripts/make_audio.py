#!/usr/bin/env python3
"""«Add a zero»: the whole soundtrack, made in code.

Reads build/cues.json (the beats with their voice lines and every on-screen moment that gets a sound, written by
remotion/scripts/cues.mjs from the same cues the film draws) and the chosen voice takes in build/voice/.
Writes build/audio/:
  mix.wav      the narrator, the interface and paper sounds and a small score; -14 LUFS integrated, true peak < -1 dBTP
  nomusic.wav  the same without the score, at the same gains (for adding a sound in the app)
  report.json  loudness, true peak, limiter work, each beat's level and every placed cue
Nothing comes from outside: every sound and every instrument is synthesised here. The tools (filters, the synthetic
reverb, the BS.1770 meter, the true-peak limiter) are the ones written for the earlier films in this repository.

The score tells the story in two keys: the hook's lie walks in D minor, the checked hours groove in D major, the
dare drops to a held note and a clock, and the zero closing the logo's ring lands the last D major chord.

Usage: python3 scripts/make_audio.py
"""
import json
import os

import numpy as np
from scipy import signal
from scipy.io import wavfile
from scipy.ndimage import minimum_filter1d, uniform_filter1d

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..'))
with open(os.path.join(ROOT, 'build', 'cues.json')) as fh:
    CUES = json.load(fh)
OUT = os.path.join(ROOT, 'build', 'audio')

FPS = CUES['fps']
END = CUES['frames']
N = END * SR // FPS
TAIL = 3 * SR
BEATS = {b['shot']: b for b in CUES['beats']}

TARGET_LUFS = -14.0
CEILING_DBTP = -1.8  # 0.8 dB under -1 dBTP, room for the AAC encode
VOICE_LUFS = -20.0  # every line is set to this before the master lifts the whole mix to -14
VOICE_PEAK_OVER = 10.5  # dB a line's true peak may sit over its loudness
FX_PEAK_DBTP = -10.0  # sound-effects bus peak ceiling before the master gain (-3.4 dBTP after it)
BEAT_FR = 15.0  # one beat of the score: 120 BPM at 30 fps
MUSIC_DUCK_DB = 8.0  # the score steps back this far while the narrator speaks (it then sits ~14 dB under the voice)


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


def stereo_sweep(y, p0, p1):
    """Mono to stereo with the pan moving from p0 to p1 over the sound (something crossing the screen)."""
    th = (np.clip(np.linspace(p0, p1, len(y)), -1, 1) + 1) * np.pi / 4
    return np.stack([y * np.cos(th), y * np.sin(th)], axis=1) * np.sqrt(2)


def xpan(x):
    """Screen x (0…1080) to a pan position, kept inside ±0.7."""
    return float(np.clip((x - 540) / 540 * 0.7, -0.7, 0.7))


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


def mix_down(*parts):
    n = max(len(p) for _, p in parts)
    y = np.zeros(n)
    for a, p in parts:
        y[:len(p)] += a * p
    return peak1(y)


def glide_tone(f0, f1, dur, tau, curve=0.5):
    """A sine whose pitch moves from f0 to f1 (exponentially, over `curve` of its length), decaying with `tau`."""
    n = int(dur * SR)
    t = taxis(n)
    f = f0 * (f1 / f0) ** np.minimum(1.0, t / (dur * curve))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)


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


DESK = make_ir(rt60=0.28, length=0.5, predelay=0.003, seed=41)  # the small dry room the interface sounds share
SCORE_ROOM = make_ir(rt60=1.2, length=2.0, predelay=0.014, seed=42)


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


def cue(kind, role=None):
    """The cue frames of one kind (optionally one role), in order."""
    return [c for c in CUES['cues'] if c['kind'] == kind and (role is None or c.get('role') == role)]


def t1(kind, role=None):
    return cue(kind, role)[0]['t']


# ---------------------------------------------------------------------------------------------------------------
# The narrator


def voice_bus():
    """Each line where the film places it, all at one loudness, dry (a voiceover, not a room)."""
    dry = np.zeros((N + TAIL, 2))
    placed = []
    for b in CUES['beats']:
        for ln in b['lines']:
            lid = ln['id']
            sr, x = wavfile.read(os.path.join(ROOT, 'build', 'voice', f'{lid}.wav'))
            assert sr == SR
            y = phase_rotate(filt(x.astype(np.float64) / 32768.0, 'highpass', 85))
            st = stereo(y)
            # dialogue dynamics: a gentle compressor evens the loud syllables, then a fast limiter takes the
            # consonant spikes to 10.5 dB over the loudness; the master limiter is then left almost nothing to do
            st = compressor(st, ratio=3.0, over_db=2.0, knee_db=6.0, attack_ms=2.0, release_ms=60.0)
            st *= gain(VOICE_LUFS - integrated(st))
            for _ in range(8):  # limit, make the loudness back up, again, until the loudness stops moving
                lim, _ = limiter(st, VOICE_LUFS + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
                lost = integrated(st) - integrated(lim)
                st = lim * gain(VOICE_LUFS - integrated(lim))
                if lost < 0.05:
                    break
            st, _ = limiter(st, VOICE_LUFS + VOICE_PEAK_OVER, look_ms=1.5, release_ms=60.0)
            frame = b['start'] + ln['at']
            at = smp(frame)
            k = min(len(st), len(dry) - at)
            dry[at:at + k] += st[:k]
            placed.append({'id': lid, 'frame': frame, 'seconds': round(len(y) / SR, 2)})
    return dry, placed


def duck_curve(v, depth_db, attack=0.06, release=0.45):
    """Gain curve that dips by `depth_db` while the narrator speaks (from the voice bus's envelope)."""
    e = np.sqrt(np.maximum(0.0, uniform_filter1d((v ** 2).sum(axis=1), int(0.04 * SR))))
    on = np.clip(e / (gain(VOICE_LUFS - 14) + 1e-9), 0, 1)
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
# Interface and paper sounds: what moves on screen, at the frame it moves


def key_click(r, heavy=0.0, release=True):
    """A laptop key: the cap's click, the thock of the switch under it, and the lighter release a moment later."""
    n = int(0.13 * SR)
    t = taxis(n)
    click = filt(r.standard_normal(n), 'bandpass', [2000 + 900 * r.random(), 7500]) * np.exp(-t / 0.0032)
    f0 = 230 + 70 * r.random() - 60 * heavy
    body = np.sin(2 * np.pi * f0 * t + r.random() * 6.28) * np.exp(-t / (0.011 + 0.008 * heavy)) * (0.45 + 0.35 * heavy)
    y = click + body
    if release:
        d = int((0.055 + 0.03 * r.random()) * SR)
        y[d:] += 0.3 * filt(r.standard_normal(n - d), 'bandpass', [2600, 8000]) * np.exp(-taxis(n - d) / 0.0022)
    return fade(peak1(y), a=0.0003, r=0.01)


def tick(r, f=3200, tau=0.004, body=0.0):
    """A small dry interface tick (a tap on glass)."""
    n = int(0.06 * SR)
    t = taxis(n)
    y = filt(r.standard_normal(n), 'bandpass', [f * 0.6, min(f * 1.8, 0.45 * SR)]) * np.exp(-t / tau)
    if body:
        y += body * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.012)
    return fade(peak1(y), a=0.0003, r=0.008)


def mouse(r, up=False):
    """A trackpad or mouse button: a firm plastic click, the release a little lighter and higher."""
    n = int(0.05 * SR)
    t = taxis(n)
    lo = 1800 if not up else 2600
    y = filt(r.standard_normal(n), 'bandpass', [lo, 9000]) * np.exp(-t / 0.0025)
    y += (0.5 if not up else 0.25) * np.sin(2 * np.pi * (650 if not up else 900) * t) * np.exp(-t / 0.006)
    return fade(peak1(y), a=0.0002, r=0.006)


def bubble(r, f0=520.0, f1=1300.0, dur=0.1):
    """The zero: a round, slightly cheeky pop that bends up, with the key's click under it."""
    y = glide_tone(f0, f1, dur, dur * 0.3, curve=0.45)
    y += 0.25 * glide_tone(f0 * 2, f1 * 2, dur, dur * 0.12, curve=0.45)
    nc = int(0.002 * SR)
    y[:nc] += 0.4 * r.standard_normal(nc) * np.linspace(1, 0, nc)
    return fade(mix_down((1.0, y), (0.35, key_click(r, 0.3, release=False))), a=0.0004, r=0.02)


def thump(f0, f1, tau, r, length=0.35, air=0.0, air_band=(300, 2500)):
    """A soft low knock whose pitch falls from f0 to f1 (a pin landing, a card settling)."""
    n = int(length * SR)
    t = taxis(n)
    f = f1 + (f0 - f1) * np.exp(-t / (tau * 0.5))
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / tau)
    if air:
        y += air * filt(r.standard_normal(n), 'bandpass', list(air_band)) * np.exp(-t / (tau * 0.6))
    return fade(peak1(y), a=0.001, r=0.02)


def paper(dur, r, lo=500, hi=5000, density=0.6):
    """Paper moving: a band of noise with a fine crinkle (random short grains) riding on it."""
    n = int(dur * SR)
    base = filt(r.standard_normal(n), 'bandpass', [lo, hi])
    grains = np.zeros(n)
    k = int(dur * 220 * density)
    for p in r.integers(0, max(1, n - 400), k):
        m = int(r.integers(60, 300))
        grains[p:p + m] += r.standard_normal(m) * np.exp(-np.arange(m) / (m / 4)) * r.uniform(0.3, 1.0)
    grains = filt(grains, 'bandpass', [1500, min(9000, 0.45 * SR)])
    return peak1(base + 0.8 * grains)


def marker(dur, r):
    """A highlighter drawn across paper: soft felt with a faint squeak in it."""
    n = int(dur * SR)
    t = taxis(n)
    felt = filt(r.standard_normal(n), 'bandpass', [1600, 6500])
    am = 0.75 + 0.25 * np.sin(2 * np.pi * (33 + 6 * r.random()) * t)
    squeak = 0.12 * np.sin(2 * np.pi * np.cumsum(1900 + 140 * np.sin(2 * np.pi * 3 * t)) / SR)
    return fade(peak1((felt * am + squeak) * arch(n, 0.25, 1.4, 1.2)), a=0.004, r=0.03)


def chime(m, r, tau=0.55, length=1.4):
    """A small clean bell for a confirmed moment (FM, the brightness dying first)."""
    f0 = hz(m)
    n = int(length * SR)
    t = taxis(n)
    idx = 1.4 * np.exp(-t / 0.08)
    y = np.sin(2 * np.pi * f0 * t + idx * np.sin(2 * np.pi * 2.0 * f0 * t)) * np.exp(-t / tau)
    y += 0.18 * np.sin(2 * np.pi * 3.0 * f0 * t) * np.exp(-t / (tau * 0.3))
    return fade(peak1(y), a=0.0015, r=0.2)


def foley():
    fx = Bus('foley')
    r = rng(7)

    # 1. The hook: "Volunteer" being typed, the caret to HOURS, "3", "0", then the zero that does not belong
    for c in cue('key'):
        fx.put(key_click(r, 0.1 * r.random()), c['t'] + r.uniform(-0.15, 0.15), -27.0 - 1.2 * r.random(), 0.05, f"key {c['i']}")
    fx.put(key_click(r, 0.6), t1('caret'), -31.0, 0.05, 'tab to hours')
    for c in cue('digit'):
        fx.put(key_click(r, 0.35), c['t'], -26.0, 0.05, f"digit {c['i']}")
    zero_pan = xpan(575)
    fx.put(bubble(r), t1('zero'), -22.5, zero_pan, 'the added zero')

    # 2. The dive: the zero's counter opens, the camera rushes through it and arrives over the planet
    p = t1('portal')
    fx.put(paper(0.18, r, 300, 2400, 0.4) * arch(int(0.18 * SR), 0.15, 1.2, 2.2), p, -30.0, zero_pan, 'the counter opens')
    dv = cue('dive')[0]
    fx.put(whoosh(dv['dur'] / FPS + 0.12, 240, 4200, r, peak=0.82, width=0.9, up=2.6, down=1.1), dv['t'] - 2, -24.0, 0.0, 'through the zero')
    fx.put(thump(85, 44, 0.32, r, length=1.1, air=0.25, air_band=(150, 900)), t1('settle') - 1, -27.0, 0.0, 'over the planet')

    # 3. The planet: you land, the roles come up, you pick one, apply and show up
    you = xpan(470)
    fx.put(thump(170, 95, 0.05, r, 0.25, air=0.15), t1('youDrop'), -29.0, you, 'you land')
    fx.put(chime(81, r, tau=0.35, length=0.9), t1('youDrop') + 1, -32.0, you, 'landing rings')
    for c, m, lu in zip(cue('pin'), (83, 86, 90), (-31.0, -32.0, -33.0)):
        fx.put(chime(m, r, tau=0.18, length=0.5), c['t'], lu, xpan({'A': 230, 'B': 850, 'C': 760}[c['role']]), f"pin {c['role']}")
    fx.put(tick(r, 3600, 0.005, body=0.3), t1('pick'), -29.0, xpan(230), 'pick a role')
    a = cue('apply', 'A')[0]
    fx.put(stereo_sweep(whoosh(a['dur'] / FPS + 0.1, 900, 2700, r, peak=0.45, width=1.2), you, xpan(230)), a['t'], -31.0, label='apply A (plane)')
    b0 = cue('apply', 'B')[0]
    c0 = cue('apply', 'C')[0]
    span = (c0['t'] + c0['dur'] - b0['t']) / FPS + 0.1
    fx.put(stereo_sweep(whoosh(span, 1000, 3000, r, peak=0.35, width=1.2), you, xpan(820)), b0['t'], -34.0, label='apply B and C (planes)')
    for i, d in enumerate((0, 5)):
        step = mix_down((1.0, thump(120, 80, 0.035, r, 0.2)), (0.35, paper(0.08, r, 700, 4000, 0.3) * arch(int(0.08 * SR), 0.2)))
        fx.put(step, t1('showUp') + d, -31.0 - i, xpan(230), f'show up {i}')

    # 4. Confirmed: each solid line drawn back to you, its check (a two-note bell, one step higher each time), the
    #    "+N h" chip and its flight into the small certificate, whose counter clicks over
    bells = {'A': (81, 86), 'B': (83, 88), 'C': (85, 90)}
    xs = {'A': 230, 'B': 850, 'C': 760}
    for k, role in enumerate('ABC'):
        cf = cue('confirm', role)[0]
        zip_up = glide_tone(520, 1040, cf['dur'] / FPS + 0.05, 0.25, curve=0.9) * arch(int((cf['dur'] / FPS + 0.05) * SR), 0.7, 1.5, 0.8)
        fx.put(stereo_sweep(zip_up, xpan(xs[role]), you), cf['t'], -34.0 - k, label=f'confirm line {role}')
        ck = t1('check', role)
        lo, hi = bells[role]
        pair = np.zeros(int(1.4 * SR) + smp(2))
        pair[:int(1.4 * SR)] += chime(lo, r)
        pair[smp(2):smp(2) + int(1.4 * SR)] += 1.1 * chime(hi, r)
        fx.put(pair, ck, -26.0 - k, xpan(xs[role]) * 0.6, f'check {role}')
        fx.put(bubble(r, 1500, 2300, 0.05), t1('chip', role), -32.0 - k, xpan(xs[role]), f'chip {role}')
        fl = cue('fly', role)[0]
        fx.put(stereo_sweep(whoosh(fl['dur'] / FPS, 1800, 4600, r, peak=0.6, width=0.8), xpan(xs[role]), 0.0), fl['t'], -34.0 - k, label=f'chip flies {role}')
        roll = np.zeros(int(0.25 * SR))
        for j, d in enumerate((0.0, 0.045, 0.09)):
            s = tick(r, 2600 - 300 * j, 0.004, body=0.5)
            roll[int(d * SR):int(d * SR) + len(s)] += s * (1.0 - 0.2 * j)
        fx.put(roll, t1('land', role), -30.0 - k, 0.0, f'counter {role}')
    fx.put(paper(0.2, r, 700, 4500, 0.5) * arch(int(0.2 * SR), 0.3), t1('miniIn'), -31.0, 0.0, 'certificate in')

    # 5. The light sheet slides up, the certificate unfolds, the marker runs under the ID
    sh = cue('sheet')[0]
    fx.put(paper(sh['dur'] / FPS + 0.25, r, 250, 2200, 0.7) * arch(int((sh['dur'] / FPS + 0.25) * SR), 0.35, 1.4, 1.8), sh['t'], -27.0, 0.0, 'sheet slides up')
    fx.put(paper(0.22, r, 900, 5000, 0.9) * arch(int(0.22 * SR), 0.3), t1('morph') + 6, -34.0, 0.0, 'certificate unfolds')
    mk = cue('mark')[0]
    fx.put(stereo_sweep(marker(mk['dur'] / FPS + 0.06, r), -0.25, 0.2), mk['t'], -29.0, label='marker under the ID')

    # 6. The verify page: the sheet lifts away, a click in the field, the ID typed, Check pressed, the record found
    lf = cue('lift')[0]
    fx.put(whoosh(lf['dur'] / FPS + 0.15, 450, 2600, r, peak=0.5, width=1.2), lf['t'], -27.0, 0.0, 'sheet lifts away')
    fx.put(mouse(r), t1('focus'), -29.0, -0.1, 'click in the field')
    typing = cue('type')
    t0 = typing[0]['t']
    burst = np.zeros(smp(typing[-1]['t'] - t0) + int(0.2 * SR))
    for c in typing:
        s = key_click(r, 0.05 * r.random()) * r.uniform(0.55, 1.0)
        at = smp(c['t'] - t0 + r.uniform(-0.3, 0.3)) + smp(0.3)
        at = max(0, min(at, len(burst) - len(s)))
        burst[at:at + len(s)] += s
    fx.put(burst, t0 - 0.3, -30.0, -0.05, 'the ID typed')
    fx.put(mouse(r), t1('press'), -27.0, 0.1, 'Check pressed')
    fx.put(mouse(r, up=True), t1('release'), -31.0, 0.1, 'released')
    res = t1('result')
    found = np.zeros(int(1.6 * SR) + smp(4))
    for j, m in enumerate((86, 90, 93)):
        found[smp(1.5 * j):smp(1.5 * j) + int(1.6 * SR)] += chime(m, r, tau=0.6, length=1.6) * (1.0 - 0.15 * j)
    fx.put(found, res, -25.0, 0.1, 'certificate found')
    fx.put(thump(140, 90, 0.04, r, 0.2, air=0.2), res, -31.0, 0.0, 'result card settles')
    fv = cue('free')[0]
    for i, d in enumerate((0, 5)):
        fx.put(stereo_sweep(marker(0.2, r), -0.3, 0.25), fv['t'] + d, -31.0 - i, label=f'marker on "free" {i}')

    # 7. The dare: the zero again, the record says 16, the zero goes red, shakes and drops off the card
    fx.put(bubble(r), t1('dareZero'), -22.5, zero_pan, 'the zero again')
    stamp = mix_down((1.0, thump(160, 90, 0.03, r, 0.18, air=0.6, air_band=(400, 3000))), (0.5, tick(r, 2800, 0.003)))
    fx.put(stamp, t1('record'), -25.0, 0.3, 'checked: 16 h')
    rej = t1('reject')
    n = int(0.32 * SR)
    t = taxis(n)
    bonk = (np.sin(2 * np.pi * 98 * t) + 0.8 * np.sin(2 * np.pi * 104 * t) + 0.3 * np.sin(2 * np.pi * 294 * t)) * np.exp(-t / 0.09)
    bonk += 0.4 * filt(r.standard_normal(n), 'lowpass', 900) * np.exp(-t / 0.02)
    fx.put(fade(peak1(bonk), a=0.001, r=0.03), rej, -24.5, zero_pan, 'rejected')
    for j, d in enumerate((2.0, 4.5, 7.0)):
        fx.put(tick(r, 1800, 0.003, body=0.6), rej + d, -34.0 - j, zero_pan, f'shake {j}')
    drop = t1('drop')
    fx.put(bubble(r, 900, 380, 0.08), drop, -30.0, zero_pan, 'pops off')
    fx.put(stereo_sweep(whoosh(0.7, 2600, 420, r, peak=0.25, width=0.9), zero_pan, zero_pan + 0.15), drop + 2, -32.0, label='falls')

    # 8. The end card: the zero falls in from above and clicks shut as the logo's ring
    en = cue('enter')[0]
    fx.put(whoosh(en['dur'] / FPS + 0.05, 2600, 650, r, peak=0.85, width=0.9, up=2.4, down=1.0), en['t'], -28.0, 0.0, 'falls into the logo')
    ring = t1('ring')
    n = int(0.6 * SR)
    t = taxis(n)
    # a latch more than a slap: the click rises over 1 ms and is band-limited, so its tip is not all spike
    snap = filt(r.standard_normal(n), 'bandpass', [2200, 7000]) * np.minimum(1.0, t / 0.001) * np.exp(-t / 0.0035)
    snap = 0.6 * peak1(snap) + 0.7 * np.sin(2 * np.pi * 520 * t) * np.exp(-t / 0.012)
    low = thump(95, 52, 0.12, r, 0.6)
    fx.put(fade(peak1(snap + 1.1 * low), a=0.0002, r=0.05), ring, -22.0, 0.0, 'the ring closes')
    fx.put(stereo_sweep(whoosh(0.32, 2200, 6500, r, peak=0.4, width=0.9), -0.3, 0.3), t1('word'), -33.0, label='wordmark')
    fx.put(bubble(r, 900, 1250, 0.05), t1('qr'), -33.0, 0.0, 'QR code')

    fx.x = fx.x + reverb(fx.x, DESK)[:len(fx.x)] * gain(-19)
    return fx


# ---------------------------------------------------------------------------------------------------------------
# Score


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


def upright(m, r, vel=1.0, dur=0.5):
    """A plucked upright bass (the sneaking walk of the hook)."""
    f = hz(m)
    y = ks(f, dur + 0.15, r, damp=0.9975, bright=0.2)
    t = taxis(len(y))
    y = 0.7 * peak1(y) + 0.6 * np.sin(2 * np.pi * f * t) * np.exp(-t / 0.35) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.2)
    y = filt(y, 'lowpass', 1300)
    e = np.ones(len(y))
    ns = int(dur * SR)
    e[ns:] = np.linspace(1, 0, len(y) - ns) ** 2
    return fade(peak1(y * e) * vel, a=0.002, r=0.02)


def sbass(m, r, vel=1.0, dur=0.4):
    """A round synth bass: a sine with two harmonics (so small speakers still hear the note), soft attack."""
    f = hz(m)
    n = int((dur + 0.08) * SR)
    t = taxis(n)
    ph = 2 * np.pi * f * t + r.random()
    y = np.sin(ph) + 0.4 * np.sin(2 * ph) * np.exp(-t / 0.25) + 0.15 * np.sin(3 * ph) * np.exp(-t / 0.12)
    e = np.minimum(1.0, t / 0.006) * (0.65 + 0.35 * np.exp(-t / 0.12))
    ns = int(dur * SR)
    e[ns:] *= np.linspace(1, 0, n - ns) ** 2
    return filt(y * e, 'lowpass', 1000) * vel


def mallet(m, r, vel=1.0, length=0.7):
    """A soft marimba-like mallet: the fundamental rings, the 4th partial and the knock die fast."""
    f = hz(m)
    n = int(length * SR)
    t = taxis(n)
    y = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.3)
    y += 0.3 * vel * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t / 0.045)
    y += 0.08 * vel * np.sin(2 * np.pi * 9.9 * f * t) * np.exp(-t / 0.012)
    nk = int(0.004 * SR)
    y[:nk] += 0.15 * vel * filt(r.standard_normal(nk), 'bandpass', [1500, 6000]) * np.linspace(1, 0, nk)
    return fade(y * vel, a=0.0008, r=0.05)


def kick(r, vel=1.0):
    n = int(0.36 * SR)
    t = taxis(n)
    f = 46 + 74 * np.exp(-t / 0.03)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.17)
    nc = int(0.003 * SR)
    y[:nc] += 0.25 * filt(r.standard_normal(nc), 'bandpass', [1500, 6000]) * np.linspace(1, 0, nc)
    return fade(peak1(y) * vel, a=0.0005, r=0.04)


def snap(r, vel=1.0):
    """A soft clap: three tight bursts and a short tail of filtered noise."""
    n = int(0.2 * SR)
    t = taxis(n)
    e = np.zeros(n)
    for d in (0.0, 0.009, 0.018):
        k = int(d * SR)
        e[k:] += np.exp(-taxis(n - k) / 0.006)
    e += 0.5 * np.exp(-t / 0.05) * (t > 0.018)
    y = filt(r.standard_normal(n), 'bandpass', [900, 5200]) * e
    return fade(peak1(y) * vel, a=0.0005, r=0.03)


def shaker(r, vel=1.0):
    n = int(0.1 * SR)
    t = taxis(n)
    e = np.exp(-t / 0.022)
    na = int(0.007 * SR)
    e[:na] *= np.linspace(0, 1, na)
    return peak1(filt(r.standard_normal(n), 'bandpass', [5000, 12000]) * e) * vel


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
    """One stretch of the score on its own beat grid; everything is levelled after it is played."""

    def __init__(self, name, start, stop, lu, grid0=None):
        self.name, self.start, self.stop, self.lu = name, start, stop, lu
        self.grid0 = start if grid0 is None else grid0
        self.x = np.zeros((N + TAIL, 2))

    def note(self, sig, frame, db=0.0, pan=0.0):
        if frame >= self.stop or frame < self.start - 0.01:
            return
        st = sig if sig.ndim == 2 else stereo(sig, pan)
        at = smp(frame)
        k = min(len(st), len(self.x) - at)
        self.x[at:at + k] += gain(db) * st[:k]

    def beat(self, k):
        return self.grid0 + k * BEAT_FR

    def levelled(self, cut_at=None):
        """Set the section's loudness (measured over its own span), cutting everything at `cut_at` if given."""
        a, b = smp(max(0, self.start)), smp(min(self.stop, END))
        lvl = integrated(self.x[a:b]) if b - a > 0.5 * SR else loudest(self.x[a:max(b, a + int(0.5 * SR))], 0.4)
        y = self.x * gain(self.lu - lvl)
        if cut_at is not None:
            c = smp(cut_at)
            nr = int(0.025 * SR)
            y[c:c + nr] *= np.linspace(1, 0, nr)[:, None]
            y[c + nr:] = 0.0
        return y


# chords of the major groove, one a bar: D, Bm, G, A (bass root, mallet arpeggio)
GROOVE = [(38, [69, 74, 78, 81]), (35, [71, 74, 78, 83]), (31, [67, 71, 74, 79]), (33, [69, 73, 76, 81])]
ARP = [0, 1, 2, 3, 2, 1, 2, 3]  # the order the mallets walk the chord in eighths


def groove_bar(sec, bar_k, r, drums=True, light=False):
    """One bar of the major groove starting at beat 4·bar_k of the section's grid."""
    root, arp = GROOVE[bar_k % 4]
    for slot in range(8):
        f = sec.beat(4 * bar_k + slot / 2)
        if drums:
            if slot in (0, 4):
                sec.note(kick(r, 1.0 if slot == 0 else 0.85), f, -1.0)
            if slot == 7 and bar_k % 2 == 1:
                sec.note(kick(r, 0.55), f, -6.0)
            if slot in (2, 6):
                sec.note(snap(r, 0.9), f, -11.0, 0.08)
            sec.note(shaker(r, 0.75 if slot % 2 else 0.5), f, -21.0, 0.3)
        if not light or slot % 2 == 0:
            sec.note(mallet(arp[ARP[slot]], r, 0.9 if slot % 2 == 0 else 0.7, 0.6), f, -7.0 if not light else -9.0, -0.25 if slot % 2 else 0.25)
    sec.note(sbass(root, r, 0.95, 0.42), sec.beat(4 * bar_k), -1.0)
    if not light:
        sec.note(sbass(root, r, 0.7, 0.16), sec.beat(4 * bar_k + 1.5), -4.0)
        sec.note(sbass(root, r, 0.85, 0.3), sec.beat(4 * bar_k + 2), -2.0)
        sec.note(sbass(root + 7, r, 0.6, 0.14), sec.beat(4 * bar_k + 3.5), -5.0)
    sec.note(pad([root + 24] + [m - 12 for m in arp[:3]], 4 * BEAT_FR / FPS, r, attack=0.3, release=0.4, cutoff=1500), sec.beat(4 * bar_k), -14.0)


def score():
    r = rng(11)
    parts = {}
    portal = t1('portal')
    settle = t1('settle')
    sheet0 = BEATS['cert']['start']
    verify0 = BEATS['verify']['start']
    dare0 = BEATS['dare']['start']
    ring = t1('ring')

    # 1. The hook's lie, D minor: a plucked bass walking on its toes, a shaker and a rim; it stops dead on the portal
    hook = Section('hook', 0, portal, -29.5)
    walk = [[(0, 38), (3, 38), (4, 41), (6, 43), (7, 44)], [(0, 45), (3, 45), (4, 43), (6, 41), (7, 40)]]
    for bar in range(2):
        for slot, m in walk[bar]:
            hook.note(upright(m, r, 1.0 if slot == 0 else 0.8, 0.3), hook.beat(4 * bar + slot / 2), 0.0, -0.05)
        for slot in range(8):
            f = hook.beat(4 * bar + slot / 2)
            hook.note(shaker(r, 0.7 if slot % 2 else 0.45), f, -20.0, 0.3)
            if slot in (2, 6):
                hook.note(tick(r, 2200, 0.006, body=0.4), f, -15.0, -0.2)
    parts['hook'] = hook.levelled(cut_at=portal)

    # 2. The checked hours, D major: one grid from the moment the camera settles over the planet. The certificate
    #    is the quiet bar (no drums, half the mallets); the verify page brings the groove back; it stops dead as
    #    the dare starts, so "So go on" comes out of near silence
    bars = int(np.ceil((dare0 - settle) / (4 * BEAT_FR))) + 1
    for name, a, b, lu, kw in (('planet', settle, sheet0, -25.5, {}), ('certificate', sheet0, verify0, -28.5, {'drums': False, 'light': True}),
                               ('verify', verify0, dare0, -26.0, {})):
        sec = Section(name, a, b, lu, grid0=settle)
        for k in range(bars):
            if sec.beat(4 * k + 4) <= a or sec.beat(4 * k) >= b:
                continue
            groove_bar(sec, k, r, **kw)
        parts[name] = sec.levelled(cut_at=b)
    # the lift into the groove: a soft swell of the D chord over the last half second of the dive
    swell = Section('swell', settle - 15, settle + 2, -31.5)
    swell.note(pad([50, 57, 62, 66], 0.6, r, attack=0.5, release=0.15, cutoff=2400), settle - 15)
    parts['swell'] = swell.levelled(cut_at=settle + 2)

    # 3. The dare, back to D minor and almost nothing: a held low D and a clock on each beat until the ring closes
    dare = Section('dare', dare0, ring, -40.0)
    dare.note(pad([38, 50, 53], (ring - dare0) / FPS, r, attack=0.5, release=0.2, cutoff=700), dare0)
    for k in range(int((ring - dare0) / BEAT_FR) + 1):
        f = dare.beat(k)
        dare.note(tick(r, 2400 if k % 2 == 0 else 1900, 0.005, body=0.5), f, -6.0 if k % 2 == 0 else -9.0, 0.15 if k % 2 == 0 else -0.15)
    parts['dare'] = dare.levelled(cut_at=ring)

    # 4. The ring closes: D major lands with it, a short cadence (D, G, A) and the last D held to the end
    end = Section('end', ring, END, -25.0)
    for m, db in ((86, -4.0), (81, -7.0), (78, -9.0)):
        end.note(chime(m, r, tau=1.3, length=3.0), ring, db, 0.12)
    cad = [(0, 38, [69, 74, 78, 81]), (2, 31, [67, 71, 74, 79]), (4, 33, [69, 73, 76, 81]), (6, 38, [69, 74, 78, 81])]
    for beat0, root, arp in cad:
        last = beat0 == 6
        hold = (END - end.beat(beat0)) / FPS if last else 2 * BEAT_FR / FPS
        end.note(kick(r, 0.9), end.beat(beat0), -2.0)
        end.note(sbass(root, r, 0.95, hold * (0.9 if last else 0.85)), end.beat(beat0), -1.0)
        end.note(pad([root + 24] + [m - 12 for m in arp[:3]], hold, r, attack=0.15, release=0.6, cutoff=1800), end.beat(beat0), -10.0)
        if last:
            for m, db in ((86, -5.0), (81, -8.0), (78, -10.0), (74, -10.0)):
                end.note(chime(m, r, tau=1.6, length=3.0), end.beat(beat0), db, 0.1)
            continue
        end.note(snap(r, 0.8), end.beat(beat0 + 1), -12.0, 0.08)
        for slot in range(4):
            f = end.beat(beat0 + slot / 2)
            end.note(mallet(arp[ARP[slot]], r, 0.85, 0.6), f, -7.0, -0.25 if slot % 2 else 0.25)
            end.note(shaker(r, 0.7 if slot % 2 else 0.45), f, -21.0, 0.3)
    parts['end'] = end.levelled()

    music = sum(parts.values())
    music = music + reverb(music, SCORE_ROOM)[:len(music)] * gain(-15)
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
    """The film's length exactly: rumble out, a clean first sample, the last half second fading to silence."""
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
    fx = foley()
    music, music_levels = score()
    music = music * duck_curve(voice, MUSIC_DUCK_DB)[:, None]
    voice, fx_x, music = (finish(v) for v in (voice, fx.x, music))
    # the clicks carry sharp transients; shaving their very tips keeps them off the master limiter
    fx_x, fx_gr = limiter(fx_x, FX_PEAK_DBTP, look_ms=1.0, release_ms=40.0)
    dry = voice + fx_x
    assert np.isfinite(dry).all() and np.isfinite(music).all(), 'NaN in a bus'

    g_db = TARGET_LUFS - integrated(dry + music)
    for _ in range(6):
        mix, gr = limiter((dry + music) * gain(g_db), CEILING_DBTP)
        err = TARGET_LUFS - integrated(mix)
        if abs(err) < 0.03:
            break
        g_db += err
    nomusic, gr_nm = limiter(dry * gain(g_db), CEILING_DBTP)
    write('mix.wav', mix)
    write('nomusic.wav', nomusic)
    for name, x in (('stem-voice.wav', voice), ('stem-fx.wav', fx_x), ('stem-music.wav', music)):
        write(name, x * gain(g_db))

    def section(a, b, x):
        sa, sb = smp(a), smp(b)
        return round(integrated(x[sa:sb]), 1) if sb - sa > 0.5 * SR else None

    report = {
        'frames': END,
        'seconds': round(END / FPS, 3),
        'integrated_lufs': round(integrated(mix), 2),
        'true_peak_dbtp': round(true_peak(mix), 2),
        'short_term_max_lufs': round(short_term_max(mix), 2),
        'limiter_max_reduction_db': round(gr, 2),
        'fx_bus_limiter_max_reduction_db': round(fx_gr, 2),
        'nomusic_integrated_lufs': round(integrated(nomusic), 2),
        'nomusic_true_peak_dbtp': round(true_peak(nomusic), 2),
        'nomusic_limiter_max_reduction_db': round(gr_nm, 2),
        'master_gain_db': round(float(g_db), 2),
        'music_sections_lufs_premaster': music_levels,
        'stems_lufs': {'voice': round(integrated(voice * gain(g_db)), 2), 'fx': round(integrated(fx_x * gain(g_db)), 2),
                       'music': round(integrated(music * gain(g_db)), 2)},
        'beats_lufs': {b['shot']: section(b['start'], b['start'] + b['dur'], mix) for b in CUES['beats']},
        'voice_lines': placed,
        'cues': fx.log,
    }
    with open(os.path.join(OUT, 'report.json'), 'w') as fh:
        json.dump(report, fh, indent=1)
    print(json.dumps({k: v for k, v in report.items() if k not in ('voice_lines', 'cues')}, indent=1))


if __name__ == '__main__':
    main()
