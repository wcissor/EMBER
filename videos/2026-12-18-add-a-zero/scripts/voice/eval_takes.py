"""Score voice takes without listening: words heard, timing, pitch and closeness to the reference voice.

Usage: python3 -I eval_takes.py <model_dir> <takes.json> <out.json>
takes.json: [{"file": "...24k.wav", "text": "expected words", "ref": "...ref-24k.wav"}]
For each take: whisper transcript (medium, en) + word times, word match ratio, speech span, speech rate,
median F0 and its spread, peak, and cosine similarity of the voice embedding to the reference's (Chatterbox's
own speech encoder).
"""
import difflib
import json
import os
import re
import sys
import wave

import numpy as np
import onnxruntime as ort
from faster_whisper import WhisperModel

SR = 24000


def load(path: str) -> np.ndarray:
    with wave.open(path, 'rb') as w:
        assert w.getframerate() == SR and w.getnchannels() == 1, path
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0


def words(t: str) -> list:
    return re.sub(r"[^a-z0-9' ]", ' ', t.lower().replace('’', "'")).split()


def f0_track(x: np.ndarray, sr: int = SR) -> np.ndarray:
    """Plain autocorrelation pitch per 40 ms frame (60–400 Hz); voiced frames only."""
    hop, win = int(0.01 * sr), int(0.04 * sr)
    lo, hi = int(sr / 400), int(sr / 60)
    out = []
    for i in range(0, len(x) - win, hop):
        f = x[i:i + win] - x[i:i + win].mean()
        e = float((f * f).sum())
        if e < 1e-4:
            continue
        ac = np.correlate(f, f, 'full')[win - 1:]
        ac /= ac[0] + 1e-9
        lag = lo + int(np.argmax(ac[lo:hi]))
        if ac[lag] > 0.55:
            out.append(sr / lag)
    return np.array(out)


def main() -> None:
    model_dir, takes_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
    so = ort.SessionOptions()
    so.intra_op_num_threads = 4
    enc = ort.InferenceSession(os.path.join(model_dir, 'onnx', 'speech_encoder.onnx'), so, providers=['CPUExecutionProvider'])
    wm = WhisperModel('medium', device='cpu', compute_type='int8')
    emb_cache: dict = {}

    def spk(path: str) -> np.ndarray:
        if path not in emb_cache:
            a = load(path)[np.newaxis, :]
            e = enc.run(None, {'audio_values': a})[2].reshape(-1)
            emb_cache[path] = e / (np.linalg.norm(e) + 1e-9)
        return emb_cache[path]

    res = []
    for t in json.load(open(takes_path)):
        x = load(t['file'])
        x16 = x[::3] if SR == 48000 else np.interp(np.arange(0, len(x), SR / 16000), np.arange(len(x)), x).astype(np.float32)
        segs, _ = wm.transcribe(x16, language='en', beam_size=5, word_timestamps=True, vad_filter=False)
        segs = list(segs)
        heard = ' '.join(s.text.strip() for s in segs)
        ws = [w for s in segs for w in (s.words or [])]
        exp, got = words(t['text']), words(heard)
        match = difflib.SequenceMatcher(a=exp, b=got).ratio()
        f0 = f0_track(x)
        r = {
            'file': t['file'], 'expected': t['text'], 'heard': heard, 'match': round(match, 3),
            'start': round(float(ws[0].start), 2) if ws else None, 'end': round(float(ws[-1].end), 2) if ws else None,
            'dur': round(len(x) / SR, 2), 'peak_db': round(float(20 * np.log10(np.abs(x).max() + 1e-9)), 1),
            'f0_med': round(float(np.median(f0)), 1) if len(f0) else None,
            'f0_spread': round(float(np.percentile(f0, 90) - np.percentile(f0, 10)), 1) if len(f0) else None,
        }
        if ws:
            span = max(0.1, float(ws[-1].end - ws[0].start))
            r['wps'] = round(float(len(ws) / span), 2)
        if t.get('ref'):
            r['sim'] = round(float(spk(t['file']) @ spk(t['ref'])), 3)
        if t.get('ref2'):
            r['sim2'] = round(float(spk(t['file']) @ spk(t['ref2'])), 3)
        res.append(r)
        print(json.dumps(r, ensure_ascii=False), flush=True)
    json.dump(res, open(out_path, 'w'), indent=1, ensure_ascii=False)


if __name__ == '__main__':
    main()
