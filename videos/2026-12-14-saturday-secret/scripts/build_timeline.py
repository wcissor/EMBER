"""Turn the script (remotion/src/beats.json) and the chosen voice takes into the film's timeline.

Usage: HF_HUB_OFFLINE=1 python3 -I scripts/build_timeline.py <picks.json> [whisper_model]
       python3 -I scripts/build_timeline.py --fake      (stand-in timing for building shots before the takes exist)
       python3 -I scripts/build_timeline.py --replace   (keep the lines in timeline.json, place them again after a
                                                         change to the beats' pre/post padding or gaps)
picks.json: {"hA": {"file": "/abs/take.wav", "tts": "text the take was made from", "tempo": 1.0}, ...}

For each line: trims the take's silence (−45 dBFS, 50 ms kept), optionally speeds it up without changing pitch
(ffmpeg atempo), writes build/voice/<id>.wav (48 kHz mono), finds word times with faster-whisper and maps them
onto the on-screen words, and measures a per-frame mouth envelope (RMS, attack/release smoothed, 0–100).
Then it places every line: beats play in order, each line after its gap, padded by the beat's pre/post frames.
Writes remotion/src/timeline.json, which both the film and the sound mix read.
"""
import difflib
import json
import math
import os
import re
import subprocess
import sys
import wave

import numpy as np

FPS = 30
SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
BEATS = os.path.join(ROOT, 'remotion', 'src', 'beats.json')
OUT = os.path.join(ROOT, 'remotion', 'src', 'timeline.json')
VOICE_DIR = os.path.join(ROOT, 'build', 'voice')


def norm(t: str) -> list:
    t = t.lower().replace('’', "'").replace('“', '').replace('”', '').replace('…', ' ')
    t = t.replace('a.m.', 'am').replace('8', 'eight')
    return re.sub(r"[^a-z0-9' ]", ' ', t).split()


def read_wav(path: str) -> tuple:
    with wave.open(path, 'rb') as w:
        sr = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
        if w.getnchannels() > 1:
            x = x.reshape(-1, w.getnchannels()).mean(axis=1)
    return x, sr


def write_wav(path: str, x: np.ndarray, sr: int) -> None:
    tmp = path + '.part.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    os.replace(tmp, path)


def prepare(line_id: str, pick: dict) -> np.ndarray:
    """Resample to 48 kHz (and apply tempo) with ffmpeg, then trim silence and add tiny fades."""
    out = os.path.join(VOICE_DIR, f'{line_id}.wav')
    tmp = out + '.ff.wav'
    af = [f'aresample={SR}']
    tempo = float(pick.get('tempo', 1.0))
    if abs(tempo - 1.0) > 1e-3:
        af.append(f'atempo={tempo:.4f}')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pick['file'], '-af', ','.join(af), '-ac', '1', '-c:a', 'pcm_s16le', tmp], check=True)
    x, sr = read_wav(tmp)
    os.remove(tmp)
    assert sr == SR
    win = int(0.01 * SR)
    rms = np.sqrt(np.convolve(x * x, np.ones(win) / win, mode='same'))
    thr = 10 ** (-45 / 20)
    idx = np.where(rms > thr)[0]
    a = max(0, idx[0] - int(0.05 * SR))
    b = min(len(x), idx[-1] + int(0.05 * SR))
    y = x[a:b].copy()
    f = int(0.006 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    peak = np.abs(y).max()
    y *= (10 ** (-3 / 20)) / max(peak, 1e-6)
    write_wav(out, y, SR)
    return y


def envelope(y: np.ndarray) -> list:
    """Mouth openness per frame, 0–100: RMS per 1/30 s, normalised to the take's loud level, smoothed."""
    hop = SR // FPS
    n = math.ceil(len(y) / hop)
    r = np.array([np.sqrt(np.mean(y[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)])
    ref = np.percentile(r, 90) + 1e-6
    v = np.clip((20 * np.log10(r / ref) + 30) / 30, 0, 1)  # −30 dB → 0, the loud level → 1
    out, cur = [], 0.0
    for t in v:
        cur = cur + (t - cur) * (0.75 if t > cur else 0.45)
        out.append(int(round(cur * 100)))
    return out


def word_times(model, y: np.ndarray, tts_text: str, shown: str) -> list:
    """[[word, start_frame, end_frame], ...] for the on-screen words."""
    y16 = y[::3].astype(np.float32)
    segs, _ = model.transcribe(y16, language='en', beam_size=5, word_timestamps=True, vad_filter=False, initial_prompt=tts_text)
    heard = [w for s in segs for w in (s.words or [])]
    hw = [norm(w.word)[0] if norm(w.word) else '' for w in heard]
    tts = norm(tts_text)
    times = [None] * len(tts)
    sm = difflib.SequenceMatcher(a=tts, b=hw, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            w = heard[blk.b + k]
            times[blk.a + k] = (float(w.start), float(w.end))
    # fill gaps by interpolating between known neighbours
    dur = len(y) / SR
    known = [i for i, t in enumerate(times) if t]
    for i in range(len(times)):
        if times[i]:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        t0 = times[prev][1] if prev is not None else 0.0
        t1 = times[nxt][0] if nxt is not None else dur
        span = (nxt if nxt is not None else len(times)) - (prev if prev is not None else -1)
        pos = i - (prev if prev is not None else -1)
        s = t0 + (t1 - t0) * (pos - 1) / span
        e = t0 + (t1 - t0) * pos / span
        times[i] = (s, e)
    words = shown.split()
    if len(words) != len(tts):
        # map by position along the line
        out = []
        for j, w in enumerate(words):
            k = min(len(tts) - 1, int(j * len(tts) / len(words)))
            out.append([w, times[k][0], times[k][1]])
    else:
        out = [[w, times[j][0], times[j][1]] for j, w in enumerate(words)]
    return [[w, int(round(s * FPS)), max(int(round(s * FPS)) + 1, int(round(e * FPS)))] for w, s, e in out]


def place(beats: list, lines: dict) -> tuple:
    out, t = [], 0
    for b in beats:
        start = t
        t += b['pre']
        placed = []
        for lid, gap in b['lines']:
            t += gap
            placed.append({'id': lid, 'at': t - start, 'dur': lines[lid]['dur']})
            t += lines[lid]['dur']
        t += b['post']
        out.append({'shot': b['shot'], 'start': start, 'dur': t - start, 'lines': placed})
    return out, t


def fake_lines(beats: dict) -> dict:
    """Stand-in timing before the takes are chosen: 2.6 words a second, a syllable-like mouth pattern."""
    lines = {}
    for lid, meta in beats['lines'].items():
        words = meta['text'].split()
        per = int(FPS / 2.6)
        env = [int(60 + 40 * math.sin(i * 1.9)) if (i % per) < per - 2 else 5 for i in range(per * len(words))]
        lines[lid] = {'speaker': meta['speaker'], 'text': meta['text'], 'accent': meta.get('accent'), 'dur': per * len(words),
                      'words': [[w, i * per, (i + 1) * per - 1] for i, w in enumerate(words)], 'env': env}
    return lines


def main() -> None:
    beats = json.load(open(BEATS))
    if sys.argv[1] == '--fake':
        lines = fake_lines(beats)
    elif sys.argv[1] == '--replace':
        with open(OUT) as fh:
            lines = json.load(fh)['lines']
    else:
        lines = real_lines(beats, json.load(open(sys.argv[1])), sys.argv[2] if len(sys.argv) > 2 else 'medium')
    hooks = {}
    for h, bl in beats['hooks'].items():
        placed, dur = place(bl, lines)
        hooks[h] = {'dur': dur, 'beats': placed}
    body, bdur = place(beats['body'], lines)
    tl = {'fps': FPS, 'hooks': hooks, 'body': {'dur': bdur, 'beats': body}, 'lines': lines}
    tmp = OUT + '.part'
    with open(tmp, 'w') as f:
        json.dump(tl, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, OUT)
    print('hooks', {h: v['dur'] for h, v in hooks.items()}, 'body', bdur, 'total A', hooks['A']['dur'] + bdur)


def real_lines(beats: dict, picks: dict, model_name: str) -> dict:
    os.makedirs(VOICE_DIR, exist_ok=True)
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device='cpu', compute_type='int8')
    lines = {}
    for lid, meta in beats['lines'].items():
        if lid not in picks:
            print(f'missing pick for {lid}', file=sys.stderr)
            continue
        y = prepare(lid, picks[lid])
        lines[lid] = {
            'speaker': meta['speaker'],
            'text': meta['text'],
            'accent': meta.get('accent'),
            'dur': math.ceil(len(y) / SR * FPS),
            'words': word_times(model, y, picks[lid]['tts'], meta['text']),
            'env': envelope(y),
        }
        print(lid, lines[lid]['dur'], ' '.join(f'{w}@{s}' for w, s, _ in lines[lid]['words']), flush=True)
    return lines


if __name__ == '__main__':
    main()
