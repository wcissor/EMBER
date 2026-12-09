"""Place mum's ElevenLabs lines on the beat grid and write the lines stem + remotion/src/huss/cues.json.

Takes (voices/takes, eleven_v3, Azerbaijani): ana-1 (mum: tea, sleep, neighbour, huss). Her three lines go where the
picture needs them, within one beat of the plan; cues.json must not change once the picture is rendered (checked at
the end, on the keys the picture reads).

Every «huss» comes from the reference ad since 8 Dec 2026 (scripts/voice/huss_clip.py, asked for in place of the voiced
ones). The voiced «huss» stay in voices/takes, unused: son-1 / son-2 (Abbas: 4 calm breaths, 1 deadpan «huss.», 4
breathless) and the «huss» at the end of ana-1.

Stem (48 kHz mono, 574 frames): build/audio/lines.wav (both mixes).

With --lang en: mum's English take (ana-en-1 unless --take names another, same voice, eleven_v3, the three lines
without the «huss») → build/audio/lines-en.wav and cues-en.json. Its lines are found by the prompt's long pauses (a
comma can split a line in two), then placed on the same frames as the Azerbaijani ones. cues-en.json starts as a
provisional copy of the Azerbaijani cues (marked "provisional"), which this replaces.

Usage: python3 scripts/voice/place.py [--lang en] [--take NAME]   (from the video folder)
"""
import argparse, json, subprocess, wave
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TAKES = ROOT / 'voices' / 'takes'
OUT = ROOT / 'build' / 'audio'
_ap = argparse.ArgumentParser()
_ap.add_argument('--lang', choices=('az', 'en'), default='az')
_ap.add_argument('--take', help='the take to place (default: ana-1, or ana-en-1 with --lang en)')
ARGS = _ap.parse_args()
LANG = ARGS.lang
SFX = '' if LANG == 'az' else f'-{LANG}'  # the Azerbaijani files keep their names
TAKE = ARGS.take or ('ana-1' if LANG == 'az' else 'ana-en-1')
CUES = ROOT / 'remotion' / 'src' / 'huss' / f'cues{SFX}.json'
SR = 48000
FPS = 30
N = int(round(574 / FPS * SR))


def load(name):
    path = TAKES / f'{name}.wav'
    if not path.exists():  # the repo keeps the ElevenLabs mp3s; this decode gives the working wav, sample for sample
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(TAKES / f'{name}.mp3'), '-ar', str(SR), '-ac', '1',
                        '-c:a', 'pcm_s16le', str(path)], check=True)
    w = wave.open(str(path))
    assert w.getframerate() == SR
    return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768


def segments(a, th=-42, gap=0.18, minlen=0.08):
    hop = int(SR * 0.005)
    fr = len(a) // hop
    db = 20 * np.log10(np.sqrt(np.array([np.mean(a[i * hop:(i + 1) * hop] ** 2) for i in range(fr)]) + 1e-12))
    on = db > th
    g = int(gap / 0.005)
    out, i = [], 0
    while i < fr:
        if on[i]:
            j = i
            while j < fr and (on[j] or on[j:j + g].any()):
                j += 1
            if (j - i) * 0.005 >= minlen:
                # refine the onset: walk back while the level stays above -55 dB (the breathy «h»)
                k = i
                while k > 0 and db[k - 1] > -55:
                    k -= 1
                out.append([k * hop / SR, j * hop / SR])
            i = j
        else:
            i += 1
    return out


def cut(a, t0, t1, fade_in=0.008, fade_out=0.04):
    x = a[int(t0 * SR):int(t1 * SR)].copy()
    fi, fo = int(fade_in * SR), int(fade_out * SR)
    x[:fi] *= np.linspace(0, 1, fi)
    x[-fo:] *= np.linspace(1, 0, fo)
    return x


def rms_db(x):
    return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def at_level(x, target_db):
    return x * 10 ** ((target_db - rms_db(x[np.abs(x) > 1e-4])) / 20)


def put(bus, x, frame, pre=0.0):
    i = int(round((frame / FPS - pre) * SR))
    j = min(N, i + len(x))
    bus[i:j] += x[: j - i]


def phrases(segs, long_gap=0.45):
    """Segments grouped into lines: a gap of long_gap s or more (the prompt's [long pause]) starts a new line."""
    out = [[segs[0]]]
    for seg in segs[1:]:
        if seg[0] - out[-1][-1][1] < long_gap:
            out[-1].append(seg)
        else:
            out.append([seg])
    return out


ana = load(TAKE)
A = segments(ana)
if LANG == 'az':
    # ana-1: tea, sleep, neighbour (two phrases), huss (unused: the «huss» come from the reference ad)
    assert len(A) == 5, A
    tea, sleep, nb1, nb2, _ = A
    TEA, SLEEP, NB = [tea], [sleep], [nb1, nb2]
else:
    # the English take: tea, sleep, neighbour, split by the prompt's long pauses
    LINES = phrases(A)
    assert len(LINES) == 3, LINES
    TEA, SLEEP, NB = LINES

lines = np.zeros(N)
PRE = 0.01  # 10 ms of pre-roll before the onset

# dialogue: mum's lines where the picture needs them
cues = {}
def place_line(key, parts, start_frame, level=-20, gap=0.22):
    x = np.concatenate([np.concatenate([cut(ana, p[0] - PRE, p[1] + 0.05), np.zeros(int(gap * SR))]) for p in parts])[: -int(gap * SR)]
    x = at_level(x, level)
    put(lines, x, start_frame, pre=PRE)
    end = start_frame + (len(x) / SR - PRE) * FPS
    cues[key] = {'start': start_frame, 'end': int(round(end))}

place_line('tea', TEA, 176)
place_line('sleep', SLEEP, 223)
place_line('neighbour', NB, 276, gap=0.18)

OUT.mkdir(parents=True, exist_ok=True)
y = np.clip(lines, -1, 1)
with wave.open(str(OUT / f'lines{SFX}.wav'), 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((y * 32767).astype(np.int16).tobytes())

cut89 = cues['neighbour']['end'] + 2
data = {
    'note': 'Written by scripts/voice/place.py from the chosen takes. Frames at 30 fps.',
    'lines': cues,
    'cut89': cut89,
    'glassDown': 174,
    'takes': {
        'mum': f'{TAKE} (Ana (Qonşunun qızı), designed voice, eleven_v3{", English" if LANG == "en" else ""})',
        'huss': 'every «huss» from the reference ad (scripts/voice/huss_clip.py), since 8 Dec 2026',
    },
}
old = json.loads(CUES.read_text()) if CUES.exists() else None
PICTURE = ('lines', 'cut89', 'glassDown')  # what the picture reads (grid.ts); 'note' and 'takes' are records
if old is not None and not old.get('provisional') and any(old.get(k) != data[k] for k in PICTURE):
    raise SystemExit(f'cues.json would change (the rendered picture uses it): {old} → {data}')
CUES.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(data['lines']), 'cut89', cut89)
print('segments ana', [[round(a, 2), round(b, 2)] for a, b in A])
