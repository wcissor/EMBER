"""Local English voice lines with Chatterbox Turbo (ONNX, MIT licence), cloning a reference voice.

Usage: python3 -I tts.py <model_dir> <jobs.json> <out_dir>
jobs.json: [{"id": "m01", "ref": "/path/ref-24k.wav", "text": "...", "seeds": [1, 2, 3],
             "temp": 0.8, "top_p": 0.95, "lm_ref": "/path/other-24k.wav" (optional)}]
"ref" sets the timbre (decoder). "lm_ref", when given, conditions the language model instead of "ref"
(pronunciation and rhythm from one voice, timbre from the other).
Writes <out_dir>/<id>-s<seed>.wav (24 kHz, 16-bit mono) and prints one timing line per take.
Follows the model card's generation loop, with seeded sampling instead of greedy decoding so a line
can have several takes to choose from.
"""
import json
import os
import sys
import time
import wave

import numpy as np
import onnxruntime as ort
from tokenizers import Tokenizer

SR = 24000
START, STOP, SILENCE = 6561, 6562, 4299
KV_HEADS, HEAD_DIM = 16, 64


def load_wav(path: str) -> np.ndarray:
    with wave.open(path, 'rb') as w:
        assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, path
        return np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0


def save_wav(path: str, x: np.ndarray) -> None:
    y = np.clip(x, -1, 1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((y * 32767).astype(np.int16).tobytes())


def norm_text(t: str) -> str:
    t = ' '.join(t.replace('’', "'").replace('‘', "'").replace('“', '"').replace('”', '"')
                 .replace('—', ', ').replace('…', '...').split())
    t = t[0].upper() + t[1:]
    if t[-1] not in '.!?':
        t += '.'
    return t


def main() -> None:
    model_dir, jobs_path, out_dir = sys.argv[1], sys.argv[2], sys.argv[3]
    os.makedirs(out_dir, exist_ok=True)
    so = ort.SessionOptions()
    so.intra_op_num_threads = int(os.environ.get('TTS_THREADS', '4'))
    so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL

    def sess(name: str) -> ort.InferenceSession:
        return ort.InferenceSession(os.path.join(model_dir, 'onnx', f'{name}.onnx'), so,
                                    providers=['CPUExecutionProvider'])

    t0 = time.time()
    enc, emb, lm, dec = sess('speech_encoder'), sess('embed_tokens'), sess('language_model'), sess('conditional_decoder')
    tok = Tokenizer.from_file(os.path.join(model_dir, 'tokenizer.json'))
    kv_inputs = [i for i in lm.get_inputs() if 'past_key_values' in i.name]
    print(f'loaded in {time.time() - t0:.1f}s', flush=True)

    ref_cache: dict = {}
    jobs = json.load(open(jobs_path))
    for job in jobs:
        for r in {job['ref'], job.get('lm_ref', job['ref'])}:
            if r not in ref_cache:
                audio = load_wav(r)[np.newaxis, :].astype(np.float32)
                ref_cache[r] = enc.run(None, {'audio_values': audio})
        _, prompt_token, spk_emb, spk_feat = ref_cache[job['ref']]
        cond_emb = ref_cache[job.get('lm_ref', job['ref'])][0]
        text = norm_text(job['text'])
        ids = np.array([tok.encode(text, add_special_tokens=job.get('special', True)).ids], dtype=np.int64)
        temp, top_p, top_k = job.get('temp', 0.8), job.get('top_p', 0.95), job.get('top_k', 1000)
        rep = job.get('rep', 1.2)
        max_new = int(job.get('max_tokens', 40 + 8 * len(text.split()) * 3))
        for seed in job.get('seeds', [1]):
            rng = np.random.default_rng(seed)
            t1 = time.time()
            input_ids = ids
            gen = np.array([[START]], dtype=np.int64)
            past = None
            for step in range(max_new):
                embeds = emb.run(None, {'input_ids': input_ids})[0]
                if step == 0:
                    embeds = np.concatenate((cond_emb, embeds), axis=1)
                    b, seq, _ = embeds.shape
                    past = {i.name: np.zeros([b, KV_HEADS, 0, HEAD_DIM],
                                             dtype=np.float16 if i.type == 'tensor(float16)' else np.float32)
                            for i in kv_inputs}
                    mask = np.ones((b, seq), dtype=np.int64)
                    pos = np.arange(seq, dtype=np.int64).reshape(1, -1)
                logits, *present = lm.run(None, dict(inputs_embeds=embeds, attention_mask=mask,
                                                     position_ids=pos, **past))
                lg = logits[:, -1, :].astype(np.float64)
                # repetition penalty over the tokens generated so far (as in the model card)
                prev = np.take_along_axis(lg, gen, axis=1)
                np.put_along_axis(lg, gen, np.where(prev < 0, prev * rep, prev / rep), axis=1)
                if temp <= 0:
                    nxt = int(np.argmax(lg[0]))
                else:
                    z = lg[0] / temp
                    order = np.argsort(-z)[:top_k]
                    p = np.exp(z[order] - z[order[0]])
                    p /= p.sum()
                    keep = np.cumsum(p) - p < top_p
                    p = p[keep] / p[keep].sum()
                    nxt = int(order[keep][rng.choice(len(p), p=p)])
                input_ids = np.array([[nxt]], dtype=np.int64)
                gen = np.concatenate((gen, input_ids), axis=1)
                if nxt == STOP:
                    break
                mask = np.concatenate([mask, np.ones((1, 1), dtype=np.int64)], axis=1)
                pos = pos[:, -1:] + 1
                for j, k in enumerate(past):
                    past[k] = present[j]
            stopped = int(gen[0, -1]) == STOP
            speech = gen[:, 1:-1] if stopped else gen[:, 1:]
            sil = np.full((1, 3), SILENCE, dtype=np.int64)
            toks = np.concatenate([prompt_token, speech, sil], axis=1)
            wav = dec.run(None, dict(speech_tokens=toks, speaker_embeddings=spk_emb,
                                     speaker_features=spk_feat))[0].squeeze(axis=0)
            out = os.path.join(out_dir, f"{job['id']}-s{seed}.wav")
            save_wav(out, wav)
            print(json.dumps({'id': job['id'], 'seed': seed, 'tokens': int(speech.shape[1]), 'stopped': stopped,
                              'dur': round(len(wav) / SR, 2), 'secs': round(time.time() - t1, 1), 'file': out}),
                  flush=True)


if __name__ == '__main__':
    main()
