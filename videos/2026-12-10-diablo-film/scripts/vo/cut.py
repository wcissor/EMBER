#!/usr/bin/env python3
"""Cut one language's voice-over takes into a clip per line, and time every word.

  python3 -I scripts/vo/cut.py <lang> <narrator take> <agent take>

The takes are what the voices read (remotion/src/v5/vo-script.json): every narrator line in one take, in order, and
the agent's line in another. faster-whisper finds each spoken word's start and end; the transcript's words are matched
to the script's words in order, so each line starts at its first word and ends at its last. A clip keeps a little air
before its first word (PRE) and after its last (POST), never reaching into the line next to it, and fades in and out.

Writes, in build/vo/<lang>/:
  <id>.wav     one clip per line, 48 kHz mono, 24-bit
  words.json   each line's words with their start and end in seconds from the start of its clip
  report.txt   what was heard against what was written, line by line

A word the transcript missed takes its time from its neighbours. Any line whose heard words differ from the script is
flagged in the report: listen to it before using the take.
"""
import difflib
import json
import os
import re
import subprocess
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
PROJECT = os.path.abspath(os.path.join(HERE, '..', '..'))
SCRIPT = os.path.join(PROJECT, 'remotion', 'src', 'v5', 'vo-script.json')
SR = 48000
PRE = 0.08  # s of air before a line's first word
POST = 0.28  # s after its last word (the voice's own decay)
FADE_IN = 0.012
FADE_OUT = 0.06


def decode(path):
    """The take as 48 kHz mono float samples."""
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
        check=True, capture_output=True,
    ).stdout
    return np.frombuffer(raw, dtype='<f4').astype(np.float64)


def norm(word, lang):
    if lang == 'az':  # Azerbaijani case: I ↔ ı, İ ↔ i
        word = word.replace('I', 'ı').replace('İ', 'i')
    return re.sub(r'[^\w]', '', word.lower())


def transcribe(path, lang, prompt):
    from faster_whisper import WhisperModel

    model = WhisperModel('medium', device='cpu', compute_type='int8')
    segments, _ = model.transcribe(path, language=lang, word_timestamps=True, initial_prompt=prompt, beam_size=5, vad_filter=False)
    words = []
    for seg in segments:
        for w in seg.words or []:
            words.append({'w': w.word.strip(), 'at': float(w.start), 'out': float(w.end)})
    return words


def align(script_words, heard, lang):
    """For each script word, the time it was heard: matched in order; a missed word sits between its neighbours."""
    a = [norm(w, lang) for w in script_words]
    b = [norm(w['w'], lang) for w in heard]
    sm = difflib.SequenceMatcher(a=a, b=b, autojunk=False)
    times = [None] * len(a)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            h = heard[blk.b + k]
            times[blk.a + k] = (h['at'], h['out'])
    # unmatched script words: spread between the matched words either side
    i = 0
    while i < len(a):
        if times[i] is not None:
            i += 1
            continue
        j = i
        while j < len(a) and times[j] is None:
            j += 1
        lo = times[i - 1][1] if i > 0 else (heard[0]['at'] if heard else 0.0)
        hi = times[j][0] if j < len(a) else (heard[-1]['out'] if heard else lo + 0.3 * (j - i))
        step = max(0.05, (hi - lo) / (j - i))
        for k in range(i, j):
            times[k] = (lo + (k - i) * step, lo + (k - i + 1) * step)
        i = j
    return times, sm.ratio()


def write_wav24(path, x):
    y = np.clip(x, -1.0, 1.0 - 1.0 / 8388608)
    i = np.round(y * 8388607).astype('<i4')
    b = i.view(np.uint8).reshape(-1, 4)[:, :3].tobytes()
    tmp = path + '.part.wav'
    with wave.open(tmp, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(3)
        w.setframerate(SR)
        w.writeframes(b)
    os.replace(tmp, path)


def cut(lang, take, lines, script_text, outdir, report):
    """Cut `take` (a file) into the given line ids; returns {id: [words]} with times relative to each clip."""
    audio = decode(take)
    text = ' '.join(script_text[lid] for lid in lines)
    heard = transcribe(take, lang, text)
    script_words = text.split()
    times, ratio = align(script_words, heard, lang)
    report.append(f'{os.path.basename(take)}: {len(heard)} words heard, {len(script_words)} written, match {ratio:.3f}')
    heard_text = ' '.join(w['w'] for w in heard)
    report.append(f'  heard: {heard_text}')
    out = {}
    k = 0
    spans = []
    for lid in lines:
        n = len(script_text[lid].split())
        spans.append((lid, k, k + n))
        k += n
    for idx, (lid, a, b) in enumerate(spans):
        first, last = times[a][0], times[b - 1][1]
        # never reach into the line before or after: stop halfway through the silence between them
        prev_end = times[spans[idx - 1][2] - 1][1] if idx > 0 else 0.0
        next_start = times[spans[idx + 1][1]][0] if idx + 1 < len(spans) else len(audio) / SR
        start = max(first - PRE, (prev_end + first) / 2 if idx > 0 else 0.0)
        end = min(last + POST, (last + next_start) / 2 if idx + 1 < len(spans) else len(audio) / SR)
        clip = audio[int(round(start * SR)):int(round(end * SR))].copy()
        fi = int(FADE_IN * SR)
        fo = int(FADE_OUT * SR)
        clip[:fi] *= np.linspace(0, 1, fi)
        clip[-fo:] *= np.linspace(1, 0, fo)
        write_wav24(os.path.join(outdir, f'{lid}.wav'), clip)
        out[lid] = [
            {'w': script_words[i], 'at': round(times[i][0] - start, 3), 'out': round(times[i][1] - start, 3)}
            for i in range(a, b)
        ]
        heard_line = [w['w'] for w in heard if first - 0.05 <= w['at'] <= last + 0.05]
        same = [norm(w, lang) for w in script_text[lid].split()] == [norm(w, lang) for w in heard_line]
        flag = '' if same else '   <-- differs from the script: listen'
        report.append(f'  {lid}: {start:.2f}-{end:.2f} s ({end - start:.2f} s){flag}')
        if not same:
            report.append(f'      written: {script_text[lid]}')
            report.append(f'      heard:   {" ".join(heard_line)}')
    return out


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    lang, narrator, agent = sys.argv[1], sys.argv[2], sys.argv[3]
    spec = json.load(open(SCRIPT, encoding='utf-8'))
    text = spec['text'][lang]
    narr_ids = [l['id'] for l in spec['lines'] if l['voice'] == 'narrator']
    agent_ids = [l['id'] for l in spec['lines'] if l['voice'] == 'agent']
    outdir = os.path.join(PROJECT, 'build', 'vo', lang)
    os.makedirs(outdir, exist_ok=True)
    report = []
    words = {}
    words.update(cut(lang, narrator, narr_ids, text, outdir, report))
    words.update(cut(lang, agent, agent_ids, text, outdir, report))
    with open(os.path.join(outdir, 'words.json'), 'w', encoding='utf-8') as fh:
        json.dump(words, fh, ensure_ascii=False, indent=1)
    with open(os.path.join(outdir, 'report.txt'), 'w', encoding='utf-8') as fh:
        fh.write('\n'.join(report) + '\n')
    print('\n'.join(report))


main()
