"""Turn the script (remotion/src/beats.json) and the chosen voice takes into the film's timeline.

Usage: HF_HUB_OFFLINE=1 python3 -I scripts/build_timeline.py scripts/voice/picks.json [whisper_model]
       python3 -I scripts/build_timeline.py --replace   (keep the measured lines, place them again after a change to
                                                         the beats' pre/post padding or gaps)
picks.json: {"L1": {"file": "build/voice-takes/L1-s3.wav", "tts": "text the take was made from", "tempo": 1.0,
             "keep_tail": false}, ...}   (paths relative to the project folder)

For each line: trims the take's silence (−45 dBFS, 50 ms kept; 150 ms after a tail that must stay, such as L8's
chuckle), optionally speeds it up without changing pitch (ffmpeg atempo), normalises the peak to −3 dBFS, writes
build/voice/<id>.wav (48 kHz mono) and finds word times with faster-whisper, mapped onto the on-screen words.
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
    t = re.sub(r'\[[^\]]*\]', ' ', t)  # audio tags such as [chuckle] are not words
    t = t.lower().replace('’', "'").replace('“', '').replace('”', '')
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
    src = pick['file'] if os.path.isabs(pick['file']) else os.path.join(ROOT, pick['file'])
    subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-y', '-i', src, '-af', ','.join(af), '-ac', '1', '-c:a', 'pcm_s16le', tmp], check=True)
    x, sr = read_wav(tmp)
    os.remove(tmp)
    assert sr == SR
    win = int(0.01 * SR)
    rms = np.sqrt(np.convolve(x * x, np.ones(win) / win, mode='same'))
    thr = 10 ** (-45 / 20)
    idx = np.where(rms > thr)[0]
    a = max(0, idx[0] - int(0.05 * SR))
    b = min(len(x), idx[-1] + int((0.15 if pick.get('keep_tail') else 0.05) * SR))
    y = x[a:b].copy()
    f = int(0.006 * SR)
    y[:f] *= np.linspace(0, 1, f)
    y[-f:] *= np.linspace(1, 0, f)
    peak = np.abs(y).max()
    y *= (10 ** (-3 / 20)) / max(peak, 1e-6)
    write_wav(out, y, SR)
    return y


def word_times(model, y: np.ndarray, tts_text: str, shown: str) -> list:
    """[[word, start_frame, end_frame], ...] for the on-screen words, relative to the line's start."""
    y16 = y[::3].astype(np.float32)
    prompt = re.sub(r'\[[^\]]*\]', '', tts_text).strip()
    segs, _ = model.transcribe(y16, language='en', beam_size=5, word_timestamps=True, vad_filter=False, initial_prompt=prompt)
    heard = [w for s in segs for w in (s.words or [])]
    hw = [norm(w.word)[0] if norm(w.word) else '' for w in heard]
    tts = norm(tts_text)
    times = [None] * len(tts)
    sm = difflib.SequenceMatcher(a=tts, b=hw, autojunk=False)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            w = heard[blk.b + k]
            times[blk.a + k] = (float(w.start), float(w.end))
    dur = len(y) / SR
    known = [i for i, t in enumerate(times) if t]
    for i in range(len(times)):
        if times[i]:
            continue
        prev = max([k for k in known if k < i], default=None)
        nxt = min([k for k in known if k > i], default=None)
        t0 = times[prev][1] if prev is not None else 0.0
        t1 = times[nxt][0] if nxt is not None else (times[prev][1] + 0.3 if prev is not None else dur)
        span = (nxt if nxt is not None else len(times)) - (prev if prev is not None else -1)
        pos = i - (prev if prev is not None else -1)
        times[i] = (t0 + (t1 - t0) * (pos - 1) / span, t0 + (t1 - t0) * pos / span)
    # map each on-screen word onto the spoken tokens it covers ("voluntrack.site" = "voluntrack dot site")
    shown_words = shown.split()
    sub, owner = [], []
    for j, w in enumerate(shown_words):
        for tok in norm(w):
            sub.append(tok)
            owner.append(j)
    spans = [[] for _ in shown_words]
    sm2 = difflib.SequenceMatcher(a=sub, b=tts, autojunk=False)
    for blk in sm2.get_matching_blocks():
        for k in range(blk.size):
            spans[owner[blk.a + k]].append(blk.b + k)
    for op, a0, a1, b0, b1 in sm2.get_opcodes():
        if op == 'replace':  # e.g. "site" shown for "dot site" spoken
            for a in range(a0, a1):
                spans[owner[a]].extend(range(b0, b1))
    out = []
    for j, w in enumerate(shown_words):
        ks = sorted(set(spans[j]))
        if ks:
            s, e = times[ks[0]][0], times[ks[-1]][1]
        else:
            k = min(len(tts) - 1, int(j * len(tts) / len(shown_words)))
            s, e = times[k]
        out.append([w, int(round(s * FPS)), max(int(round(s * FPS)) + 1, int(round(e * FPS)))])
    return out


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


def real_lines(beats: dict, picks: dict, model_name: str) -> dict:
    os.makedirs(VOICE_DIR, exist_ok=True)
    from faster_whisper import WhisperModel
    model = WhisperModel(model_name, device='cpu', compute_type='int8')
    lines = {}
    for lid, meta in beats['lines'].items():
        y = prepare(lid, picks[lid])
        lines[lid] = {
            'text': meta['text'],
            'dur': math.ceil(len(y) / SR * FPS),
            'words': word_times(model, y, picks[lid]['tts'], meta['text']),
        }
        print(lid, lines[lid]['dur'], ' '.join(f'{w}@{s}-{e}' for w, s, e in lines[lid]['words']), flush=True)
    return lines


def main() -> None:
    beats = json.load(open(BEATS))
    if sys.argv[1] == '--replace':
        with open(OUT) as fh:
            lines = json.load(fh)['lines']
    else:
        lines = real_lines(beats, json.load(open(sys.argv[1])), sys.argv[2] if len(sys.argv) > 2 else 'medium')
    placed, dur = place(beats['beats'], lines)
    tl = {'fps': FPS, 'dur': dur, 'beats': placed, 'lines': lines}
    tmp = OUT + '.part'
    with open(tmp, 'w') as f:
        json.dump(tl, f, ensure_ascii=False, separators=(',', ':'))
    os.replace(tmp, OUT)
    print('total', dur, 'frames', round(dur / FPS, 2), 's')
    for b in placed:
        print(f"  {b['shot']:8s} {b['start']:4d} +{b['dur']:3d}  " + ' '.join(f"{l['id']}@{b['start'] + l['at']}({l['dur']})" for l in b['lines']))


if __name__ == '__main__':
    main()
