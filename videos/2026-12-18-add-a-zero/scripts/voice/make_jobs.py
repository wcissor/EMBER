"""Write the voice jobs (for tts.py) and the scoring list (for eval_takes.py) from scripts/voice/script.json.

Usage (from the project folder):
  python3 -I scripts/voice/make_jobs.py jobs   → build/voice-jobs.json: every line, the af_heart reference, seeds 1–3
  python3 -I scripts/voice/make_jobs.py eval   → build/voice-eval-in.json: every take in build/voice-takes/L*-s*.wav
                                                 with the words it should say (performance tags such as
                                                 «[chuckle]» and quote marks left out)
"""
import glob
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REF = os.path.join(ROOT, 'build', 'voice-refs', 'af_heart-24k.wav')
LINES = json.load(open(os.path.join(ROOT, 'scripts', 'voice', 'script.json')))


def main() -> None:
    mode = sys.argv[1] if len(sys.argv) > 1 else ''
    if mode == 'jobs':
        out, data = 'voice-jobs.json', [{'id': l['id'], 'ref': REF, 'text': l['text'], 'seeds': [1, 2, 3]} for l in LINES]
    elif mode == 'eval':
        text = {l['id']: l['text'].replace('[chuckle]', '').replace('"', '').strip() for l in LINES}
        takes = sorted(glob.glob(os.path.join(ROOT, 'build', 'voice-takes', 'L*-s*.wav')))
        out = 'voice-eval-in.json'
        data = [{'file': f, 'text': text[os.path.basename(f).split('-')[0]], 'ref': REF} for f in takes]
    else:
        sys.exit(__doc__)
    path = os.path.join(ROOT, 'build', out)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path + '.part', 'w') as fh:
        json.dump(data, fh, indent=1)
    os.replace(path + '.part', path)
    print(path, len(data))


if __name__ == '__main__':
    main()
