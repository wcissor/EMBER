#!/usr/bin/env python3
"""Every «huss» in the video, cut from the reference ad's sound (asked for on 8 Dec 2026, in place of the voiced «huss»).

The ad's sound runs at this video's 70 BPM (its calm «huss» come every 0.86 s, its frenzy on 16th notes), so its pieces
go in whole, each on its grid frame:

  calm run   ad 0.010–5.145 s from f0   six «huss» on f0, 26, 51, 77, 103 and 129 (each within a frame), with the ad's
                                        music under them. It stops on the beat at f154, where the ad's seventh «huss»
                                        would come: the counter counts six. (The first 10 ms are left out: that centres
                                        the six on their frames.)
  reply      ad 6.70–7.12 s             his «huss» after the ad's first line, its attack on f206
  frenzy     ad 12.017–13.725 s         «huss» on every 16th note over the music, out of the ad's silence: its attack on
                                        f386, with 8 ms ahead of it, so row 9 keeps its room tone alone; it stops on the
                                        cut at f437
  both       ad 14.48–14.95 s           the ad's last «huss», the two of them, its attack on f463

An attack is where the loud part starts: the first 5 ms step within 10 dB of the piece's loudest (as in place.py).
One gain for every piece keeps the ad's own balance: the ad's first line (5.46–6.50 s) comes out at the level of mum's
lines (−20 dB, place.py) and the «huss» follow it.

  build/audio/huss_runs.wav      calm run + frenzy (the orig mix only: the trend mix leaves them to the in-app sound)
  build/audio/huss_replies.wav   f206 + f463 (both mixes)
  (48 kHz, mono, float, 574 frames)

The ad is another company's work and this repo is public, so the ad is not in the repo: keep it at
footage/reference-ad.mp4 (gitignored; its sha256 is checked) or pass its path.
Usage: python3 -I scripts/voice/huss_clip.py [path/to/the/ad.mp4]   (from the video folder)
"""
import hashlib, subprocess, sys
import numpy as np
from pathlib import Path
from scipy.io import wavfile

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'build' / 'audio'
AD = ROOT / 'footage' / 'reference-ad.mp4'
AD_SHA256 = 'd55d14c597e27e89702dca60936f61fadaff1bad486dbd0c67ed29ecbcf230a1'  # the file supplied on 8 Dec 2026
SR = 48000
FPS = 30
N = int(round(574 / FPS * SR))
LINE_DB = -20.0  # mum's lines, as place.py sets them
AD_LINE = (5.46, 6.50)  # the ad's first line, the level reference

CALM = (0.010, 5.145)  # placed from f0
REPLY = (6.70, 7.12, 206)  # (from, to, the frame its attack lands on)
FRENZY_AT = (12.0, 12.25, 386)  # the window its attack is found in, and its frame
FRENZY_PRE = 0.008  # kept ahead of the frenzy's attack: row 9 holds room tone alone up to f386
FRENZY_END = 437  # the cut to the two-shot
BOTH = (14.48, 14.95, 463)


def decode(path):
    """The ad's sound as 48 kHz mono (its two channels are the same signal, correlation 0.99), float64."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-map', '0:a:0', '-ac', '1', '-ar', str(SR),
                          '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def level_db(x):
    """RMS over the samples above −80 dBFS: the measure place.py's at_level uses."""
    return 20 * np.log10(np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2)))


def attack(a, t0, t1, rel=-10.0):
    """Where the loud part of a «huss» starts (s): the first 5 ms step within `rel` dB of the piece's loudest step."""
    hop = int(SR * 0.005)
    seg = a[int(t0 * SR):int(t1 * SR)]
    n = len(seg) // hop
    db = 20 * np.log10(np.sqrt((seg[:n * hop].reshape(n, hop) ** 2).mean(axis=1)) + 1e-12)
    return t0 + int(np.argmax(db > db.max() + rel)) * hop / SR


def cut(a, t0, t1, fade_in, fade_out):
    x = a[int(round(t0 * SR)):int(round(t1 * SR))].copy()
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    x[:fi] *= np.linspace(0, 1, fi)
    x[-fo:] *= np.linspace(1, 0, fo)
    return x


def put(bus, x, at_s):
    i = int(round(at_s * SR))
    assert i >= 0 and i + len(x) <= N, (at_s, len(x))
    bus[i:i + len(x)] += x


def main():
    path = Path(sys.argv[1]) if len(sys.argv) > 1 else AD
    if not path.exists():
        sys.exit(f'{path} not found: the reference ad is not in the repo (see the docstring)')
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != AD_SHA256:
        sys.exit(f'{path} is not the reference ad supplied on 8 Dec 2026 (sha256 {digest})')
    ad = decode(path)
    gain = 10 ** ((LINE_DB - level_db(ad[int(AD_LINE[0] * SR):int(AD_LINE[1] * SR)])) / 20)
    ad = ad * gain
    runs, replies = np.zeros(N), np.zeros(N)
    placed = {}

    # the calm run: from f0, stopping on the beat at f154 (ad 5.145 s, the dip before its seventh «huss»)
    put(runs, cut(ad, *CALM, fade_in=0.002, fade_out=0.045), 0.0)
    placed['calm (ad 0.010 s at f0)'] = 0.0

    # the frenzy: its attack on f386, 8 ms of the ad's silence ahead of it, to the cut at f437
    ta = attack(ad, FRENZY_AT[0], FRENZY_AT[1])
    t1 = ta + (FRENZY_END - FRENZY_AT[2]) / FPS
    put(runs, cut(ad, ta - FRENZY_PRE, t1, fade_in=0.004, fade_out=0.025), FRENZY_AT[2] / FPS - FRENZY_PRE)
    placed[f'frenzy (ad {ta:.3f} s at f{FRENZY_AT[2]}, to ad {t1:.3f} s at f{FRENZY_END})'] = FRENZY_PRE

    # the reply and the last «huss»: each attack on its frame
    for name, (t0, t1, frame) in (('reply', REPLY), ('both', BOTH)):
        ta = attack(ad, t0, t1)
        put(replies, cut(ad, t0, t1, fade_in=0.005, fade_out=0.04), frame / FPS - (ta - t0))
        placed[f'{name} (ad {ta:.3f} s at f{frame})'] = ta - t0

    OUT.mkdir(parents=True, exist_ok=True)
    for name, x in (('huss_runs', runs), ('huss_replies', replies)):
        wavfile.write(OUT / f'{name}.wav', SR, x.astype(np.float32))
    print(f'gain {20 * np.log10(gain):+.2f} dB (the ad\'s first line to {LINE_DB:.0f} dB)')
    print('ahead of each attack (frames):', {k: round(v * FPS, 2) for k, v in placed.items()})
    print('peaks (dBFS): runs %.1f, replies %.1f' % tuple(20 * np.log10(np.abs(x).max()) for x in (runs, replies)))


if __name__ == '__main__':
    main()
