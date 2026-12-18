"""Make short English reference clips with Kokoro (Apache 2.0) voices.

Usage: python3 -I kokoro_refs.py <model_dir> <out_dir> <text> <voice> [<voice> ...] [--speed=1.0] [--peak=0]
Writes <out_dir>/<voice>-24k.wav (24 kHz mono 16-bit). --peak scales each clip so its peak sits at that level
(0 leaves it as the model made it).
"""
import os
import sys
import wave

import numpy as np
from kokoro_onnx import Kokoro


def main() -> None:
    flags = {a.split('=')[0]: float(a.split('=')[1]) for a in sys.argv[1:] if a.startswith('--')}
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    model_dir, out_dir, text, voices = args[0], args[1], args[2], args[3:]
    speed, peak = flags.get('--speed', 1.0), flags.get('--peak', 0.0)
    k = Kokoro(os.path.join(model_dir, 'kokoro-v1.0.onnx'), os.path.join(model_dir, 'voices-v1.0.bin'))
    for v in voices:
        lang = 'en-gb' if v.startswith('b') else 'en-us'
        x, sr = k.create(text, voice=v, speed=speed, lang=lang)
        assert sr == 24000
        x = np.asarray(x, dtype=np.float32)
        if peak > 0:
            x = x / max(1e-6, float(np.abs(x).max())) * peak
        y = (np.clip(x, -1, 1) * 32767).astype(np.int16)
        with wave.open(os.path.join(out_dir, f'{v}-24k.wav'), 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes(y.tobytes())
        print(v, round(len(x) / sr, 2), flush=True)


if __name__ == '__main__':
    main()
