"""Place the ElevenLabs takes on the beat grid and write the voice stems + remotion/src/huss/cues.json.

Takes (voices/takes, eleven_v3, Azerbaijani): ana-1 (mum: tea, sleep, neighbour, huss), son-1 / son-2 (Abbas:
4 calm breaths, 1 deadpan «huss.», 4 breathless). Each «huss» is placed by its attack (where the loud part starts,
after the breathy «h») on its grid frame, so it lands with the click; the «h» runs up to 0.15 s ahead of the beat, but
never before frame 0 and never into row 9, which holds room tone alone so the frenzy hits hard on the cut at f386. The two takes alternate. The dialogue follows the takes, within one beat of the plan; cues.json must
not change once the picture is rendered (checked at the end).

Stems (48 kHz mono, 574 frames): build/audio/huss_breaths.wav (orig only), build/audio/lines.wav (both mixes).
"""
import json, subprocess, wave
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TAKES = ROOT / 'voices' / 'takes'
OUT = ROOT / 'build' / 'audio'
CUES = ROOT / 'remotion' / 'src' / 'huss' / 'cues.json'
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


def attack(a, t0, t1, rel=-10.0):
    """Where the loud part of a «huss» starts (s): the first 5 ms step within `rel` dB of the segment's loudest step."""
    hop = int(SR * 0.005)
    seg = a[int(t0 * SR):int(t1 * SR)]
    n = len(seg) // hop
    db = 20 * np.log10(np.sqrt((seg[:n * hop].reshape(n, hop) ** 2).mean(axis=1)) + 1e-12)
    return t0 + int(np.argmax(db > db.max() + rel)) * hop / SR


LEAD_MAX = 0.15  # the longest breathy «h» kept ahead of the beat


def put_hit(bus, src, seg, frame, level, tail=0.06, max_len=None, fade_out=0.04, not_before=0):
    """One «huss» with its attack on `frame`. The lead-in before the attack comes along: at most LEAD_MAX, and nothing
    before the frame `not_before`."""
    t0, t1 = seg
    ta = attack(src, t0, t1)
    lead = min(ta - t0 + PRE, LEAD_MAX, (frame - not_before) / FPS)
    start = ta - lead
    end = t1 + tail if max_len is None else min(t1 + tail, start + max_len)
    x = at_level(cut(src, start, end, fade_in=max(0.003, min(0.008, lead)), fade_out=fade_out), level)
    put(bus, x, frame, pre=lead)
    return lead


def put(bus, x, frame, pre=0.0):
    i = int(round((frame / FPS - pre) * SR))
    j = min(N, i + len(x))
    bus[i:j] += x[: j - i]


ana, s1, s2 = load('ana-1'), load('son-1'), load('son-2')
A, S1, S2 = segments(ana), segments(s1), segments(s2)
assert len(S1) == 9 and len(S2) == 9, (len(S1), len(S2))
# ana-1: tea, sleep, neighbour (two phrases), huss
assert len(A) == 5, A
tea, sleep, nb1, nb2, mhuss = A

breaths = np.zeros(N)
lines = np.zeros(N)
PRE = 0.01  # 10 ms of pre-roll before the onset
leads = {}
FRENZY_CUT = 386  # row 9 ends here: room tone alone before it

# calm breaths on the grid, alternating the two takes
calm = [(s1, S1[0]), (s2, S2[0]), (s1, S1[1]), (s2, S2[1]), (s1, S1[2]), (s2, S2[2])]
for f, (src, seg) in zip([0, 26, 51, 77, 103, 129], calm):
    leads[f] = put_hit(breaths, src, seg, f, -21)
# frenzy: breathless, 13 frames apart, trimmed to 0.40 s
fren = [(s1, S1[5]), (s2, S2[5]), (s1, S1[6]), (s2, S2[6])]
for f, (src, seg) in zip([386, 399, 411, 424], fren):
    leads[f] = put_hit(breaths, src, seg, f, -19, tail=0.04, max_len=0.40, fade_out=0.05, not_before=FRENZY_CUT)

# dialogue: mum's lines where the picture needs them
cues = {}
def place_line(key, parts, start_frame, level=-20, gap=0.22):
    x = np.concatenate([np.concatenate([cut(ana, p[0] - PRE, p[1] + 0.05), np.zeros(int(gap * SR))]) for p in parts])[: -int(gap * SR)]
    x = at_level(x, level)
    put(lines, x, start_frame, pre=PRE)
    end = start_frame + (len(x) / SR - PRE) * FPS
    cues[key] = {'start': start_frame, 'end': int(round(end))}

place_line('tea', [tea], 176)
place_line('sleep', [sleep], 223)
place_line('neighbour', [nb1, nb2], 276, gap=0.18)
# his deadpan reply on the beat (f206), and both at f463
leads[206] = put_hit(lines, s1, S1[4], 206, -21)
leads[463] = put_hit(lines, s2, S2[4], 463, -21)
leads['463 mum'] = put_hit(lines, ana, mhuss, 463, -23)

OUT.mkdir(parents=True, exist_ok=True)
for name, x in [('huss_breaths', breaths), ('lines', lines)]:
    y = np.clip(x, -1, 1)
    with wave.open(str(OUT / f'{name}.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())

cut89 = cues['neighbour']['end'] + 2
data = {
    'note': 'Written by scripts/voice/place.py from the chosen takes. Frames at 30 fps.',
    'lines': cues,
    'cut89': cut89,
    'glassDown': 174,
    'takes': {
        'mum': 'ana-1 (Ana (Qonşunun qızı), designed voice, eleven_v3)',
        'son': 'son-1 / son-2 (Abbas, library voice, eleven_v3), alternating',
    },
}
old = json.loads(CUES.read_text()) if CUES.exists() else None
if old is not None and old != data:
    raise SystemExit(f'cues.json would change (the rendered picture uses it): {old} → {data}')
CUES.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(data['lines']), 'cut89', cut89)
print('segments ana', [[round(a, 2), round(b, 2)] for a, b in A])
print('«h» ahead of each attack (frames):', {k: round(v * FPS, 2) for k, v in leads.items()})
