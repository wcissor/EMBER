"""Cut one dialogue recording (every line of the script, in order, as a voiceover tool returns it) into the picks
that scripts/build_timeline.py reads.

Usage: HF_HUB_OFFLINE=1 python3 -I scripts/split_dialogue.py <dialogue.mp3> [picks.json] [whisper_model]
       (from anywhere; writes build/voice-picks.json by default)

Finds every word with faster-whisper (Azerbaijani), matches the heard words to the script's spoken text (beats.json,
`tts`, in the order the beats play; audio tags such as [nervous] are not words, numbers read the same as digits or
words), and puts each cut in the first real pause (quieter than −40 dBFS; 250 ms or longer if there is one, else
120 ms) after a line's last word, so a laugh or a breath before the next line's first word stays with that line.
Prints each line with its heard words and a match score; a line under 0.6 needs a listen before building the
timeline.
"""
import difflib
import json
import os
import re
import subprocess
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SR = 16000
NUMBERS = {'300': 'üç yüz', '30': 'otuz'}


def norm(t: str) -> list:
    t = re.sub(r'\[[^\]]*\]', ' ', t).replace('İ', 'i').replace('I', 'ı').lower()
    for k, v in NUMBERS.items():
        t = re.sub(rf'\b{k}\b', v, t)
    return re.sub(r"[^\w ]", ' ', t.replace('-', ' ')).split()


def script_lines() -> list:
    b = json.load(open(os.path.join(ROOT, 'remotion', 'src', 'beats.json')))
    order = [ln for beat in b['hooks']['A'] + b['body'] for ln, _gap in beat['lines']]
    return [(lid, b['lines'][lid]['tts']) for lid in order]


def main() -> None:
    src = sys.argv[1]
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'build', 'voice-picks.json')
    model_name = sys.argv[3] if len(sys.argv) > 3 else 'medium'
    lines = script_lines()
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-i', src, '-ac', '1', '-ar', str(SR), '-f',
                                        'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
    from faster_whisper import WhisperModel
    segs, _ = WhisperModel(model_name, device='cpu', compute_type='int8').transcribe(
        pcm, language='az', word_timestamps=True, vad_filter=False, beam_size=5,
        initial_prompt=' '.join(re.sub(r'\[[^\]]*\]', '', t).strip() for _, t in lines))
    words = [w for s in segs for w in s.words]
    # heard tokens (a heard word can hold two tokens, "300" → "üç yüz"), each with the word's times
    heard, when = [], []
    for w in words:
        for tok in norm(w.word):
            heard.append(tok)
            when.append((float(w.start), float(w.end)))
    want, owner = [], []
    for i, (_, text) in enumerate(lines):
        for tok in norm(text):
            want.append(tok)
            owner.append(i)
    spans = [[] for _ in lines]
    for blk in difflib.SequenceMatcher(None, want, heard, autojunk=False).get_matching_blocks():
        for k in range(blk.size):
            spans[owner[blk.a + k]].append(blk.b + k)
    # quiet: 10 ms RMS under −40 dBFS
    hop = SR // 100
    rms = np.sqrt(np.convolve(pcm ** 2, np.ones(hop) / hop, mode='same')[::hop] + 1e-12)
    quiet = 20 * np.log10(rms) < -40
    total = len(pcm) / SR

    def first_pause(after: float, before: float) -> float:
        """Middle of the first quiet run between two times: 250 ms or longer if there is one, else 120 ms or longer,
        else the quietest point."""
        a, b = int(after * 100), min(len(quiet), max(int(after * 100) + 1, int(before * 100)))
        for need in (25, 12):
            run = 0
            for i in range(a, b):
                run = run + 1 if quiet[i] else 0
                if run >= need:
                    j = i
                    while j + 1 < b and quiet[j + 1]:
                        j += 1
                    return (i - run + 1 + j + 1) / 2 / 100
        seg = rms[a:b]
        return (a + int(np.argmin(seg))) / 100 if len(seg) else after

    first = [when[s[0]][0] if s else None for s in spans]
    last = [when[s[-1]][1] if s else None for s in spans]
    cuts = [0.0]
    for i in range(len(lines) - 1):
        a = last[i] if last[i] is not None else cuts[-1]
        nxt = next((f for f in first[i + 1:] if f is not None), total)
        cuts.append(first_pause(a, nxt))
    cuts.append(total)
    picks, rel = {}, os.path.relpath(os.path.abspath(src), ROOT)
    for i, (lid, text) in enumerate(lines):
        got = ' '.join(heard[k] for k in spans[i])
        score = difflib.SequenceMatcher(None, norm(text), got.split()).ratio()
        picks[lid] = {'file': rel, 'start': round(cuts[i], 3), 'end': round(cuts[i + 1], 3), 'tempo': 1.0}
        print(f'{lid}  {cuts[i]:6.2f}–{cuts[i + 1]:6.2f} s  {score:.2f}{"" if score >= 0.6 else " (listen)"}  '
              f'script: {text}  |  heard: {got}')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out + '.part', 'w') as fh:
        json.dump(picks, fh, indent=1, ensure_ascii=False)
    os.replace(out + '.part', out)
    print(out)


if __name__ == '__main__':
    main()
